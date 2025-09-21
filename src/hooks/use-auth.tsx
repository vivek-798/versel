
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
                    // Use onSnapshot to listen for real-time updates
                     const unsubscribeSnapshot = onSnapshot(docRef, (docSnap) => {
                        if (docSnap.exists()) {
                            setUserData(docSnap.data() as UserProfile | EmployeeProfile | AdminProfile);
                        } else {
                            // This can happen if the doc is deleted while user is logged in.
                            signOut(auth);
                        }
                    }, (error) => {
                        console.error("Snapshot listener error:", error);
                        // Potentially sign out if permissions are lost
                        signOut(auth);
                    });
                     // In a real app, you would manage this unsubscribe function,
                    // possibly by returning it from this useEffect to be called on cleanup.
                } else {
                     // This can happen temporarily if the cloud function hasn't run yet.
                     // The logic in `signIn` handles waiting, but if a user refreshes
                     // at the exact wrong moment, we must sign out to prevent being in a broken state.
                    await signOut(auth);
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
            // This special case handles the very first login for a hardcoded admin/employee
            if (error.code === 'auth/user-not-found' && (expectedRole === 'admin' || expectedRole === 'employee')) {
                const isDefaultAdmin = expectedRole === 'admin' && email === 'admin@gmail.com' && pass === 'admin7981';
                const isDefaultEmployee = expectedRole === 'employee' && email === 'employee@gmail.com' && pass === 'employee798'
                 if (isDefaultAdmin || isDefaultEmployee) {
                     return await createUserWithEmailAndPassword(auth, email, pass);
                }
            }
            throw error;
        });

        const uid = userCredential.user.uid;
        
        // This block handles creating the Firestore document for the first-time admin/employee
        const collectionName = `${expectedRole}s`;
        const docRef = doc(db, collectionName, uid);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists() && (expectedRole === 'admin' || expectedRole === 'employee')) {
            if (expectedRole === 'admin') {
                await setDoc(docRef, { uid, email, fullName: 'Admin', role: 'admin' });
            }
            // For this special case, create a default employee record
            if (expectedRole === 'employee' && email === 'employee@gmail.com') {
                 await setDoc(docRef, {
                    uid, email, fullName: 'Default Employee', role: 'employee', 
                    employeeId: 'EMP' + Date.now().toString().slice(-6),
                    joiningDate: new Date().toISOString().split('T')[0],
                    assignedRoute: 'Default Route',
                    mobileNumber: 'N/A'
                });
            }
            // The Cloud Function will be triggered by this setDoc. We must wait for it.
        }

        // Force refresh of token to get custom claims. This is the crucial part.
        // It might take a few moments for the Cloud Function to set the role claim.
        let idTokenResult = await userCredential.user.getIdTokenResult(true);
        let actualRole = idTokenResult.claims.role as UserRole | undefined;

        // Retry logic to wait for the cloud function to set the custom claim
        let retries = 3;
        while (!actualRole && retries > 0) {
            await new Promise(resolve => setTimeout(resolve, 1500)); // Wait for Cloud Function
            idTokenResult = await userCredential.user.getIdTokenResult(true); // Re-force refresh
            actualRole = idTokenResult.claims.role as UserRole | undefined;
            retries--;
        }

        if (actualRole !== expectedRole) {
            await signOut(auth);
            throw new Error(`Login failed. This account does not have ${expectedRole} permissions.`);
        }
        
        // Now that we have the role, we can safely get the document.
        const finalDocSnap = await getDoc(doc(db, `${actualRole}s`, uid));
        if (finalDocSnap.exists()) {
             setUserData(finalDocSnap.data() as UserProfile | EmployeeProfile | AdminProfile);
        } else {
            // This should not happen if the logic above is correct
            await signOut(auth);
            throw new Error('User profile document not found.');
        }

        return actualRole!;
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
        await signOut(auth);
    }, []);
    
    const addPoints = useCallback(async (userId: string, points: number) => {
        const userRef = doc(db, 'users', userId);
        try {
            await updateDoc(userRef, {
                points: increment(points)
            });
        } catch (error) {
            // It's possible for an admin to not have a 'users' doc, so we can ignore this error for them.
            if ((error as any).code !== 'not-found') {
                 console.error("Failed to add points:", error);
            }
        }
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

    