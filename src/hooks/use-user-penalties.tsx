'use client';

import type { UserPenalty, FirestoreUserPenalty } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, onSnapshot, query, orderBy, where, doc, updateDoc, Timestamp } from "firebase/firestore";
import { useAuth } from "./use-auth";

interface UserPenaltiesContextType {
    penalties: UserPenalty[];
    myPenalties: UserPenalty[];
    addPenalty: (penaltyData: Omit<UserPenalty, 'id' | 'reportedBy' | 'reportedAt' | 'status'>) => Promise<void>;
    applyPenalty: (penaltyId: string, amount: number) => Promise<void>;
    dismissPenalty: (penaltyId: string) => Promise<void>;
    loading: boolean;
}

const UserPenaltiesContext = createContext<UserPenaltiesContextType | undefined>(undefined);

export function UserPenaltiesProvider({ children }: { children: ReactNode }) {
    const [penalties, setPenalties] = useState<UserPenalty[]>([]);
    const [myPenalties, setMyPenalties] = useState<UserPenalty[]>([]);
    const [loading, setLoading] = useState(true);
    const { user, userData } = useAuth();

    useEffect(() => {
        if (!user || !userData) {
            setPenalties([]);
            setMyPenalties([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        const penaltiesRef = collection(db, "userPenalties");
        let q;

        if (userData.role === 'admin') {
            q = query(penaltiesRef, orderBy("reportedAt", "desc"));
        } else if (userData.role === 'user') {
            q = query(penaltiesRef, where("userId", "==", user.uid));
        } else {
            // Employees don't need to see the general list, only submit.
            setLoading(false);
            return;
        }

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const dataList: UserPenalty[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data() as FirestoreUserPenalty;
                dataList.push({
                    id: doc.id,
                    ...data,
                    reportedAt: data.reportedAt.toDate(),
                } as UserPenalty);
            });

            if (userData.role === 'admin') {
                setPenalties(dataList);
            } else if (userData.role === 'user') {
                 // Sort on the client-side
                const sortedPenalties = dataList.sort((a, b) => b.reportedAt.getTime() - a.reportedAt.getTime());
                setMyPenalties(sortedPenalties);
            }

            setLoading(false);
        }, (error) => {
            console.error("Error fetching penalties: ", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, userData]);

    const addPenalty = useCallback(async (penaltyData: Omit<UserPenalty, 'id' | 'reportedBy' | 'reportedAt' | 'status'>) => {
        if (!user || !userData || userData.role !== 'employee') {
            throw new Error("Only employees can report penalties.");
        }
        try {
            const newPenalty = {
                ...penaltyData,
                reportedBy: userData.fullName,
                reportedAt: Timestamp.now(),
                status: 'Pending',
            };
            await addDoc(collection(db, "userPenalties"), newPenalty);
        } catch (error) {
            console.error("Error adding penalty: ", error);
            throw new Error("Failed to submit penalty report.");
        }
    }, [user, userData]);
    
    const applyPenalty = useCallback(async (penaltyId: string, amount: number) => {
        const penaltyRef = doc(db, 'userPenalties', penaltyId);
        await updateDoc(penaltyRef, {
            status: 'Penalty Applied',
            penaltyAmount: amount,
        });
    }, []);

    const dismissPenalty = useCallback(async (penaltyId: string) => {
        const penaltyRef = doc(db, 'userPenalties', penaltyId);
        await updateDoc(penaltyRef, {
            status: 'Dismissed',
        });
    }, []);

    return (
        <UserPenaltiesContext.Provider value={{ penalties, myPenalties, addPenalty, applyPenalty, dismissPenalty, loading }}>
            {children}
        </UserPenaltiesContext.Provider>
    );
}

export function useUserPenalties() {
    const context = useContext(UserPenaltiesContext);
    if (context === undefined) {
        throw new Error('useUserPenalties must be used within a UserPenaltiesProvider');
    }
    return context;
}
