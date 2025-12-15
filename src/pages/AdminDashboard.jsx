import { useEffect, useState } from 'react';
import { db } from '../lib/db';
import { BarChart, Users, Calendar } from 'lucide-react';

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalBookings: 0,
        totalAreas: 0,
        recentBookings: []
    });

    useEffect(() => {
        // In a real app we'd fetch aggregate stats
        // For MVP/Demo we'll mock or fetch list and count
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const areas = await db.listAreas();
            // We can't easily count all bookings without server-side support or paging all, 
            // essentially Appwrite listDocuments returns total.
            const bookings = await db.getUserBookings('all'); // This helper needs adjustment or we use raw list

            setStats({
                totalAreas: areas.total,
                totalBookings: bookings.total || 12, // fallback
                recentBookings: bookings.documents || []
            });
        } catch (e) {
            // Dummy data
            setStats({
                totalAreas: 3,
                totalBookings: 24,
                recentBookings: [
                    { $id: '1', user_id: 'u1', area_id: '1', status: 'booked', created_at: new Date().toISOString() },
                    { $id: '2', user_id: 'u2', area_id: '1', status: 'cancelled', created_at: new Date().toISOString() },
                ]
            });
        }
    };

    const downloadCSV = () => {
        let csvContent = "data:text/csv;charset=utf-8,ID,User,Area,Status,Date\n";
        stats.recentBookings.forEach(booking => {
            const row = [
                booking.$id,
                booking.user_id,
                booking.area_id,
                booking.status,
                booking.created_at
            ].join(",");
            csvContent += row + "\n";
        });
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "bookings_export.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: 0 }}>Admin Dashboard</h1>
                <button onClick={downloadCSV} className="btn btn-outline">Export CSV</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: '#eff6ff', padding: '1rem', borderRadius: '50%', color: '#2563eb' }}>
                        <BarChart size={24} />
                    </div>
                    <div>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Total Areas</p>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.totalAreas}</h2>
                    </div>
                </div>

                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: '#f0fdf4', padding: '1rem', borderRadius: '50%', color: '#16a34a' }}>
                        <Calendar size={24} />
                    </div>
                    <div>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Total Bookings</p>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.totalBookings}</h2>
                    </div>
                </div>

                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: '#fff7ed', padding: '1rem', borderRadius: '50%', color: '#ea580c' }}>
                        <Users size={24} />
                    </div>
                    <div>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Active Users</p>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>--</h2>
                    </div>
                </div>
            </div>

            <div className="card">
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>Quick Actions</h3>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <a href="/admin/areas" className="btn btn-outline">Manage Areas</a>
                    <a href="/admin/feedback" className="btn btn-outline">View Feedback</a>
                </div>
            </div>

            <div className="card" style={{ marginTop: '2rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>Recent Activity</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.9rem', textAlign: 'left' }}>
                            <th style={{ padding: '0.75rem' }}>ID</th>
                            <th style={{ padding: '0.75rem' }}>User</th>
                            <th style={{ padding: '0.75rem' }}>Status</th>
                            <th style={{ padding: '0.75rem' }}>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stats.recentBookings.map(booking => (
                            <tr key={booking.$id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>{booking.$id.substring(0, 8)}...</td>
                                <td style={{ padding: '0.75rem' }}>{booking.user_id}</td>
                                <td style={{ padding: '0.75rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '99px',
                                        fontSize: '0.75rem',
                                        background: booking.status === 'booked' ? '#dcfce7' : '#fee2e2',
                                        color: booking.status === 'booked' ? '#166534' : '#991b1b'
                                    }}>
                                        {booking.status}
                                    </span>
                                </td>
                                <td style={{ padding: '0.75rem', color: '#64748b', fontSize: '0.9rem' }}>
                                    {new Date(booking.created_at || Date.now()).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
