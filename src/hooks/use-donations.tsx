'use client';

import type { DonationItem, FirestoreDonationItem } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from "react";
import { db, storage } from "@/lib/firebase";
import { collection, addDoc, onSnapshot, query, orderBy, Timestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useAuth } from "./use-auth";

interface DonationsContextType {
    donationItems: DonationItem[];
    addDonation: (item: Omit<DonationItem, 'id' | 'donatedBy' | 'userId' | 'imageUrl' | 'createdAt'> & { imageFile: File }) => Promise<void>;
    loading: boolean;
}

const DonationsContext = createContext<DonationsContextType | undefined>(undefined);

export function DonationsProvider({ children }: { children: ReactNode }) {
    const [donationItems, setDonationItems] = useState<DonationItem[]>([]);
    const [loading, setLoading] = useState(true);
    const { user, userData } = useAuth();

    useEffect(() => {
        if (!user) {
            setDonationItems([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        const q = query(collection(db, "donations"), orderBy("createdAt", "desc"));
        
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const items: DonationItem[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data() as FirestoreDonationItem;
                items.push({ 
                    id: doc.id,
                    ...data,
                    createdAt: data.createdAt.toDate() // Convert Timestamp to Date
                 } as DonationItem);
            });
            setDonationItems(items);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching donation items: ", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const addDonation = useCallback(async (
        { title, description, imageFile, roadNumber, street, city, pincode }: Omit<DonationItem, 'id' | 'donatedBy' | 'userId' | 'imageUrl' | 'createdAt'> & { imageFile: File }
    ) => {
        if (!user || !userData) {
            throw new Error("You must be logged in to donate an item.");
        }

        // 1. Upload image to Firebase Storage
        const imageRef = ref(storage, `donations/${user.uid}/${Date.now()}_${imageFile.name}`);
        await uploadBytes(imageRef, imageFile);
        const imageUrl = await getDownloadURL(imageRef);

        // 2. Add donation item to Firestore
        await addDoc(collection(db, "donations"), {
            title,
            description,
            imageUrl,
            userId: user.uid,
            donatedBy: userData.fullName,
            roadNumber,
            street,
            city,
            pincode,
            createdAt: Timestamp.now(),
        });

    }, [user, userData]);

    return (
        <DonationsContext.Provider value={{ donationItems, addDonation, loading }}>
            {children}
        </DonationsContext.Provider>
    );
}

export function useDonations() {
    const context = useContext(DonationsContext);
    if (context === undefined) {
        throw new Error('useDonations must be used within a DonationsProvider');
    }
    return context;
}
