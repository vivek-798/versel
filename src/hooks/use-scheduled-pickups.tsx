'use client';

import type { ScheduledPickup } from '@/lib/types';
import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useEffect,
} from 'react';
import { db } from "@/lib/firebase";
import { collection, addDoc, onSnapshot, query, orderBy } from "firebase/firestore";
import { format } from 'date-fns';

interface ScheduledPickupsContextType {
  pickups: ScheduledPickup[];
  addPickup: (pickup: Omit<ScheduledPickup, 'id'>) => Promise<void>;
  loading: boolean;
}

const ScheduledPickupsContext = createContext<
  ScheduledPickupsContextType | undefined
>(undefined);

export function ScheduledPickupsProvider({ children }: { children: ReactNode }) {
  const [pickups, setPickups] = useState<ScheduledPickup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, "scheduledPickups"), orderBy("date", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const pickupsData: ScheduledPickup[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        pickupsData.push({
          id: doc.id,
          ...data,
          date: data.date.toDate(), // Convert Firestore Timestamp to Date
        } as ScheduledPickup);
      });
      setPickups(pickupsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching pickups: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const addPickup = useCallback(async (pickupData: Omit<ScheduledPickup, 'id'>) => {
    try {
      await addDoc(collection(db, "scheduledPickups"), pickupData);
    } catch (error) {
      console.error("Error adding scheduled pickup: ", error);
    }
  }, []);

  return (
    <ScheduledPickupsContext.Provider value={{ pickups, addPickup, loading }}>
      {children}
    </ScheduledPickupsContext.Provider>
  );
}

export function useScheduledPickups() {
  const context = useContext(ScheduledPickupsContext);
  if (context === undefined) {
    throw new Error(
      'useScheduledPickups must be used within a ScheduledPickupsProvider'
    );
  }
  return context;
}
