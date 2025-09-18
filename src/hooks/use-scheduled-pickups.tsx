"use client";

import type { ScheduledPickup } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useCallback } from "react";

interface ScheduledPickupsContextType {
    pickups: ScheduledPickup[];
    addPickup: (pickup: Omit<ScheduledPickup, 'id'>) => void;
}

const ScheduledPickupsContext = createContext<ScheduledPickupsContextType | undefined>(undefined);

export function ScheduledPickupsProvider({ children }: { children: ReactNode }) {
    const [pickups, setPickups] = useState<ScheduledPickup[]>([]);

    const addPickup = useCallback((pickup: Omit<ScheduledPickup, 'id'>) => {
        const newPickup = { ...pickup, id: `pickup-${Date.now()}` };
        setPickups(prevPickups => [newPickup, ...prevPickups]);
    }, []);

    return (
        <ScheduledPickupsContext.Provider value={{ pickups, addPickup }}>
            {children}
        </ScheduledPickupsContext.Provider>
    );
}

export function useScheduledPickups() {
    const context = useContext(ScheduledPickupsContext);
    if (context === undefined) {
        throw new Error('useScheduledPickups must be used within a ScheduledPickupsProvider');
    }
    return context;
}
