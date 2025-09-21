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
import type { UserProfile, EmployeeProfile, AdminProfile } from '@/lib/types';

export type UserRole = 'user' | 'admin' | 'employee';

interface AuthContextType {
    user: User | null;
    userData: UserProfile | EmployeeProfile | AdminProfile | null;
    loading: boolean;
    signIn: (email: string, pass: string, role: UserRole) => Promise<UserRole>;
    signUp: (email: string, pass: string, fullName: string, houseNumber: string, roadNumber: string, street: string, city: string, pincode: string, state: string, mobileNumber: string) => Promise<void>;
    logOut: () => Promise<void>;
    addPoints: (userId: string, points: number) => Promise<void>;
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
            setLoading(true);
            if (user) {
                setUser(user);

                const idTokenResult = await user.getIdTokenResult();
                const userRole = idTokenResult.claims.role as UserRole;
                
                if (userRole) {
                    const docRef = doc(db, `${userRole}s`, user.uid);
                    const unsubscribeSnapshot = onSnapshot(docRef, (docSnap) => {
                        if (docSnap.exists() && auth.currentUser?.uid === docSnap.id) {
                            setUserData(docSnap.data() as UserProfile | EmployeeProfile | AdminProfile);
                        } else {
                            // This might happen if the document is deleted after login.
                            // Handle appropriately, maybe sign out.
                            setUserData(null);
                        }
                    });
                    // In a real app, you'd want to manage this unsubscribe function.
                } else {
                     // If no role, the user document probably hasn't been created yet or there's an issue.
                    await signOut(auth);
                    setUser(null);
                    setUserData(null);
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
    }, []);


    const signIn = useCallback(async (email: string, pass: string, expectedRole: UserRole): Promise<UserRole> => {
        const userCredential = await signInWithEmailAndPassword(auth, email, pass).catch(async (error) => {
            if (error.code === 'auth/user-not-found' && (expectedRole === 'admin' || expectedRole === 'employee')) {
                if ( (expectedRole === 'admin' && email === 'admin@gmail.com' && pass === 'admin798') || 
                     (expectedRole === 'employee' && email === 'employee@gmail.com' && pass === 'employee798') ) {
                     return await createUserWithEmailAndPassword(auth, email, pass);
                }
            }
            throw error;
        });

        if (!userCredential) {
            throw new Error('Invalid credentials.');
        }

        const uid = userCredential.user.uid;
        // Force refresh of token to get custom claims.
        await userCredential.user.getIdToken(true);
        const idTokenResult = await userCredential.user.getIdTokenResult();
        let actualRole = idTokenResult.claims.role as UserRole | undefined;

        // If user document might not exist (first login for admin/employee)
        if (!actualRole && (expectedRole === 'admin' || expectedRole === 'employee')) {
            const collectionName = `${expectedRole}s`;
            const docRef = doc(db, collectionName, uid);
            const docSnap = await getDoc(docRef);

            if (!docSnap.exists()) {
                 if (expectedRole === 'admin') {
                    await setDoc(docRef, { uid, email, fullName: 'Admin', role: 'admin' });
                 }
                 // Employee creation logic is handled in the admin panel, so it should exist.
                 // This block is mainly for the initial admin setup.
            }
            // After creating the doc, the cloud function will trigger, so we wait and re-fetch token
            await new Promise(resolve => setTimeout(resolve, 2000)); // wait for cloud function to set claim
            await userCredential.user.getIdToken(true);
            const finalTokenResult = await userCredential.user.getIdTokenResult();
            actualRole = finalTokenResult.claims.role as UserRole | undefined;
        }

        if (actualRole !== expectedRole) {
            await signOut(auth);
            throw new Error(`Login failed. This account does not have ${expectedRole} permissions.`);
        }
        
        const finalDoc = await getDoc(doc(db, `${actualRole}s`, uid));
        setUserData(finalDoc.data() as UserProfile | EmployeeProfile | AdminProfile);

        return actualRole!;
    }, []);

    const signUp = useCallback(async (email: string, pass: string, fullName: string, houseNumber: string, roadNumber: string, street: string, city: string, pincode:string, state: string, mobileNumber: string) => {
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
        // User will be redirected to login page to sign in.
    }, []);

    const logOut = useCallback(async () => {
        await signOut(auth);
        setUserData(null);
        setUser(null);
        router.replace('/login/user');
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
