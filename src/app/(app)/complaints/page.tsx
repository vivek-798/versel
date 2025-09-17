import { PlusCircle } from 'lucide-react';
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
import type { Complaint } from '@/lib/types';

const complaints: Complaint[] = [
  {
    id: 'CMP001',
    date: '2023-10-26',
    description: 'Waste not collected from my street for 3 days.',
    status: 'Resolved',
    category: 'Missed Collection',
    severity: 'Medium'
  },
  {
    id: 'CMP002',
    date: '2023-10-24',
    description: 'Illegal dumping of construction debris in the park.',
    status: 'Resolved',
    category: 'Illegal Dumping',
    severity: 'High'
  },
  {
    id: 'CMP003',
    date: '2023-10-22',
    description: 'Street sweeper missed our lane.',
    status: 'In Progress',
    category: 'Street Cleaning',
    severity: 'Low'
  },
];

const statusVariant = {
  Resolved: 'default',
  'In Progress': 'secondary',
  Pending: 'outline',
} as const;

export default function ComplaintsPage() {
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
            {complaints.map((complaint) => (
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
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
