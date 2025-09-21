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
                
                let profile: UserProfile | EmployeeProfile | AdminProfile | null = null;
                const collections: UserRole[] = ['user', 'employee', 'admin'];
                let userRole: UserRole | null = null;
                
                for (const role of collections) {
                    const docRef = doc(db, `${role}s`, user.uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        profile = docSnap.data() as UserProfile | EmployeeProfile | AdminProfile;
                        userRole = role;
                        break;
                    }
                }
                
                if (profile) {
                    setUserData(profile);
                    const docRef = doc(db, `${userRole!}s`, user.uid);
                    const unsubscribeSnapshot = onSnapshot(docRef, (docSnap) => {
                        if (docSnap.exists() && auth.currentUser?.uid === docSnap.id) {
                            setUserData(docSnap.data() as UserProfile | EmployeeProfile | AdminProfile);
                        }
                    });
                    // This is a simplified listener management. In a complex app, manage these subscriptions more carefully.
                } else {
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
                // Pre-approved accounts (admin/employee) can be created on first login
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
        let actualRole: UserRole | null = null;
        let docPath: string | null = null;
        
        // Check all possible roles
        const rolesToCheck: UserRole[] = ['admin', 'employee', 'user'];
        for (const role of rolesToCheck) {
             const ref = doc(db, `${role}s`, uid);
             const snap = await getDoc(ref);
             if(snap.exists()) {
                 actualRole = role;
                 docPath = `${role}s/${uid}`;
                 break;
             }
        }
        
        // If user document doesn't exist for admin/employee, create it
        if (!actualRole && (expectedRole === 'admin' || expectedRole === 'employee')) {
            const collectionName = `${expectedRole}s`;
            const docRef = doc(db, collectionName, uid);
             if (expectedRole === 'admin') {
                await setDoc(docRef, { uid, email, fullName: 'Admin', role: 'admin' });
                actualRole = 'admin';
                docPath = `${collectionName}/${uid}`;
            }
            // A similar block could exist for creating an employee doc if needed, but signup is handled elsewhere
        }

        if (actualRole !== expectedRole) {
            await signOut(auth);
            throw new Error(`Login failed. This account does not have ${expectedRole} permissions.`);
        }
        
        const finalDoc = await getDoc(doc(db, docPath!));
        setUserData(finalDoc.data() as UserProfile | EmployeeProfile | AdminProfile);

        return actualRole!;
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
        // Don't sign out, let them go to the login page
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
