import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../lib/db';
import { useAuth } from '../context/AuthContext';
// import client, { COLLECTIONS, DATABASE_ID } from '../lib/appwrite'; // Commented out for dummy logic

export default function AreaDetails() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [area, setArea] = useState(null);
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);

    // Mock data for fallback
    const mockSlots = Array.from({ length: 20 }, (_, i) => ({
        $id: `slot-${i + 1}`,
        label: `A-${i + 1}`,
        type: i < 2 ? 'disabled' : 'normal',
        is_active: true,
        status: Math.random() > 0.7 ? 'booked' : 'available' // Simulating random availability
    }));

    useEffect(() => {
        loadAreaAndSlots();

        // In a real app, we would subscribe to realtime updates here
        // const unsubscribe = db.subscribeToAreaSlots(id, (update) => {
        //    // handle update
        // });
        // return () => unsubscribe();
    }, [id]);

    const loadAreaAndSlots = async () => {
        try {
            // Attempt to fetch from DB
            const areaDoc = await db.getArea(id);
            setArea(areaDoc);
            const slotsDocs = await db.listSlots(id);

            // Fetch live bookings to determine status
            const bookingsDocs = await db.getAreaBookings(id);
            const now = new Date();

            // Determine active bookings (currently ongoing)
            const activeBookings = bookingsDocs.documents.filter(b =>
                b.status === 'booked' &&
                new Date(b.start_time) <= now &&
                new Date(b.end_time) > now
            );
            const occupiedSlotIds = activeBookings.map(b => b.slot_id);

            // Merge status
            const mappedSlots = slotsDocs.documents.map(slot => ({
                ...slot,
                status: occupiedSlotIds.includes(slot.$id) ? 'booked' : 'available'
            }));

            setSlots(mappedSlots);
        } catch (error) {
            console.error("Failed to load area details", error);
            navigate('/'); // Redirect to home if invalid area
        } finally {
            setLoading(false);
        }
    };

    const handleSlotClick = (slot) => {
        if (slot.status === 'booked' || !slot.is_active) return;
        if (!user) {
            navigate('/login');
            return;
        }
        // Navigate to booking page with slot pre-selected
        navigate(`/book/${id}/${slot.$id}`);
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading...</div>;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>{area?.name}</h1>
                <p style={{ color: '#64748b' }}>{area?.address}</p>
            </div>

            <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '16px', height: '16px', background: '#22c55e', borderRadius: '4px' }}></div>
                    <span>Available</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '16px', height: '16px', background: '#ef4444', borderRadius: '4px' }}></div>
                    <span>Occupied</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '16px', height: '16px', background: '#3b82f6', borderRadius: '4px' }}></div>
                    <span>Selected</span>
                </div>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
                gap: '1rem'
            }}>
                {slots.map(slot => (
                    <button
                        key={slot.$id}
                        onClick={() => handleSlotClick(slot)}
                        disabled={slot.status === 'booked' || !slot.is_active}
                        style={{
                            height: '100px',
                            border: '2px solid',
                            borderColor: slot.status === 'booked' ? '#ef4444' : '#22c55e',
                            backgroundColor: slot.status === 'booked' ? '#fef2f2' : '#f0fdf4',
                            borderRadius: '8px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: slot.status === 'booked' ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s',
                            color: slot.status === 'booked' ? '#ef4444' : '#15803d',
                            fontWeight: 600
                        }}
                    >
                        <span style={{ fontSize: '1.1rem' }}>{slot.label}</span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 400 }}>
                            {slot.type === 'normal' ? '' : slot.type}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}
