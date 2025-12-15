import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, LogOut, User } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
    const { user, logout } = useAuth();

    return (
        <nav className="navbar">
            <div className="container navbar-content">
                <Link to="/" className="navbar-logo">
                    <Car className="text-primary" />
                    <span className="font-bold">Parking Management System</span>
                </Link>

                <div className="navbar-links">
                    {user ? (
                        <>
                            <Link to="/dashboard" className="nav-link">Dashboard</Link>
                            <Link to="/admin" className="nav-link">Admin</Link>
                            <Link to="/feedback" className="nav-link">Feedback</Link>
                            <div className="user-menu">
                                <span className="user-name">{user.name}</span>
                                <button onClick={logout} className="btn btn-outline btn-sm">
                                    <LogOut size={16} style={{ marginRight: '0.5rem' }} />
                                    Logout
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="btn btn-primary">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
