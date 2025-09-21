'use client';

import type { EmployeeProfile } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { useAuth } from "./use-auth";

interface EmployeesContextType {
    employees: EmployeeProfile[];
    loading: boolean;
}

const EmployeesContext = createContext<EmployeesContextType | undefined>(undefined);

export function EmployeesProvider({ children }: { children: ReactNode }) {
    const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const { user, userData } = useAuth();

    useEffect(() => {
        if (!user || userData?.role !== 'admin') {
            setEmployees([]);
            setLoading(false);
            return;
        };

        setLoading(true);

        const employeesRef = collection(db, "employees");
        const q = query(employeesRef, orderBy("joiningDate", "desc"));
        
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const employeesData: EmployeeProfile[] = [];
            querySnapshot.forEach((doc) => {
                employeesData.push({ 
                    uid: doc.id,
                    ...doc.data(),
                 } as EmployeeProfile);
            });
            setEmployees(employeesData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching employees: ", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, userData?.role]);

    return (
        <EmployeesContext.Provider value={{ employees, loading }}>
            {children}
        </EmployeesContext.Provider>
    );
}

export function useEmployees() {
    const context = useContext(EmployeesContext);
    if (context === undefined) {
        throw new Error('useEmployees must be used within a EmployeesProvider');
    }
    return context;
}
