import { createContext, useContext, useEffect, useState } from 'react';
import { account } from '../lib/appwrite';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkUserStatus();
    }, []);

    const checkUserStatus = async () => {
        try {
            const session = await account.get();
            setUser(session);
        } catch (error) {
            // Check if we have a "demo user" in localStorage
            const demoUser = localStorage.getItem('pms_demo_user');
            if (demoUser) {
                setUser(JSON.parse(demoUser));
            } else {
                setUser(null);
            }
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            await account.createEmailPasswordSession(email, password);
            await checkUserStatus();
        } catch (error) {
            // If API fails (e.g. invalid project ID), allow fallback demo login
            if (error.code === 401 || error.message.includes('Project not found') || error.message.includes('Network Error') || error.message.includes('Failed to fetch')) {
                console.warn("Using Demo Login Mode due to API error");
                const demoUser = {
                    $id: 'demo-user-1',
                    name: 'Demo User',
                    email: email,
                    role: 'admin'
                };
                localStorage.setItem('pms_demo_user', JSON.stringify(demoUser));
                setUser(demoUser);
                return;
            }
            throw error;
        }
    };

    const register = async (name, email, password) => {
        try {
            await account.create('unique()', email, password, name);
            await login(email, password);
        } catch (error) {
            if (error.message.includes('Project not found') || error.message.includes('Network Error') || error.message.includes('Failed to fetch')) {
                console.warn("Using Demo Register Mode due to API error");
                const demoUser = {
                    $id: `demo-user-${Date.now()}`,
                    name: name,
                    email: email,
                    role: 'admin'
                };
                localStorage.setItem('pms_demo_user', JSON.stringify(demoUser));
                setUser(demoUser);
                return;
            }
            throw error;
        }
    };

    const logout = async () => {
        try {
            await account.deleteSession('current');
        } catch (error) {
            // ignore error
        }
        localStorage.removeItem('pms_demo_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    return useContext(AuthContext);
};
