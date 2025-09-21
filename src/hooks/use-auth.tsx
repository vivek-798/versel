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
                
                let profile: UserProfile | EmployeeProfile | null = null;

                if (user.email === 'admin@gmail.com') {
                    profile = {
                        uid: 'admin-uid',
                        email: 'admin@gmail.com',
                        fullName: 'Admin',
                        role: 'admin',
                    };
                } else {
                    const userDocRef = doc(db, 'users', user.uid);
                    const employeeDocRef = doc(db, 'employees', user.uid);
                    
                    const userDoc = await getDoc(userDocRef);
                    const employeeDoc = await getDoc(employeeDocRef);
                    
                    if (employeeDoc.exists()) {
                        profile = employeeDoc.data() as EmployeeProfile;
                    } else if (userDoc.exists()) {
                        profile = userDoc.data() as UserProfile;
                    }
                }
                
                // Only set user data if the role is consistent or it's a new login
                if (profile && (!userData || userData.uid !== profile.uid)) {
                    setUserData(profile);
                } else if (!profile) {
                    // This case can happen if the user doc is not found, log them out.
                    await signOut(auth);
                    setUser(null);
                    setUserData(null);
                }
                
                if (profile && profile.role !== 'admin') {
                    const collection = profile.role === 'employee' ? 'employees' : 'users';
                    const docRef = doc(db, collection, user.uid);
                    const unsubscribeUser = onSnapshot(docRef, (docSnap) => {
                         if (docSnap.exists()) {
                            const data = docSnap.data() as UserProfile | EmployeeProfile;
                            // Update state only if user is the same
                            if(auth.currentUser && auth.currentUser.uid === data.uid) {
                                setUserData(data);
                            }
                        }
                    });
                     // Note: We are not returning unsubscribeUser because onAuthStateChanged only expects one unsubscribe function.
                     // This is a simplification for this app's lifecycle.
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
        if (expectedRole === 'admin') {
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
                } else {
                    throw error;
                }
            }
            return 'admin';
        }

        const userCredential = await signInWithEmailAndPassword(auth, email, pass);
        const uid = userCredential.user.uid;
        
        let actualRole: UserRole | null = null;
        let docPath: string | null = null;
        
        const employeeDocRef = doc(db, 'employees', uid);
        const employeeDoc = await getDoc(employeeDocRef);
        if (employeeDoc.exists()) {
            actualRole = 'employee';
            docPath = `employees/${uid}`;
        } else {
            const userDocRef = doc(db, 'users', uid);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                actualRole = 'user';
                docPath = `users/${uid}`;
            }
        }

        if (actualRole !== expectedRole) {
            await signOut(auth);
            throw new Error(`Login failed. This account does not have ${expectedRole} permissions.`);
        }
        
        const finalDoc = await getDoc(doc(db, docPath!));
        setUserData(finalDoc.data() as UserProfile | EmployeeProfile);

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
        await signOut(auth);
    }, []);

    const logOut = useCallback(async () => {
        await signOut(auth);
        setUserData(null);
        setUser(null);
        // Use replace to prevent user from navigating back to the authenticated route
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
