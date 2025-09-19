'use client';

import { useScheduledPickups } from '@/hooks/use-scheduled-pickups';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';

export default function EmployeeSchedulesPage() {
  const { pickups, loading } = useScheduledPickups();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Pickups</CardTitle>
        <CardDescription>
          View all assigned special pickups.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Time Slot</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Scheduled By</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                        <p className="mt-2 text-muted-foreground">Loading schedules...</p>
                    </TableCell>
                </TableRow>
            ) : pickups.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No pickups assigned for today.
                </TableCell>
              </TableRow>
            ) : (
              pickups.map((pickup) => (
                <TableRow key={pickup.id}>
                  <TableCell>{format(pickup.date, 'PPP')}</TableCell>
                  <TableCell>{pickup.timeSlot}</TableCell>
                  <TableCell>{pickup.address}</TableCell>
                  <TableCell>{pickup.occasion || 'N/A'}</TableCell>
                  <TableCell>{pickup.username}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
