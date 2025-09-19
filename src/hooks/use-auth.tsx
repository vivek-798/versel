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
import type { UserProfile, EmployeeProfile } from '@/lib/types';

export type UserRole = 'user' | 'admin' | 'employee';

interface AuthContextType {
    user: User | null;
    userData: UserProfile | EmployeeProfile | null;
    loading: boolean;
    signIn: (email: string, pass: string, role: UserRole) => Promise<UserRole>;
    signUp: (email: string, pass: string, fullName: string, houseNumber: string, roadNumber: string, street: string, city: string, pincode: string, state: string, mobileNumber: string) => Promise<void>;
    logOut: () => Promise<void>;
    addPoints: (userId: string, points: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userData, setUserData] = useState<UserProfile | EmployeeProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setLoading(true);
            if (user) {
                setUser(user);
                
                // Check all potential user types
                const userDocRef = doc(db, 'users', user.uid);
                const employeeDocRef = doc(db, 'employees', user.uid);
                
                let profile: UserProfile | EmployeeProfile | null = null;

                if (user.email === 'admin@gmail.com') {
                    profile = {
                        uid: 'admin-uid',
                        email: 'admin@gmail.com',
                        fullName: 'Admin',
                        role: 'admin',
                    };
                } else {
                    const userDoc = await getDoc(userDocRef);
                    const employeeDoc = await getDoc(employeeDocRef);
                    if (employeeDoc.exists()) {
                        profile = employeeDoc.data() as EmployeeProfile;
                    } else if (userDoc.exists()) {
                        profile = userDoc.data() as UserProfile;
                    }
                }
                
                setUserData(profile);
                
                if (profile && profile.role !== 'admin') {
                    const collection = profile.role === 'employee' ? 'employees' : 'users';
                    const docRef = doc(db, collection, user.uid);
                    const unsubscribeUser = onSnapshot(docRef, (doc) => {
                         if (doc.exists()) {
                            const data = doc.data() as UserProfile | EmployeeProfile;
                            setUserData(data);
                        }
                    });
                     // Note: We are not returning unsubscribeUser because onAuthStateChanged only expects one unsubscribe function.
                     // This is a simplification for this app's lifecycle. In a more complex app, you might manage these subscriptions differently.
                }

            } else {
                setUser(null);
                setUserData(null);
                 if (!pathname.startsWith('/login') && !pathname.startsWith('/register') && pathname !== '/') {
                    router.push('/login/user');
                }
            }
            setLoading(false);
        });

        return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [router]);


    const signIn = useCallback(async (email: string, pass: string, role: UserRole): Promise<UserRole> => {
        // Handle Admin Login
        if (role === 'admin') {
            if (email !== 'admin@gmail.com' || pass !== 'admin798') {
                throw new Error('Invalid admin credentials.');
            }
            try {
                await signInWithEmailAndPassword(auth, email, pass);
            } catch (error: any) {
                if (error.code === 'auth/user-not-found') {
                    await createUserWithEmailAndPassword(auth, email, pass);
                } else if (error.code === 'auth/invalid-credential') {
                     throw new Error('Invalid admin credentials.');
                }
                 else {
                    throw error;
                }
            }
            return 'admin';
        }

        // Handle Employee Login
        if (role === 'employee') {
             if (email === 'employee@gmail.com' && pass === 'employee798') {
                 try {
                    await signInWithEmailAndPassword(auth, email, pass);
                } catch (error: any) {
                    if (error.code === 'auth/user-not-found') {
                        const cred = await createUserWithEmailAndPassword(auth, email, pass);
                         await setDoc(doc(db, 'employees', cred.user.uid), {
                            uid: cred.user.uid,
                            fullName: 'Default Employee',
                            email: email,
                            role: 'employee',
                            employeeId: 'EMP001',
                            joiningDate: new Date().toISOString().split('T')[0],
                            assignedRoute: 'Default Route',
                        });
                    } else if (error.code === 'auth/invalid-credential') {
                        throw new Error('Invalid employee credentials.');
                    } else {
                        throw error;
                    }
                }
                return 'employee';
            }
        }
        
        // Handle General User and other Employee Login
        const userCredential = await signInWithEmailAndPassword(auth, email, pass);
        const collection = role === 'employee' ? 'employees' : 'users';
        const userDoc = await getDoc(doc(db, collection, userCredential.user.uid));
        
        if (!userDoc.exists()) {
            await signOut(auth); // Sign out if profile doesn't exist in the correct collection
            throw new Error(`User not found as a ${role}.`);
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
        // Sign out immediately after registration
        await signOut(auth);
    }, []);

    const logOut = useCallback(async () => {
        await signOut(auth);
        setUserData(null);
        setUser(null);
        router.push('/login/user');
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

    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register') || pathname === '/';
    if (loading && !isAuthPage) {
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
