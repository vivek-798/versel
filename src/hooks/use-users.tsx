'use client';

import type { UserProfile } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { useAuth } from "./use-auth";

interface UsersContextType {
    users: UserProfile[];
    loading: boolean;
}

const UsersContext = createContext<UsersContextType | undefined>(undefined);

export function UsersProvider({ children }: { children: ReactNode }) {
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const { user, userData } = useAuth();

    useEffect(() => {
        if (!user || userData?.role !== 'admin') {
            setUsers([]);
            setLoading(false);
            return;
        };

        setLoading(true);

        const usersRef = collection(db, "users");
        const q = query(usersRef, orderBy("points", "desc"));
        
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const usersData: UserProfile[] = [];
            querySnapshot.forEach((doc) => {
                usersData.push({ 
                    uid: doc.id,
                    ...doc.data(),
                 } as UserProfile);
            });
            setUsers(usersData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching users: ", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, userData?.role]);

    return (
        <UsersContext.Provider value={{ users, loading }}>
            {children}
        </UsersContext.Provider>
    );
}

export function useUsers() {
    const context = useContext(UsersContext);
    if (context === undefined) {
        throw new Error('useUsers must be used within a UsersProvider');
    }
    return context;
}
