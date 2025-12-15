import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../lib/db';
import { MapPin, Info } from 'lucide-react';

export default function Home() {
    const [areas, setAreas] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAreas();
    }, []);

    const loadAreas = async () => {
        try {
            const response = await db.listAreas();
            setAreas(response.documents);
        } catch (error) {
            console.error("Failed to load areas:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>
                <p>Loading parking areas...</p>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem', color: '#1e293b' }}>
                    Find Your Perfect Spot
                </h1>
                <p style={{ fontSize: '1.25rem', color: '#64748b', maxWidth: '600px', margin: '0 auto' }}>
                    Real-time parking availability for your convenience. Book in seconds.
                </p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                {areas.map((area) => (
                    <div key={area.$id} className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ height: '200px', background: '#e2e8f0', overflow: 'hidden' }}>
                            {area.imageUrl && (
                                <img src={area.imageUrl} alt={area.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            )}
                        </div>
                        <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <div style={{ marginBottom: 'auto' }}>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>{area.name}</h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', marginBottom: '1rem' }}>
                                    <MapPin size={18} />
                                    <span style={{ fontSize: '0.9rem' }}>{area.address}</span>
                                </div>
                                <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
                                    {area.description}
                                </p>
                            </div>

                            <Link to={`/area/${area.$id}`} className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
                                View Availability
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
