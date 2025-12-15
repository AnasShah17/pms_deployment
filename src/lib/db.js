// Helper for LocalStorage
const STORAGE_KEYS = {
    AREAS: 'pms_areas',
    SLOTS: 'pms_slots',
    BOOKINGS: 'pms_bookings',
    FEEDBACKS: 'pms_feedbacks'
};

const getStorage = (key, defaultData = []) => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultData;
    } catch {
        return defaultData;
    }
};

const setStorage = (key, data) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.error("LocalStorage save failed", e);
    }
};

// Seed initial data if empty
const seedData = () => {
    if (!localStorage.getItem(STORAGE_KEYS.AREAS)) {
        setStorage(STORAGE_KEYS.AREAS, [
            {
                $id: '1',
                name: 'Downtown Central',
                address: '42 Main St, Downtown',
                description: 'Prime location near the shopping district.',
                imageUrl: 'https://images.unsplash.com/photo-1470224114660-3f6686c562eb?auto=format&fit=crop&q=80&w=600'
            },
            {
                $id: '2',
                name: 'Airport Terminal B',
                address: 'International Airport, Terminal B',
                description: 'Convenient long-term parking.',
                imageUrl: 'https://images.unsplash.com/photo-1590674899505-1c5c41951f89?auto=format&fit=crop&q=80&w=600'
            },
            {
                $id: '3',
                name: 'Tech Park Plaza',
                address: '100 Innovation Dr, Tech Park',
                description: 'Secure parking for employees and visitors.',
                imageUrl: 'https://images.unsplash.com/photo-1573348722427-f1d6d19baa03?auto=format&fit=crop&q=80&w=600'
            }
        ]);
    }

    // Seed slots for areas if missing
    if (!localStorage.getItem(STORAGE_KEYS.SLOTS)) {
        const slots = [];
        ['1', '2', '3'].forEach(areaId => {
            Array.from({ length: 20 }).forEach((_, i) => {
                slots.push({
                    $id: `${areaId}-slot-${i + 1}`,
                    area_id: areaId,
                    label: `Slot ${i + 1}`,
                    type: i < 2 ? 'disabled' : 'normal',
                    is_active: true
                });
            });
        });
        setStorage(STORAGE_KEYS.SLOTS, slots);
    }
};

// Initialize seed
seedData();

import { ID, Query } from 'appwrite';
import { databases, DATABASE_ID, COLLECTIONS } from './appwrite';

// Helper to check if we are in demo mode (Appwrite failed)
// We assume if listAreas fails, we fallback to local
// But better to just try/catch inside methods.

