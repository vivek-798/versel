'use client';

import { useComplaints } from '@/hooks/use-complaints';
import { Badge } from '@/components/ui/badge';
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
import Image from 'next/image';
import { Loader2 } from 'lucide-react';

const statusVariant = {
  Resolved: 'default',
  'In Progress': 'secondary',
  Pending: 'outline',
} as const;

export default function AdminComplaintsPage() {
  const { complaints, loading } = useComplaints();
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>All Complaints</CardTitle>
        <CardDescription>
          View and manage all user-submitted complaints.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Image</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Raised By</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
                <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                        <p className="mt-2 text-muted-foreground">Loading complaints...</p>
                    </TableCell>
                </TableRow>
            ) : complaints.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No complaints yet.
                </TableCell>
              </TableRow>
            ) : (
              complaints.map((complaint) => (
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
                  <TableCell>{complaint.location}</TableCell>
                  <TableCell>{complaint.raisedBy}</TableCell>
                  <TableCell>{complaint.date}</TableCell>
                  <TableCell>{complaint.severity}</TableCell>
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
  )
}
