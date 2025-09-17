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
import { Check, X } from 'lucide-react';

const assignedComplaints: Complaint[] = [
  {
    id: 'CMP003',
    date: '2023-10-22',
    description: 'Street sweeper missed our lane.',
    status: 'In Progress',
    category: 'Street Cleaning',
    severity: 'Low',
    raisedBy: 'Charlie Brown',
    location: 'Oak Street'
  },
  {
    id: 'CMP004',
    date: '2023-10-27',
    description: 'Large pile of garbage bags on the corner of Main St and Park Ave.',
    status: 'Pending',
    category: 'Illegal Dumping',
    severity: 'High',
    raisedBy: 'Citizen User',
    location: 'Main St and Park Ave'
  },
];

const statusVariant = {
  Resolved: 'default',
  'In Progress': 'secondary',
  Pending: 'outline',
} as const;

export default function EmployeeComplaintsPage() {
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
              <TableHead>ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assignedComplaints.map((complaint) => (
              <TableRow key={complaint.id}>
                <TableCell className="font-medium">{complaint.id}</TableCell>
                <TableCell>{complaint.date}</TableCell>
                <TableCell className="max-w-xs truncate">
                  {complaint.description}
                </TableCell>
                <TableCell>{complaint.location}</TableCell>
                <TableCell>{complaint.severity}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant[complaint.status]}>
                    {complaint.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" className="h-8 w-8">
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
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
