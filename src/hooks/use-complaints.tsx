'use client';

import type { Complaint } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useCallback } from "react";

// This is mock data. In a real application, you would fetch this from a database.
const initialComplaints: Complaint[] = [
  {
    id: 'CMP001',
    date: '2023-10-26',
    description: 'Waste not collected from my street for 3 days.',
    status: 'Resolved',
    category: 'Missed Collection',
    severity: 'Medium',
    raisedBy: 'Alice Johnson',
    location: '123 Green Way, Eco City'
  },
  {
    id: 'CMP002',
    date: '2023-10-24',
    description: 'Illegal dumping of construction debris in the park.',
    status: 'Resolved',
    category: 'Illegal Dumping',
    severity: 'High',
    raisedBy: 'Bob Williams',
    location: 'Central Park'
  },
  {
    id: 'CMP003',
    date: '2023-10-22',
    description: 'Street sweeper missed our lane.',
    status: 'In Progress',
    category: 'Street Cleaning',
    severity: 'Low',
    raisedBy: 'Charlie Brown',
    location: 'Oak Street'
  },
    {
    id: 'CMP004',
    date: '2023-10-27',
    description: 'Large pile of garbage bags on the corner of Main St and Park Ave.',
    status: 'Pending',
    category: 'Illegal Dumping',
    severity: 'High',
    raisedBy: 'Citizen User',
    location: 'Main St and Park Ave',
    imageUrl: 'https://picsum.photos/seed/garbage-pile/200/150'
  },
];


interface ComplaintsContextType {
    complaints: Complaint[];
    addComplaint: (complaint: Omit<Complaint, 'id' | 'date' | 'raisedBy' | 'status'>) => void;
}

const ComplaintsContext = createContext<ComplaintsContextType | undefined>(undefined);

export function ComplaintsProvider({ children }: { children: ReactNode }) {
    const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints);

    const addComplaint = useCallback((complaintData: Omit<Complaint, 'id' | 'date' | 'raisedBy' | 'status'>) => {
        const newComplaint: Complaint = {
            ...complaintData,
            id: `CMP-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            raisedBy: 'Citizen User',
            status: 'Pending',
        };
        setComplaints(prevComplaints => [newComplaint, ...prevComplaints]);
    }, []);

    return (
        <ComplaintsContext.Provider value={{ complaints, addComplaint }}>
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
