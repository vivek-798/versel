'use client';

import React from 'react';
import Image from 'next/image';
import { PlusCircle } from 'lucide-react';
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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import type { DonationItem } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const donationItems: DonationItem[] = PlaceHolderImages
  .filter(img => img.id.startsWith('donation-'))
  .map(img => ({
    id: img.id,
    title: img.description,
    description: 'A gently used item looking for a new home. Help reduce waste by giving it a second life.',
    imageUrl: img.imageUrl,
    imageHint: img.imageHint
  }));


export default function DonationsPage() {
  const { toast } = useToast();

  function handleClaim() {
    toast({
      title: "Item Claimed!",
      description: "You will be connected with the donor shortly to arrange pickup."
    })
  }

  function handleDonate(e: React.FormEvent<HTMLFormElement>) {
     e.preventDefault();
     toast({
      title: "Item Listed!",
      description: "Your item is now available on the donation platform."
    });
    // In a real app, you would close the dialog here.
    // For this example, we leave it open to avoid complex state management.
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Donation Platform</h1>
          <p className="text-muted-foreground">
            Give items a second life. One person&apos;s trash is another&apos;s treasure.
          </p>
        </div>
        
        <Dialog>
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
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="item-title" className="text-right">
                    Title
                  </Label>
                  <Input id="item-title" placeholder="e.g., Vintage Armchair" className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="item-description" className="text-right">
                    Description
                  </Label>
                  <Textarea id="item-description" placeholder="Describe the item's condition" className="col-span-3" required />
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="item-image" className="text-right">
                    Image
                  </Label>
                  <Input id="item-image" type="file" className="col-span-3" />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">List Item</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {donationItems.map((item) => (
          <Card key={item.id} className="flex flex-col overflow-hidden">
            <div className="relative aspect-video">
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                className="object-cover"
                data-ai-hint={item.imageHint}
              />
            </div>
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
              <CardDescription className="line-clamp-2">{item.description}</CardDescription>
            </CardHeader>
            <CardFooter className="mt-auto">
              <Button className="w-full" onClick={handleClaim}>Claim Item</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
