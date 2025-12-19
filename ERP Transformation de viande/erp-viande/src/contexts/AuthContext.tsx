import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import type { UserRole, UserProfile } from '../types/auth';

interface AuthContextType {
    user: User | null; // Firebase User for tech auth
    profile: UserProfile | null; // Application Profile with Role
    loading: boolean;
    loginWithRole: (role: UserRole) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    profile: null,
    loading: true,
    loginWithRole: async () => { },
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (!currentUser) {
                setProfile(null);
            } else {
                // If we have a user from Firebase but no profile yet (e.g. reload or fresh login),
                // we assume a role based on email for this demo.
                // In production, you would fetch this from Firestore: db.collection('users').doc(currentUser.uid)
                if (!profile) {
                    let role: UserRole = 'client';
                    const email = currentUser.email?.toLowerCase() || '';
                    if (email.startsWith('admin')) role = 'admin';
                    else if (email.startsWith('ops') || email.startsWith('prod')) role = 'operator';
                    else if (email.startsWith('qual')) role = 'quality';
                    else if (email.startsWith('vent') || email.startsWith('sale')) role = 'sales';
                    else if (email.startsWith('achat') || email.startsWith('buy')) role = 'purchase';

                    setProfile({
                        uid: currentUser.uid,
                        email: currentUser.email,
                        displayName: currentUser.displayName || email.split('@')[0],
                        role: role
                    });
                }
            }
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    // Demo function to simulate logging in with a specific role
    const loginWithRole = async (role: UserRole) => {
        // We simulate a profile. In real app, this data usually comes from DB
        const mockProfile: UserProfile = {
            uid: 'demo-uid-' + role,
            email: `${role}@meatflow.com`,
            displayName: `Demo ${role}`,
            role: role,
        };
        setProfile(mockProfile);
        // We don't actually sign in to Firebase real auth here to keep it simple for the demo "Role Switcher"
        // But to make existing checks pass, we might ideally need a real user or just trust 'profile'
    };

    return (
        <AuthContext.Provider value={{ user, profile, loading, loginWithRole }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
