'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { CalendarClock, Loader2 } from 'lucide-react';
import React from 'react';
import { useScheduledPickups } from '@/hooks/use-scheduled-pickups';

export default function SchedulePage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [timeSlot, setTimeSlot] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const { addPickup } = useScheduledPickups();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const address = formData.get('address') as string;
    const occasion = formData.get('occasion') as string;

    if (!date || !timeSlot || !address) {
       toast({
        title: "Incomplete Information",
        description: "Please select a date, time slot, and provide an address.",
        variant: 'destructive'
      });
      setIsSubmitting(false);
      return;
    }

    try {
      await addPickup({ date, timeSlot, address, occasion });
      
      toast({
        title: "Pickup Scheduled!",
        description: "Your special waste collection has been successfully scheduled.",
      });

      // Reset form
      setDate(new Date());
      setTimeSlot('');
      (e.target as HTMLFormElement).reset();
    } catch (error) {
       toast({
        title: "Error",
        description: (error as Error).message,
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <CalendarClock className="h-6 w-6 text-primary" />
              <div>
                <CardTitle>Schedule a Special Pickup</CardTitle>
                <CardDescription>
                  For functions, celebrations, or bulk waste disposal.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Select a Date</Label>
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border p-0"
                  disabled={(d) => d < new Date(new Date().setDate(new Date().getDate() - 1))}
                />
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="time-slot">Preferred Time Slot</Label>
                  <Select name="timeSlot" onValueChange={setTimeSlot} value={timeSlot} required>
                    <SelectTrigger id="time-slot">
                      <SelectValue placeholder="Select a time" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Morning (8 AM - 12 PM)">Morning (8 AM - 12 PM)</SelectItem>
                      <SelectItem value="Afternoon (12 PM - 4 PM)">
                        Afternoon (12 PM - 4 PM)
                      </SelectItem>
                      <SelectItem value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    name="address"
                    placeholder="Enter your full address"
                    defaultValue="123 Green Way, Eco City, 12345"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="occasion">Reason for Pickup (optional)</Label>
                  <Input name="occasion" id="occasion" placeholder="e.g., Birthday Party, Spring Cleaning" />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Schedule Pickup
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
