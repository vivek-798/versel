'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import { PlusCircle, Loader2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useDonations } from '@/hooks/use-donations';
import { useAuth } from '@/hooks/use-auth';
import type { DonationItem } from '@/lib/types';

const initialDonationItems: DonationItem[] = [
    {
        id: 'don-1',
        title: 'Used Wooden Chair',
        description: 'A sturdy wooden chair, good for a desk or dining table. Has some minor scratches but is fully functional.',
        imageUrl: '/images/chair.png',
        donatedBy: 'Jane Doe',
        userId: 'user1',
        createdAt: new Date(Date.now() - 86400000 * 2), // 2 days ago
        roadNumber: '456',
        street: 'Oak Avenue',
        city: 'Eco City',
        pincode: '12345'
    },
    {
        id: 'don-2',
        title: 'Collection of Old Books',
        description: 'About 20 classic novels. Perfect for someone starting a library. Includes works by Dickens, Austen, and more.',
        imageUrl: '/images/books.png',
        donatedBy: 'John Smith',
        userId: 'user2',
        createdAt: new Date(Date.now() - 86400000 * 5), // 5 days ago
        roadNumber: '789',
        street: 'Maple Drive',
        city: 'Eco City',
        pincode: '12345'
    }
];

export default function DonationsPage() {
  const { toast } = useToast();
  const { donationItems: firestoreDonationItems, addDonation, loading: donationsLoading } = useDonations();
  const { userData } = useAuth();

  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const allDonationItems = useMemo(() => {
    return [...initialDonationItems, ...firestoreDonationItems].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }, [firestoreDonationItems]);


  function handleClaim() {
    toast({
      title: "Item Claimed!",
      description: "You will be connected with the donor shortly to arrange pickup."
    });
    // In a real app, you would add logic here to mark the item as claimed.
  }

  async function handleDonate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    
    const formData = new FormData(e.currentTarget);
    const title = formData.get('item-title') as string;
    const description = formData.get('item-description') as string;
    const roadNumber = formData.get('roadNumber') as string;
    const street = formData.get('street') as string;
    const city = formData.get('city') as string;
    const pincode = formData.get('pincode') as string;
    
    if (!title || !description || !imageFile || !roadNumber || !street || !city || !pincode || !userData) {
      toast({
        title: "Missing Information",
        description: "Please fill out all fields, including the image.",
        variant: 'destructive',
      });
      return;
    }
    
    setLoading(true);

    try {
      await addDonation({ title, description, imageFile, roadNumber, street, city, pincode });

      toast({
        title: "Item Listed!",
        description: "Your item is now available on the donation platform."
      });
      
      setOpen(false);
      (e.target as HTMLFormElement).reset();
      setImagePreview(null);
      setImageFile(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to list your item. Please try again.",
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImageFile(null);
      setImagePreview(null);
    }
  };

  const filteredItems = useMemo(() => {
    if (!searchTerm) return allDonationItems;
    const lowercasedTerm = searchTerm.toLowerCase();
    return allDonationItems.filter(item => 
      item.title.toLowerCase().includes(lowercasedTerm) ||
      item.description.toLowerCase().includes(lowercasedTerm) ||
      item.city?.toLowerCase().includes(lowercasedTerm) ||
      item.street?.toLowerCase().includes(lowercasedTerm) ||
      item.pincode?.toLowerCase().includes(lowercasedTerm)
    );
  }, [allDonationItems, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Donation Platform</h1>
          <p className="text-muted-foreground">
            Give items a second life. One person&apos;s trash is another&apos;s treasure.
          </p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Donate an Item
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <form onSubmit={handleDonate}>
              <DialogHeader>
                <DialogTitle>List an Item for Donation</DialogTitle>
                <DialogDescription>
                  Fill in the details below to find a new home for your item.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-4">
                <div className="space-y-2">
                  <Label htmlFor="item-title">Title</Label>
                  <Input id="item-title" name="item-title" placeholder="e.g., Vintage Armchair" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="item-description">Description</Label>
                  <Textarea id="item-description" name="item-description" placeholder="Describe the item's condition" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="item-image">Image</Label>
                  <Input id="item-image" name="item-image" type="file" required onChange={handleImageChange} accept="image/*" />
                  {imagePreview && (
                    <div className="mt-2">
                      <Image src={imagePreview} alt="Image preview" width={100} height={100} className="rounded-md object-cover" />
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Pickup Location</Label>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="roadNumber" className="text-xs">Road Number</Label>
                        <Input id="roadNumber" name="roadNumber" placeholder="e.g., 123" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="street" className="text-xs">Street</Label>
                        <Input id="street" name="street" placeholder="e.g., Green Valley" required />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="city" className="text-xs">City</Label>
                        <Input id="city" name="city" placeholder="e.g., Eco City" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="pincode" className="text-xs">Pincode</Label>
                        <Input id="pincode" name="pincode" placeholder="e.g., 12345" required />
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="secondary">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  List Item
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

       <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          placeholder="Search items by title, description, or location..."
          className="pl-10 w-full"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {donationsLoading ? (
         <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <h2 className="text-xl font-semibold">No items found</h2>
          <p>{searchTerm ? "Try adjusting your search term." : "Be the first one to donate an item!"}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <Card key={item.id} className="flex flex-col overflow-hidden">
              <div className="relative aspect-video">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  className="object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription className="line-clamp-2">{item.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Donated by: <span className="font-medium">{item.donatedBy}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Location: <span className="font-medium">{`${item.roadNumber}, ${item.street}, ${item.city}, ${item.pincode}`}</span>
                </p>
              </CardContent>
              <CardFooter className="mt-auto">
                <Button className="w-full" onClick={handleClaim}>Claim Item</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
