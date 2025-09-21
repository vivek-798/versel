'use client';

import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useUserPenalties } from '@/hooks/use-user-penalties';
import { useToast } from '@/hooks/use-toast';
import { useUsers } from '@/hooks/use-users';
import type { UserProfile } from '@/lib/types';

const penaltySchema = z.object({
  houseNumber: z.string().min(1, 'House number is required.'),
  street: z.string().min(1, 'Street is required.'),
  city: z.string().min(1, 'City is required.'),
  skippedDry: z.boolean().optional(),
  skippedWet: z.boolean().optional(),
  details: z.string().min(10, 'Please provide at least 10 characters for details.'),
}).refine(data => data.skippedDry || data.skippedWet, {
  message: "At least one reason for the penalty must be selected.",
  path: ["skippedDry"],
});

export default function RaiseComplaintPage() {
  const { addPenalty, loading } = useUserPenalties();
  const { users, loading: usersLoading } = useUsers();
  const { toast } = useToast();
  
  const { register, handleSubmit, formState: { errors }, control } = useForm<z.infer<typeof penaltySchema>>({
    resolver: zodResolver(penaltySchema),
    defaultValues: {
      houseNumber: '',
      street: '',
      city: '',
      skippedDry: false,
      skippedWet: false,
      details: '',
    },
  });

  const onSubmit = async (data: z.infer<typeof penaltySchema>) => {
    // Find user based on address
    const matchedUsers = users.filter(user => 
      user.houseNumber && user.houseNumber.toLowerCase() === data.houseNumber.toLowerCase() &&
      user.street.toLowerCase() === data.street.toLowerCase() &&
      user.city.toLowerCase() === data.city.toLowerCase()
    );

    if (matchedUsers.length === 0) {
        toast({ title: "User Not Found", description: "No user found with the provided address. Please check the details.", variant: 'destructive'});
        return;
    }

    if (matchedUsers.length > 1) {
        toast({ title: "Multiple Users Found", description: "More than one user found with this address. Please report to admin.", variant: 'destructive'});
        return;
    }

    const targetUser = matchedUsers[0];

    try {
      await addPenalty({
        userId: targetUser.uid,
        userName: targetUser.fullName,
        userEmail: targetUser.email,
        userAddress: {
          houseNumber: targetUser.houseNumber,
          street: targetUser.street,
          city: targetUser.city,
        },
        reason: {
          skippedDry: !!data.skippedDry,
          skippedWet: !!data.skippedWet,
          details: data.details,
        },
      });
      toast({
        title: "Complaint Raised",
        description: `A penalty report has been filed against ${targetUser.fullName}.`,
      });
      // Reset form if needed
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to raise complaint.",
        variant: 'destructive',
      });
    }
  };
  
  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
                <ShieldAlert className="h-6 w-6 text-destructive" />
                <div>
                    <CardTitle>Report User for Non-Compliance</CardTitle>
                    <CardDescription>
                        File a report against a user by providing their address.
                    </CardDescription>
                </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                  <Label htmlFor="houseNumber">House Number</Label>
                  <Input id="houseNumber" {...register('houseNumber')} />
                  {errors.houseNumber && <p className="text-sm font-medium text-destructive">{errors.houseNumber.message}</p>}
              </div>
               <div className="space-y-2">
                  <Label htmlFor="street">Street</Label>
                  <Input id="street" {...register('street')} />
                  {errors.street && <p className="text-sm font-medium text-destructive">{errors.street.message}</p>}
              </div>
               <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" {...register('city')} />
                  {errors.city && <p className="text-sm font-medium text-destructive">{errors.city.message}</p>}
              </div>
            </div>
            
            <div className="space-y-3">
                <Label>Reason for Complaint</Label>
                <div className="flex items-start space-x-3 rounded-md border p-4">
                     <Controller
                        name="skippedDry"
                        control={control}
                        render={({ field }) => (
                            <Checkbox 
                                id="skippedDry"
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                            />
                        )}
                    />
                    <div className="grid gap-1.5 leading-none">
                        <label htmlFor="skippedDry" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            Skipped Dry Waste (Red Bucket)
                        </label>
                        <p className="text-sm text-muted-foreground">
                            User did not provide dry waste for collection.
                        </p>
                    </div>
                </div>
                 <div className="flex items-start space-x-3 rounded-md border p-4">
                     <Controller
                        name="skippedWet"
                        control={control}
                        render={({ field }) => (
                            <Checkbox 
                                id="skippedWet"
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                            />
                        )}
                    />
                    <div className="grid gap-1.5 leading-none">
                        <label htmlFor="skippedWet" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                             Skipped Wet Waste (Blue Bucket)
                        </label>
                        <p className="text-sm text-muted-foreground">
                            User did not provide wet waste for collection.
                        </p>
                    </div>
                </div>
                {errors.skippedDry && <p className="text-sm font-medium text-destructive">{errors.skippedDry.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="details">Additional Details</Label>
              <Textarea
                id="details"
                placeholder="e.g., User has been mixing waste for the past 3 collection cycles."
                {...register('details')}
              />
              {errors.details && <p className="text-sm font-medium text-destructive">{errors.details.message}</p>}
            </div>

          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={loading || usersLoading}>
              {(loading || usersLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {usersLoading ? 'Loading User Data...' : 'Submit Report'}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
