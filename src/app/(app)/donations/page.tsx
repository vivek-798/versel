'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { PlusCircle, Loader2 } from 'lucide-react';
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

export default function DonationsPage() {
  const { toast } = useToast();
  const { donationItems, addDonation, loading: donationsLoading } = useDonations();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  function handleClaim() {
    toast({
      title: "Item Claimed!",
      description: "You will be connected with the donor shortly to arrange pickup."
    });
    // In a real app, you would add logic here to mark the item as claimed.
  }

  async function handleDonate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const title = formData.get('item-title') as string;
    const description = formData.get('item-description') as string;

    if (!title || !description || !imageFile) {
      toast({
        title: "Missing Information",
        description: "Please provide a title, description, and image for the item.",
        variant: 'destructive',
      });
      setLoading(false);
      return;
    }

    try {
      await addDonation({ title, description, imageFile });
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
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
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleDonate}>
              <DialogHeader>
                <DialogTitle>List an Item for Donation</DialogTitle>
                <DialogDescription>
                  Fill in the details below to find a new home for your item.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="item-title">
                    Title
                  </Label>
                  <Input id="item-title" name="item-title" placeholder="e.g., Vintage Armchair" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="item-description">
                    Description
                  </Label>
                  <Textarea id="item-description" name="item-description" placeholder="Describe the item's condition" required />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="item-image">
                    Image
                  </Label>
                  <Input id="item-image" name="item-image" type="file" required onChange={handleImageChange} accept="image/*" />
                  {imagePreview && (
                    <div className="mt-2">
                      <Image src={imagePreview} alt="Image preview" width={100} height={100} className="rounded-md object-cover" />
                    </div>
                  )}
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

      {donationsLoading ? (
         <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : donationItems.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <h2 className="text-xl font-semibold">No items available</h2>
          <p>Be the first one to donate an item!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {donationItems.map((item) => (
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