export const db = {
    // Parking Areas
    async listAreas() {
        try {
            return await databases.listDocuments(DATABASE_ID, COLLECTIONS.PARKING_AREAS);
        } catch (error) {
            console.warn("Using LocalStorage (Demo Mode)");
            return { documents: getStorage(STORAGE_KEYS.AREAS), total: getStorage(STORAGE_KEYS.AREAS).length };
        }
    },

    async getArea(areaId) {
        try {
            return await databases.getDocument(DATABASE_ID, COLLECTIONS.PARKING_AREAS, areaId);
        } catch (error) {
            const areas = getStorage(STORAGE_KEYS.AREAS);
            const area = areas.find(a => a.$id === areaId);
            if (!area) throw new Error("Area not found");
            return area;
        }
    },

    async updateArea(areaId, data) {
        try {
            return await databases.updateDocument(DATABASE_ID, COLLECTIONS.PARKING_AREAS, areaId, data);
        } catch (error) {
            const areas = getStorage(STORAGE_KEYS.AREAS);
            const index = areas.findIndex(a => a.$id === areaId);
            if (index !== -1) {
                areas[index] = { ...areas[index], ...data };
                setStorage(STORAGE_KEYS.AREAS, areas);
                return areas[index];
            }
            throw new Error("Area not found");
        }
    },

    async addArea(data) {
        try {
            return await databases.createDocument(DATABASE_ID, COLLECTIONS.PARKING_AREAS, ID.unique(), data);
        } catch (error) {
            const areas = getStorage(STORAGE_KEYS.AREAS);
            const newArea = { ...data, $id: `area-${Date.now()}` };
            areas.push(newArea);
            setStorage(STORAGE_KEYS.AREAS, areas);
            return newArea;
        }
    },

    async deleteArea(areaId) {
        try {
            await databases.deleteDocument(DATABASE_ID, COLLECTIONS.PARKING_AREAS, areaId);
            return true;
        } catch (error) {
            const areas = getStorage(STORAGE_KEYS.AREAS);
            const newAreas = areas.filter(a => a.$id !== areaId);
            setStorage(STORAGE_KEYS.AREAS, newAreas);
            return true;
        }
    },

    // Parking Slots
    async listSlots(areaId) {
        try {
            // Try fetching from Appwrite first
            return await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.PARKING_SLOTS,
                [Query.equal('area_id', areaId)]
            );
        } catch (error) {
            const allSlots = getStorage(STORAGE_KEYS.SLOTS);
            const areaSlots = allSlots.filter(s => s.area_id === areaId);
            return { documents: areaSlots, total: areaSlots.length };
        }
    },

    // Bookings
    async createBooking(bookingData) {
        try {
            return await databases.createDocument(
                DATABASE_ID,
                COLLECTIONS.BOOKINGS,
                ID.unique(),
                bookingData
            );
        } catch (error) {
            const bookings = getStorage(STORAGE_KEYS.BOOKINGS);
            const newBooking = {
                ...bookingData,
                $id: `local-${Date.now()}`,
                created_at: new Date().toISOString()
            };
            bookings.push(newBooking);
            setStorage(STORAGE_KEYS.BOOKINGS, bookings);
            return newBooking;
        }
    },

    async getUserBookings(userId) {
        try {
            return await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.BOOKINGS,
                [Query.equal('user_id', userId), Query.orderDesc('created_at')]
            );
        } catch (error) {
            const bookings = getStorage(STORAGE_KEYS.BOOKINGS);
            // If userId is 'all', return all (for admin)
            const userBookings = userId === 'all'
                ? bookings
                : bookings.filter(b => b.user_id === userId);

            // simple sort
            userBookings.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            return { documents: userBookings, total: userBookings.length };
        }
    },

    async getAreaBookings(areaId) {
        try {
            // Fetch all active bookings for this area
            // We need to filter for future/ongoing bookings, but appwrite query might be limited depending on permissions
            // For now, simpler to fetch all for area and filter client-side if needed, but Query is better.
            return await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.BOOKINGS,
                [
                    Query.equal('area_id', areaId),
                    // Query.equal('status', 'booked') // Optional, assuming we only want confirmed ones
                ]
            );
        } catch (error) {
            const bookings = getStorage(STORAGE_KEYS.BOOKINGS);
            // Filter for this area and status 'booked'
            const areaBookings = bookings.filter(b =>
                b.area_id === areaId &&
                b.status === 'booked'
            );
            return { documents: areaBookings, total: areaBookings.length };
        }
    },

    async cancelBooking(bookingId) {
        try {
            return await databases.updateDocument(
                DATABASE_ID,
                COLLECTIONS.BOOKINGS,
                bookingId,
                { status: 'cancelled' }
            );
        } catch (error) {
            const bookings = getStorage(STORAGE_KEYS.BOOKINGS);
            const index = bookings.findIndex(b => b.$id === bookingId);
            if (index !== -1) {
                bookings[index].status = 'cancelled';
                setStorage(STORAGE_KEYS.BOOKINGS, bookings);
                return bookings[index];
            }
            throw new Error("Booking not found");
        }
    },

    async checkSlotAvailability(slotId, startTime, endTime) {
        try {
            // Real implementation would query Appwrite
            // For demo, we check localStorage
            throw new Error("Force fallback to local storage for availability check logic");
        } catch (error) {
            const bookings = getStorage(STORAGE_KEYS.BOOKINGS);
            const overlaps = bookings.some(b => {
                if (b.slot_id !== slotId || b.status === 'cancelled') return false;
                const start = new Date(b.start_time).getTime();
                const end = new Date(b.end_time).getTime();
                const reqStart = new Date(startTime).getTime();
                const reqEnd = new Date(endTime).getTime();
                return reqStart < end && reqEnd > start;
            });
            return !overlaps;
        }
    },

    // Feedbacks
    async submitFeedback(feedbackData) {
        try {
            return await databases.createDocument(
                DATABASE_ID,
                COLLECTIONS.FEEDBACKS,
                ID.unique(),
                feedbackData
            );
        } catch (error) {
            const feedbacks = getStorage(STORAGE_KEYS.FEEDBACKS);
            const newFeedback = { ...feedbackData, created_at: new Date().toISOString(), $id: `fb-${Date.now()}` };
            feedbacks.push(newFeedback);
            setStorage(STORAGE_KEYS.FEEDBACKS, feedbacks);
            return newFeedback;
        }
    },

    async listFeedbacks() {
        try {
            return await databases.listDocuments(DATABASE_ID, COLLECTIONS.FEEDBACKS, [Query.orderDesc('created_at')]);
        } catch (error) {
            const feedbacks = getStorage(STORAGE_KEYS.FEEDBACKS);
            feedbacks.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            return { documents: feedbacks, total: feedbacks.length };
        }
    },

    async updateFeedback(id, data) {
        try {
            return await databases.updateDocument(DATABASE_ID, COLLECTIONS.FEEDBACKS, id, data);
        } catch (error) {
            const feedbacks = getStorage(STORAGE_KEYS.FEEDBACKS);
            const index = feedbacks.findIndex(f => f.$id === id);
            if (index !== -1) {
                feedbacks[index] = { ...feedbacks[index], ...data };
                setStorage(STORAGE_KEYS.FEEDBACKS, feedbacks);
                return feedbacks[index];
            }
            throw new Error("Feedback not found");
        }
    },

    subscribeToAreaSlots(areaId, callback) {
        // Realtime not supported in fallback mode
        // In a real app we would return the unsubscribe function
        return () => { };
    }
};
