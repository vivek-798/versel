'use client';

import type { Complaint } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, onSnapshot, query, orderBy } from "firebase/firestore";

interface ComplaintsContextType {
    complaints: Complaint[];
    addComplaint: (complaint: Omit<Complaint, 'id' | 'date' | 'raisedBy' | 'status'>) => Promise<void>;
    loading: boolean;
}

const ComplaintsContext = createContext<ComplaintsContextType | undefined>(undefined);

export function ComplaintsProvider({ children }: { children: ReactNode }) {
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        const q = query(collection(db, "complaints"), orderBy("date", "desc"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const complaintsData: Complaint[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                complaintsData.push({ 
                    id: doc.id,
                    ...data,
                    date: data.date,
                 } as Complaint);
            });
            setComplaints(complaintsData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching complaints: ", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const addComplaint = useCallback(async (complaintData: Omit<Complaint, 'id' | 'date' | 'raisedBy' | 'status'>) => {
        try {
            const newComplaint = {
                ...complaintData,
                date: new Date().toISOString().split('T')[0],
                raisedBy: 'Citizen User',
                status: 'Pending',
            };
            await addDoc(collection(db, "complaints"), newComplaint);
        } catch (error) {
            console.error("Error adding complaint: ", error);
        }
    }, []);

    return (
        <ComplaintsContext.Provider value={{ complaints, addComplaint, loading }}>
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
