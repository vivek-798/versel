'use client';

import type { Complaint } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, onSnapshot, query, orderBy, where, doc, updateDoc } from "firebase/firestore";
import { useAuth } from "./use-auth";

interface ComplaintsContextType {
    complaints: Complaint[];
    myComplaints: Complaint[];
    addComplaint: (complaint: Omit<Complaint, 'id' | 'date' | 'raisedBy' | 'status' | 'userId'>) => Promise<void>;
    resolveComplaint: (complaintId: string, userId: string) => Promise<void>;
    loading: boolean;
}

const ComplaintsContext = createContext<ComplaintsContextType | undefined>(undefined);

export function ComplaintsProvider({ children }: { children: ReactNode }) {
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [myComplaints, setMyComplaints] = useState<Complaint[]>([]);
    const [loading, setLoading] = useState(true);
    const { user, userData, addPoints } = useAuth();

    useEffect(() => {
        if (!user || !userData) {
            setComplaints([]);
            setMyComplaints([]);
            setLoading(false);
            return;
        };

        setLoading(true);

        const complaintsRef = collection(db, "complaints");
        let q;

        if (userData.role === 'user') {
            q = query(complaintsRef, where("userId", "==", user.uid), orderBy("date", "desc"));
        } else if (userData.role === 'admin') {
             q = query(complaintsRef, orderBy("date", "desc"));
        } else if (userData.role === 'employee') {
            q = query(complaintsRef, where("status", "in", ["Pending", "In Progress"]), orderBy("date", "desc"));
        } else {
            setLoading(false);
            return;
        }
        
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const complaintsData: Complaint[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                complaintsData.push({ 
                    id: doc.id,
                    ...data,
                 } as Complaint);
            });

            if (userData.role === 'admin' || userData.role === 'employee') {
                setComplaints(complaintsData);
            } else {
                setMyComplaints(complaintsData);
            }

            setLoading(false);
        }, (error) => {
            console.error("Error fetching complaints: ", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, userData]);


    const addComplaint = useCallback(async (complaintData: Omit<Complaint, 'id' | 'date' | 'raisedBy' | 'status' | 'userId'>) => {
       if (!user || !userData) {
           throw new Error("You must be logged in to file a complaint.");
       }
        try {
            const newComplaint = {
                ...complaintData,
                userId: user.uid,
                date: new Date().toISOString(),
                raisedBy: userData.fullName,
                status: 'Pending',
            };
            await addDoc(collection(db, "complaints"), newComplaint);
            await addPoints(user.uid, 20); // Award 20 points for filing
        } catch (error) {
            console.error("Error adding complaint: ", error);
            throw new Error("Failed to add complaint.");
        }
    }, [user, userData, addPoints]);

    const resolveComplaint = useCallback(async (complaintId: string, userId: string) => {
        const complaintRef = doc(db, 'complaints', complaintId);
        try {
            await updateDoc(complaintRef, { status: 'Resolved' });
            await addPoints(userId, 50); // Award 50 points for resolution
        } catch (error) {
            console.error("Error resolving complaint: ", error);
            throw new Error("Failed to resolve complaint.");
        }
    }, [addPoints]);

    return (
        <ComplaintsContext.Provider value={{ complaints, myComplaints, addComplaint, resolveComplaint, loading }}>
            {children}
        </ComplaintsContext.Provider>
    );
}

export function useComplaints() {
    const context = useContext(ComplaintsContext);
    if (context === undefined) {
        throw new Error('useComplaints must be used within a ComplaintsProvider');
    }
    return context;
}
