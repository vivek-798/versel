'use client';

import { PlusCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { useComplaints } from '@/hooks/use-complaints';

const statusVariant = {
  Resolved: 'default',
  'In Progress': 'secondary',
  Pending: 'outline',
} as const;

export default function ComplaintsPage() {
  const { complaints, loading } = useComplaints();
  const userComplaints = complaints.filter(c => c.raisedBy === 'Citizen User');

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>My Complaints</CardTitle>
          <CardDescription>
            A history of all the issues you have reported.
          </CardDescription>
        </div>
        <Button asChild>
          <Link href="/complaints/new">
            <PlusCircle className="mr-2 h-4 w-4" /> New Complaint
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                  <p className="mt-2 text-muted-foreground">Loading complaints...</p>
                </TableCell>
              </TableRow>
            ) : userComplaints.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  You haven&apos;t reported any issues yet.
                </TableCell>
              </TableRow>
            ) : (
              userComplaints.map((complaint) => (
                <TableRow key={complaint.id}>
                  <TableCell>{complaint.date}</TableCell>
                  <TableCell className="max-w-xs truncate">
                    {complaint.description}
                  </TableCell>
                  <TableCell>{complaint.category}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[complaint.status]}>
                      {complaint.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
