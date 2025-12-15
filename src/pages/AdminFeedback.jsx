import { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { CheckCircle, MessageSquare } from 'lucide-react';

export default function AdminFeedback() {
    const [feedbacks, setFeedbacks] = useState([]);

    useEffect(() => {
        loadFeedbacks();
    }, []);

    const loadFeedbacks = async () => {
        try {
            const result = await db.listFeedbacks();
            setFeedbacks(result.documents);
        } catch (error) {
            console.error("Failed to load feedbacks", error);
        }
    };

    const markAsResponded = async (id) => {
        try {
            await db.updateFeedback(id, { status: 'responded' });
            loadFeedbacks();
        } catch (error) {
            alert("Failed to update status");
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <h1>User Feedback</h1>
            <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {feedbacks.map(f => (
                    <div key={f.$id} className="card" style={{ display: 'flex', gap: '1rem' }}>
                        <div style={{ padding: '0.5rem', background: '#e0f2fe', borderRadius: '50%', height: 'fit-content' }}>
                            <MessageSquare size={20} color="#0284c7" />
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <h4 style={{ margin: 0 }}>{f.user}</h4>
                                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{new Date(f.created_at).toLocaleDateString()}</span>
                            </div>
                            <p style={{ color: '#475569', marginBottom: '1rem' }}>{f.message}</p>

                            {f.status === 'new' ? (
                                <button onClick={() => markAsResponded(f.$id)} className="btn btn-primary btn-sm">
                                    Mark as Responded
                                </button>
                            ) : (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#16a34a', fontSize: '0.9rem' }}>
                                    <CheckCircle size={16} /> Responded
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
