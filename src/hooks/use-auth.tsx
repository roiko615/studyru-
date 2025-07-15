
"use client"
import { useState, useEffect, useContext, createContext, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/firebase';

interface ProfileData {
  username: string;
  bio: string;
  avatarUrl: string;
  language?: 'en' | 'ja';
  friends?: string[];
}

interface AuthContextType {
  user: User | null;
  profile: ProfileData | null;
  loading: boolean;
  setProfile: (profile: ProfileData) => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  setProfile: () => {},
});

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setLoading(true);
            if (user) {
                setUser(user);
                const profileRef = doc(db, "profiles", user.uid);
                const profileSnap = await getDoc(profileRef);
                if (profileSnap.exists()) {
                    setProfile(profileSnap.data() as ProfileData);
                } else {
                    // Create a default profile if it doesn't exist
                    const defaultProfile: ProfileData = {
                        username: user.displayName || "New User",
                        bio: "Welcome to StudyVerse!",
                        avatarUrl: `https://placehold.co/100x100.png?text=${user.displayName?.[0] || 'U'}`,
                        language: 'en',
                        friends: []
                    };
                    await setDoc(profileRef, defaultProfile);
                    setProfile(defaultProfile);
                }
            } else {
                setUser(null);
                setProfile(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const updateProfileInState = (newProfile: ProfileData) => {
        setProfile(newProfile);
    }

    return { user, profile, loading, setProfile: updateProfileInState };
};

export const useAuthContext = () => {
    return useContext(AuthContext);
}
