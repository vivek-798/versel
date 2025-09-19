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
    signOut 
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc, updateDoc, increment, onSnapshot } from 'firebase/firestore';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import type { UserProfile } from '@/lib/types';

export type UserRole = 'user' | 'admin' | 'employee';

interface AuthContextType {
    user: User | null;
    userData: UserProfile | null;
    loading: boolean;
    signIn: (email: string, pass: string) => Promise<UserRole>;
    signUp: (email: string, pass: string, fullName: string, houseNumber: string, roadNumber: string, street: string, city: string, pincode: string, state: string, mobileNumber: string) => Promise<void>;
    logOut: () => Promise<void>;
    addPoints: (userId: string, points: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userData, setUserData] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setLoading(true);
            if (user) {
                setUser(user);
                // Special case for hardcoded admin user
                if (user.email === 'admin@gmail.com') {
                     setUserData({
                        uid: 'admin-uid',
                        email: 'admin@gmail.com',
                        fullName: 'Admin',
                        role: 'admin',
                        houseNumber: '',
                        roadNumber: '',
                        street: '',
                        city: '',
                        pincode: '',
                        state: '',
                        mobileNumber: ''
                    });
                } else if (user.email === 'employee@gmail.com') {
                    setUserData({
                       uid: 'employee-uid',
                       email: 'employee@gmail.com',
                       fullName: 'Employee',
                       role: 'employee',
                       houseNumber: '',
                       roadNumber: '',
                       street: '',
                       city: '',
                       pincode: '',
                       state: '',
                       mobileNumber: ''
                   });
               } else {
                    const userDocRef = doc(db, 'users', user.uid);
                    const unsubscribeUser = onSnapshot(userDocRef, (doc) => {
                         if (doc.exists()) {
                            const data = doc.data() as UserProfile;
                            setUserData(data);
                        }
                    });
                    // In a real app, you might want to return this unsubscribe function
                    // from the outer useEffect to clean it up properly.
               }
            } else {
                setUser(null);
                setUserData(null);
                 if (!pathname.startsWith('/login') && !pathname.startsWith('/register') && pathname !== '/') {
                    router.push('/login');
                }
            }
            setLoading(false);
        });

        return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [router]);


    const signIn = useCallback(async (email: string, pass: string): Promise<UserRole> => {
        if (email === 'admin@gmail.com' && pass === 'admin798') {
             try {
                await signInWithEmailAndPassword(auth, email, pass);
            } catch (error: any) {
                if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
                    await createUserWithEmailAndPassword(auth, email, pass);
                } else {
                    throw error;
                }
            }
            return 'admin';
        }
        
        if (email === 'employee@gmail.com' && pass === 'employee798') {
            try {
               await signInWithEmailAndPassword(auth, email, pass);
           } catch (error: any) {
               if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
                   await createUserWithEmailAndPassword(auth, email, pass);
               } else {
                   throw error;
               }
           }
           return 'employee';
       }

        const userCredential = await signInWithEmailAndPassword(auth, email, pass);
        const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
        if (!userDoc.exists()) {
            throw new Error('User data not found.');
        }
        return userDoc.data().role as UserRole;
    }, []);

    const signUp = useCallback(async (email: string, pass: string, fullName: string, houseNumber: string, roadNumber: string, street: string, city: string, pincode: string, state: string, mobileNumber: string) => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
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
    }, []);

    const logOut = useCallback(async () => {
        await signOut(auth);
        setUserData(null);
        setUser(null);
        router.push('/login');
    }, [router]);
    
    const addPoints = useCallback(async (userId: string, points: number) => {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
            points: increment(points)
        });
    }, []);

    const value = {
        user,
        userData,
        loading,
        signIn,
        signUp,
        logOut,
        addPoints
    };

    if (loading && !pathname.startsWith('/login') && !pathname.startsWith('/register') && pathname !== '/') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="h-16 w-16 animate-spin text-primary" />
            </div>
        );
    }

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
