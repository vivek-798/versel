
'use client';

import { 
    createContext, 
    useContext, 
    useState, 
    useEffect, 
    ReactNode,
    useCallback
} from 'react';
import { 
    onAuthStateChanged, 
    User, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    sendPasswordResetEmail
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { useRouter, usePathname } from 'next/navigation';
import type { UserProfile, EmployeeProfile, AdminProfile } from '@/lib/types';

export type UserRole = 'user' | 'admin' | 'employee';

interface AuthContextType {
    user: User | null;
    userData: UserProfile | EmployeeProfile | AdminProfile | null;
    loading: boolean;
    signIn: (email: string, pass: string, role: UserRole) => Promise<void>;
    signUp: (email: string, pass: string, fullName: string, houseNumber: string, roadNumber: string, street: string, city: string, pincode: string, state: string, mobileNumber: string) => Promise<void>;
    logOut: () => Promise<void>;
    addPoints: (userId: string, points: number) => Promise<void>;
    sendPasswordReset: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userData, setUserData] = useState<UserProfile | EmployeeProfile | AdminProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setUser(user);
                // Check all possible collections for user data
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (userDoc.exists()) {
                    setUserData(userDoc.data() as UserProfile);
                } else {
                    const employeeDoc = await getDoc(doc(db, 'employees', user.uid));
                    if (employeeDoc.exists()) {
                        setUserData(employeeDoc.data() as EmployeeProfile);
                    } else {
                         const adminDoc = await getDoc(doc(db, 'admins', user.uid));
                        if (adminDoc.exists()) {
                            setUserData(adminDoc.data() as AdminProfile);
                        } else {
                            // No user data found, which could be an issue.
                            // For now, we'll let it be null and handle it in UI.
                             setUserData(null);
                        }
                    }
                }
            } else {
                setUser(null);
                setUserData(null);
                 if (!pathname.startsWith('/login') && !pathname.startsWith('/register') && pathname !== '/' && !pathname.startsWith('/forgot-password')) {
                    router.push('/login/user');
                }
            }
            setLoading(false);
        });

        return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    const signIn = useCallback(async (email: string, pass: string, role: UserRole) => {
        const userCredential = await signInWithEmailAndPassword(auth, email, pass).catch(async (error) => {
             if (error.code === 'auth/user-not-found' && role === 'admin' && email === 'admin@gmail.com') {
                 // Create admin user if it's the first time
                 return await createUserWithEmailAndPassword(auth, email, pass);
            }
            throw error;
        });

        const user = userCredential.user;
        const collectionName = `${role}s`;
        const docRef = doc(db, collectionName, user.uid);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists() && role === 'admin') {
            // Create admin document if it doesn't exist
            await setDoc(docRef, { uid: user.uid, email, fullName: 'Admin', role: 'admin' });
        }
        
        // This is a simplified validation. In a real app, you'd rely on custom claims.
        if (role === 'admin' && email !== 'admin@gmail.com') {
            await signOut(auth);
            throw new Error("This email is not authorized for admin access.");
        }
    }, []);

    const signUp = useCallback(async (email: string, pass: string, fullName: string, houseNumber: string, roadNumber: string, street: string, city: string, pincode:string, state: string, mobileNumber: string) => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
        // The cloud function will trigger on this creation and assign the 'user' role
        await setDoc(doc(db, 'users', userCredential.user.uid), {
            uid: userCredential.user.uid,
            fullName,
            email,
            role: 'user',
            houseNumber,
            roadNumber,
            street,
            city,
            pincode,
            state,
            mobileNumber,
            points: 0,
        });
        // Sign out immediately after registration, forcing them to log in.
        await signOut(auth);
    }, []);

    const logOut = useCallback(async () => {
        setUserData(null);
        await signOut(auth);
    }, []);
    
    const addPoints = useCallback(async (userId: string, points: number) => {
        const userRef = doc(db, 'users', userId);
        try {
            await updateDoc(userRef, {
                points: increment(points)
            });
             setUserData(prevData => {
                if (prevData && prevData.uid === userId && prevData.role === 'user') {
                    return {
                        ...prevData,
                        points: (prevData.points || 0) + points
                    };
                }
                return prevData;
            });
        } catch (error) {
            if ((error as any).code !== 'not-found') {
                 console.error("Failed to add points:", error);
            }
        }
    }, []);

    const sendPasswordReset = useCallback(async (email: string) => {
        await sendPasswordResetEmail(auth, email);
    }, []);

    const value = {
        user,
        userData,
        loading,
        signIn,
        signUp,
        logOut,
        addPoints,
        sendPasswordReset
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
