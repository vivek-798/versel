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
import { CalendarClock } from 'lucide-react';
import React from 'react';

export default function SchedulePage() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast({
      title: "Pickup Scheduled!",
      description: "Your special waste collection has been successfully scheduled.",
    });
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
                  <Select>
                    <SelectTrigger id="time-slot">
                      <SelectValue placeholder="Select a time" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="morning">Morning (8 AM - 12 PM)</SelectItem>
                      <SelectItem value="afternoon">
                        Afternoon (12 PM - 4 PM)
                      </SelectItem>
                      <SelectItem value="evening">Evening (4 PM - 8 PM)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    placeholder="Enter your full address"
                    defaultValue="123 Green Way, Eco City, 12345"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="occasion">Reason for Pickup (optional)</Label>
                  <Input id="occasion" placeholder="e.g., Birthday Party, Spring Cleaning" />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit">Schedule Pickup</Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
