'use client';

import React from 'react';
import { useUserPenalties } from '@/hooks/use-user-penalties';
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
import { Loader2, ShieldAlert, Check, X, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

const statusVariant = {
  'Penalty Applied': 'destructive',
  Dismissed: 'default',
  Pending: 'secondary',
} as const;

export default function AdminPenaltiesPage() {
  const { penalties, applyPenalty, dismissPenalty, loading } = useUserPenalties();
  const [penaltyAmount, setPenaltyAmount] = React.useState(100);
  const { toast } = useToast();

  const handleApplyPenalty = async (penaltyId: string) => {
    try {
      await applyPenalty(penaltyId, penaltyAmount);
      toast({ title: 'Success', description: 'Penalty has been applied.' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to apply penalty.', variant: 'destructive' });
    }
  };

  const handleDismissPenalty = async (penaltyId: string) => {
     try {
      await dismissPenalty(penaltyId);
      toast({ title: 'Success', description: 'Report has been dismissed.' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to dismiss report.', variant: 'destructive' });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-destructive" />
            User Non-Compliance Reports
        </CardTitle>
        <CardDescription>
          Review and act on penalty reports submitted by employees.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Reported By</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : penalties.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No penalty reports found.
                </TableCell>
              </TableRow>
            ) : (
              penalties.map((penalty) => (
                <TableRow key={penalty.id}>
                  <TableCell>{format(penalty.reportedAt, 'PPP')}</TableCell>
                  <TableCell>
                    <div className="font-medium">{penalty.userName}</div>
                    <div className="text-sm text-muted-foreground">{penalty.userEmail}</div>
                    <div className="text-xs text-muted-foreground">{`H.No: ${penalty.userAddress.houseNumber}, ${penalty.userAddress.street}, ${penalty.userAddress.city}`}</div>
                  </TableCell>
                  <TableCell className="max-w-sm">
                    <ul className="list-disc list-inside text-sm">
                        {penalty.reason.skippedDry && <li>Skipped Dry Waste</li>}
                        {penalty.reason.skippedWet && <li>Skipped Wet Waste</li>}
                    </ul>
                    <p className="text-xs text-muted-foreground mt-1 truncate">{penalty.reason.details}</p>
                  </TableCell>
                  <TableCell>{penalty.reportedBy}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[penalty.status]}>
                      {penalty.status}
                    </Badge>
                     {penalty.status === 'Penalty Applied' && (
                        <p className="text-xs font-bold text-destructive">${penalty.penaltyAmount}</p>
                     )}
                  </TableCell>
                  <TableCell>
                    {penalty.status === 'Pending' && (
                       <div className="flex gap-2">
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm">
                                    <AlertCircle className="mr-2 h-4 w-4" /> Apply Penalty
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Apply Penalty to {penalty.userName}?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This will add a financial penalty to the user's account. This action cannot be undone.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <div className="space-y-2">
                                    <Label htmlFor="penalty-amount">Penalty Amount ($)</Label>
                                    <Input
                                        id="penalty-amount"
                                        type="number"
                                        value={penaltyAmount}
                                        onChange={(e) => setPenaltyAmount(Number(e.target.value))}
                                    />
                                </div>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleApplyPenalty(penalty.id)}>Confirm</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                        <Button variant="outline" size="sm" onClick={() => handleDismissPenalty(penalty.id)}>
                            <X className="mr-2 h-4 w-4" /> Dismiss
                        </Button>
                       </div>
                    )}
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
