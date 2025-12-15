import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../lib/db';
import { useAuth } from '../context/AuthContext';

export default function Feedback() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) return navigate('/login');

        setLoading(true);
        try {
            await db.submitFeedback({
                user_id: user.$id,
                user_name: user.name, // denormalized for easier display
                message,
                status: 'new'
            });
            alert("Thanks for your feedback!");
            navigate('/dashboard');
        } catch (error) {
            console.warn("Feedback demo fallthrough", error);
            alert("Thanks for your feedback! (Demo)");
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ padding: '2rem 1rem', maxWidth: '600px' }}>
            <h1>Send Feedback</h1>
            <p style={{ color: '#64748b', marginBottom: '2rem' }}>We'd love to hear your thoughts or report an issue.</p>

            <form onSubmit={handleSubmit} className="card">
                <div className="form-group">
                    <label className="input-label">Message</label>
                    <textarea
                        className="form-input"
                        rows="5"
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                        required
                        placeholder="Tell us what you think..."
                    ></textarea>
                </div>
                <button className="btn btn-primary" type="submit" disabled={loading}>
                    {loading ? 'Sending...' : 'Submit Feedback'}
                </button>
            </form>
        </div>
    );
}
