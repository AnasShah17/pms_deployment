import { useEffect, useState } from 'react';
import { db } from '../lib/db';
import { useAuth } from '../context/AuthContext';
import { Calendar, Clock, MapPin, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        loadBookings();
    }, [user]);

    const loadBookings = async () => {
        try {
            const response = await db.getUserBookings(user.$id);
            setBookings(response.documents);
        } catch (error) {
            console.warn("Using dummy data for Dashboard", error);
            setBookings([
                {
                    $id: 'b1',
                    reference_code: 'BK-20231214-001',
                    area_id: '1', // In real app, we might expand this or fetch area details separately
                    start_time: new Date().toISOString(),
                    end_time: new Date(Date.now() + 7200000).toISOString(),
                    status: 'booked',
                    slot_id: 'slot-1'
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const cancelBooking = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this booking?")) return;
        try {
            await db.cancelBooking(id);
            // Refresh list
            await loadBookings();
        } catch (error) {
            console.error("Failed to cancel", error);
            alert("Failed to cancel booking (Demo mode limitations might apply)");
        }
    };

    if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading dashboard...</div>;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>My Bookings</h1>
                <div style={{ background: '#e0f2fe', color: '#0369a1', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 500 }}>
                    {user?.name}
                </div>
            </header>

            {bookings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem 0', color: '#64748b' }}>
                    <AlertCircle size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                    <p>You haven't made any bookings yet.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {bookings.map(booking => (
                        <div key={booking.$id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                    <span style={{
                                        background: booking.status === 'booked' ? '#dcfce7' : '#fee2e2',
                                        color: booking.status === 'booked' ? '#166534' : '#991b1b',
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '12px',
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        textTransform: 'uppercase'
                                    }}>
                                        {booking.status}
                                    </span>
                                    <span style={{ fontSize: '0.9rem', color: '#64748b' }}>#{booking.reference_code}</span>
                                </div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                                    Slot {booking.slot_id}
                                </h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', color: '#475569', fontSize: '0.9rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Calendar size={16} />
                                        <span>{new Date(booking.start_time).toLocaleDateString()}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Clock size={16} />
                                        <span>
                                            {new Date(booking.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -
                                            {new Date(booking.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {booking.status === 'booked' && (
                                <button
                                    onClick={() => cancelBooking(booking.$id)}
                                    className="btn btn-outline"
                                    style={{ borderColor: '#ef4444', color: '#ef4444' }}
                                >
                                    Cancel Booking
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
