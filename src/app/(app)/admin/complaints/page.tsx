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
import type { Complaint } from '@/lib/types';
import Image from 'next/image';

// This is mock data. In a real application, you would fetch this from a database.
const allComplaints: Complaint[] = [
  {
    id: 'CMP001',
    date: '2023-10-26',
    description: 'Waste not collected from my street for 3 days.',
    status: 'Resolved',
    category: 'Missed Collection',
    severity: 'Medium',
    raisedBy: 'Alice Johnson',
    location: '123 Green Way, Eco City'
  },
  {
    id: 'CMP002',
    date: '2023-10-24',
    description: 'Illegal dumping of construction debris in the park.',
    status: 'Resolved',
    category: 'Illegal Dumping',
    severity: 'High',
    raisedBy: 'Bob Williams',
    location: 'Central Park'
  },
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
    location: 'Main St and Park Ave',
    imageUrl: 'https://picsum.photos/seed/garbage-pile/200/150'
  },
];

const statusVariant = {
  Resolved: 'default',
  'In Progress': 'secondary',
  Pending: 'outline',
} as const;

export default function AdminComplaintsPage() {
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
            {allComplaints.map((complaint) => (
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
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
