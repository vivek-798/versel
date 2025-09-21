'use client';

import { useComplaints } from '@/hooks/use-complaints';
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
import { Check, X, Loader2, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

const statusVariant = {
  Resolved: 'default',
  'In Progress': 'secondary',
  Pending: 'outline',
} as const;

export default function EmployeeComplaintsPage() {
  const { complaints, loading, resolveComplaint } = useComplaints();
  const { toast } = useToast();
  
  const assignedComplaints = complaints.filter(c => c.status !== 'Resolved');

  const handleResolve = async (complaintId: string, userId: string) => {
    try {
      await resolveComplaint(complaintId, userId);
      toast({
        title: 'Complaint Resolved',
        description: 'The complaint status has been updated to "Resolved".',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to resolve the complaint.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assigned Complaints</CardTitle>
        <CardDescription>
          Review and resolve complaints assigned to you.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Image</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
             {loading ? (
                <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                        <p className="mt-2 text-muted-foreground">Loading complaints...</p>
                    </TableCell>
                </TableRow>
             ) : assignedComplaints.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No assigned complaints.
                </TableCell>
              </TableRow>
            ) : (
              assignedComplaints.map((complaint) => (
                <TableRow key={complaint.id}>
                  <TableCell>
                    {complaint.imageUrl ? (
                      <div className="relative w-24 h-24 rounded-md overflow-hidden">
                        <Image
                          src={complaint.imageUrl}
                          alt={complaint.description}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : <div className="w-24 h-24 bg-muted rounded-md flex items-center justify-center text-xs text-muted-foreground">No Image</div>}
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p className="font-medium">{complaint.category}</p>
                    <p className="text-muted-foreground truncate">{complaint.description}</p>
                  </TableCell>
                  <TableCell>
                     <Button variant="link" asChild className="p-0 h-auto font-normal">
                      <Link href={`/employee/complaint/${complaint.id}`}>
                        <MapPin className="mr-2 h-4 w-4" />
                        {complaint.location}
                      </Link>
                    </Button>
                  </TableCell>
                  <TableCell>{complaint.severity}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[complaint.status]}>
                      {complaint.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={() => handleResolve(complaint.id, complaint.userId)}
                        disabled={complaint.status === 'In Progress'}
                      >
                        <Check className="h-4 w-4" />
                        <span className="sr-only">Resolve</span>
                      </Button>
                      <Button variant="destructive" size="icon" className="h-8 w-8">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Cannot Resolve</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
