'use client';

import type { Complaint } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from "react";
import { db, auth } from "@/lib/firebase";
import { collection, addDoc, onSnapshot, query, orderBy, where } from "firebase/firestore";
import { useAuth } from "./use-auth";

interface ComplaintsContextType {
    complaints: Complaint[];
    myComplaints: Complaint[];
    addComplaint: (complaint: Omit<Complaint, 'id' | 'date' | 'raisedBy' | 'status' | 'userId'>) => Promise<void>;
    loading: boolean;
}

const ComplaintsContext = createContext<ComplaintsContextType | undefined>(undefined);

export function ComplaintsProvider({ children }: { children: ReactNode }) {
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [myComplaints, setMyComplaints] = useState<Complaint[]>([]);
    const [loading, setLoading] = useState(true);
    const { user, userData } = useAuth();

    useEffect(() => {
        if (!user) {
            setComplaints([]);
            setMyComplaints([]);
            setLoading(false);
            return;
        };

        setLoading(true);

        // For regular users, we filter by their user ID.
        // For admin/employee, we fetch all complaints.
        const complaintsRef = collection(db, "complaints");
        const q = userData?.role === 'user' 
            ? query(complaintsRef, where("userId", "==", user.uid))
            : query(complaintsRef, orderBy("date", "desc"));
        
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

            // Sort logic is now handled client-side for user-specific queries
            complaintsData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

            if (userData?.role === 'admin' || userData?.role === 'employee') {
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
    }, [user, userData?.role]);

    // This effect ensures an admin/employee who is also a user can see all complaints.
    useEffect(() => {
        if(user && (userData?.role === 'admin' || userData?.role === 'employee')) {
            const q = query(collection(db, "complaints"), orderBy("date", "desc"));
            const unsubscribe = onSnapshot(q, (querySnapshot) => {
                const complaintsData: Complaint[] = [];
                querySnapshot.forEach((doc) => {
                    complaintsData.push({ id: doc.id, ...doc.data() } as Complaint);
                });
                setComplaints(complaintsData);
            });
            return () => unsubscribe();
        }
    }, [user, userData?.role]);


    const addComplaint = useCallback(async (complaintData: Omit<Complaint, 'id' | 'date' | 'raisedBy' | 'status' | 'userId'>) => {
       if (!user || !userData) {
           throw new Error("You must be logged in to file a complaint.");
       }
        try {
            const newComplaint = {
                ...complaintData,
                userId: user.uid,
                date: new Date().toISOString().split('T')[0],
                raisedBy: userData.fullName,
                status: 'Pending',
            };
            await addDoc(collection(db, "complaints"), newComplaint);
        } catch (error) {
            console.error("Error adding complaint: ", error);
        }
    }, [user, userData]);

    return (
        <ComplaintsContext.Provider value={{ complaints, myComplaints, addComplaint, loading }}>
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
