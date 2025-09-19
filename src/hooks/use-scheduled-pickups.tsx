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
import { db, auth } from "@/lib/firebase";
import { collection, addDoc, onSnapshot, query, orderBy } from "firebase/firestore";
import { useAuth } from './use-auth';

interface ScheduledPickupsContextType {
  pickups: ScheduledPickup[];
  addPickup: (pickup: Omit<ScheduledPickup, 'id' | 'userId' | 'username'>) => Promise<void>;
  loading: boolean;
}

const ScheduledPickupsContext = createContext<
  ScheduledPickupsContextType | undefined
>(undefined);

export function ScheduledPickupsProvider({ children }: { children: ReactNode }) {
  const [pickups, setPickups] = useState<ScheduledPickup[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, userData } = useAuth();

  useEffect(() => {
    if (!user) {
        setPickups([]);
        setLoading(false);
        return;
    }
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
  }, [user]);

  const addPickup = useCallback(async (pickupData: Omit<ScheduledPickup, 'id' | 'userId' | 'username'>) => {
    if (!user || !userData) {
      throw new Error("You must be logged in to schedule a pickup.");
    }
    try {
      const newPickupData = {
        ...pickupData,
        userId: user.uid,
        username: userData.fullName
      };
      await addDoc(collection(db, "scheduledPickups"), newPickupData);
    } catch (error) {
      console.error("Error adding scheduled pickup: ", error);
    }
  }, [user, userData]);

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
