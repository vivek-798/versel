'use client';

import React, { useState } from 'react';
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
import { useUsers } from '@/hooks/use-users'; // Assuming this hook can fetch all users
import type { UserProfile } from '@/lib/types';

const penaltySchema = z.object({
  user: z.string().min(1, "Please select a user."),
  skippedDry: z.boolean().optional(),
  skippedWet: z.boolean().optional(),
  details: z.string().min(10, 'Please provide at least 10 characters for details.'),
}).refine(data => data.skippedDry || data.skippedWet, {
  message: "At least one reason for the penalty must be selected.",
  path: ["skippedDry"], // you can point to any of the checkboxes
});

export default function RaiseComplaintPage() {
  const { addPenalty, loading } = useUserPenalties();
  const { users, loading: usersLoading } = useUsers(); // You might need a way to get users
  const { toast } = useToast();
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  
  const { control, handleSubmit, register, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(penaltySchema),
    defaultValues: {
      user: '',
      skippedDry: false,
      skippedWet: false,
      details: '',
    },
  });

  const selectedUserId = watch('user');
  
  React.useEffect(() => {
    if (selectedUserId) {
        const user = users.find(u => u.uid === selectedUserId) || null;
        setSelectedUser(user);
    } else {
        setSelectedUser(null);
    }
  }, [selectedUserId, users]);

  const onSubmit = async (data: z.infer<typeof penaltySchema>) => {
    if (!selectedUser) {
        toast({ title: "Error", description: "Selected user not found.", variant: 'destructive'});
        return;
    }

    try {
      await addPenalty({
        userId: selectedUser.uid,
        userName: selectedUser.fullName,
        userEmail: selectedUser.email,
        userAddress: {
          houseNumber: selectedUser.houseNumber,
          street: selectedUser.street,
          city: selectedUser.city,
        },
        reason: {
          skippedDry: !!data.skippedDry,
          skippedWet: !!data.skippedWet,
          details: data.details,
        },
      });
      toast({
        title: "Complaint Raised",
        description: `A penalty report has been filed against ${selectedUser.fullName}.`,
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
                        File a report against a user for not following waste segregation rules.
                    </CardDescription>
                </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="user-select">Select User</Label>
                <select
                  id="user-select"
                  {...register('user')}
                  className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={usersLoading}
                >
                    <option value="">{usersLoading ? 'Loading users...' : 'Select a user'}</option>
                    {users.map(user => (
                        <option key={user.uid} value={user.uid}>{user.fullName} - {user.email}</option>
                    ))}
                </select>
                {errors.user && <p className="text-sm font-medium text-destructive">{errors.user.message}</p>}
            </div>

            {selectedUser && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-md border p-4 bg-muted/50">
                     <div>
                        <Label className="text-xs">Email</Label>
                        <p className="font-medium text-sm">{selectedUser.email}</p>
                    </div>
                     <div>
                        <Label className="text-xs">House No.</Label>
                        <p className="font-medium text-sm">{selectedUser.houseNumber}</p>
                    </div>
                     <div>
                        <Label className="text-xs">Street</Label>
                        <p className="font-medium text-sm">{selectedUser.street}</p>
                    </div>
                     <div>
                        <Label className="text-xs">City</Label>
                        <p className="font-medium text-sm">{selectedUser.city}</p>
                    </div>
                </div>
            )}
            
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
            <Button type="submit" disabled={loading || !selectedUser}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Report
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
