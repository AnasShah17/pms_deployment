import { describe, it, expect } from 'vitest';

// Extracting validation logic to be pure function for easier testing
// In a real app this might be imported from a utils file or shared logic
function checkConflict(bookings, newStart, newEnd) {
    const reqStart = new Date(newStart).getTime();
    const reqEnd = new Date(newEnd).getTime();

    return bookings.some(b => {
        if (b.status === 'cancelled') return false;
        const start = new Date(b.start_time).getTime();
        const end = new Date(b.end_time).getTime();

        // Conflict if request overlaps with existing booking
        // Overlap: (StartA < EndB) and (EndA > StartB)
        return reqStart < end && reqEnd > start;
    });
}

function validateBookingTimes(startTime, endTime) {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date(); // Mocking now would be better but simple check here

    if (isNaN(start.getTime()) || isNaN(end.getTime())) return "Invalid dates";
    if (end <= start) return "End time must be after start time";
    return null; // Valid
}

describe('Booking Logic', () => {
    describe('Time Validation', () => {
        it('should reject end time before start time', () => {
            const result = validateBookingTimes('2025-12-10T12:00:00Z', '2025-12-10T10:00:00Z');
            expect(result).toBe("End time must be after start time");
        });

        it('should reject same start and end time', () => {
            const result = validateBookingTimes('2025-12-10T12:00:00Z', '2025-12-10T12:00:00Z');
            expect(result).toBe("End time must be after start time");
        });

        it('should accept valid future interval', () => {
            const result = validateBookingTimes('2025-12-10T10:00:00Z', '2025-12-10T12:00:00Z');
            expect(result).toBe(null);
        });
    });

    describe('Conflict Detection', () => {
        const existingBookings = [
            { start_time: '2025-12-10T10:00:00Z', end_time: '2025-12-10T12:00:00Z', status: 'booked' }
        ];

        it('should detect exact overlap', () => {
            const hasConflict = checkConflict(existingBookings, '2025-12-10T10:00:00Z', '2025-12-10T12:00:00Z');
            expect(hasConflict).toBe(true);
        });

        it('should detect partial overlap (start inside)', () => {
            const hasConflict = checkConflict(existingBookings, '2025-12-10T11:00:00Z', '2025-12-10T13:00:00Z');
            expect(hasConflict).toBe(true);
        });

        it('should detect partial overlap (end inside)', () => {
            const hasConflict = checkConflict(existingBookings, '2025-12-10T09:00:00Z', '2025-12-10T11:00:00Z');
            expect(hasConflict).toBe(true);
        });

        it('should detect complete encapsulation', () => {
            const hasConflict = checkConflict(existingBookings, '2025-12-10T09:00:00Z', '2025-12-10T13:00:00Z');
            expect(hasConflict).toBe(true);
        });

        it('should allow non-overlapping booking (after)', () => {
            const hasConflict = checkConflict(existingBookings, '2025-12-10T12:00:00Z', '2025-12-10T14:00:00Z');
            expect(hasConflict).toBe(false);
        });

        it('should allow non-overlapping booking (before)', () => {
            const hasConflict = checkConflict(existingBookings, '2025-12-10T08:00:00Z', '2025-12-10T10:00:00Z');
            expect(hasConflict).toBe(false);
        });

        it('should ignore cancelled bookings', () => {
            const cancelledBookings = [
                { start_time: '2025-12-10T10:00:00Z', end_time: '2025-12-10T12:00:00Z', status: 'cancelled' }
            ];
            const hasConflict = checkConflict(cancelledBookings, '2025-12-10T10:00:00Z', '2025-12-10T12:00:00Z');
            expect(hasConflict).toBe(false);
        });
    });
});
