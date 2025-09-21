'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  Award,
  Bell,
  CalendarClock,
  CalendarPlus,
  MessageSquarePlus,
  Trophy,
  ShieldAlert,
  CreditCard,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { useScheduledPickups } from '@/hooks/use-scheduled-pickups';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';
import { useUserPenalties } from '@/hooks/use-user-penalties';
import { Badge } from '@/components/ui/badge';

const notifications = [
    {
        id: 1,
        title: 'Complaint Resolved',
        description: 'Your complaint #CMP001 has been resolved.',
        time: '2 hours ago',
    },
    {
        id: 2,
        title: 'Pickup Reminder',
        description: 'Your special pickup is scheduled for tomorrow.',
        time: '1 day ago',
    },
     {
        id: 3,
        title: 'New Reward',
        description: 'You earned 20 points for reporting an issue.',
        time: '3 days ago',
    },
]

export default function DashboardPage() {
  const { pickups } = useScheduledPickups();
  const { userData } = useAuth();
  const { myPenalties } = useUserPenalties();
  
  const userPoints = (userData as any)?.points ?? 0;

  return (
    <div className="grid gap-4 md:gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <Card className="lg:col-span-2 xl:col-span-3">
        <CardHeader>
          <CardTitle>Welcome, {userData?.fullName || 'User'}!</CardTitle>
          <CardDescription>
            Here&apos;s a quick overview of your EcoNexus activity.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
           <Link href="/complaints/new">
            <Card className="hover:bg-muted/80 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Raise Complaint</CardTitle>
                <MessageSquarePlus className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Report waste issues and earn points.</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/schedule">
            <Card className="hover:bg-muted/80 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Schedule Pickup</CardTitle>
                <CalendarPlus className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                 <p className="text-xs text-muted-foreground">Arrange a special waste collection.</p>
              </CardContent>
            </Card>
          </Link>
        </CardContent>
      </Card>
      
      <Card className="lg:col-span-1 xl:col-span-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Reward Points
          </CardTitle>
          <Award className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{userPoints}</div>
          <p className="text-xs text-muted-foreground">
            Keep reporting to earn more!
          </p>
        </CardContent>
      </Card>
      
      <Card className="lg:col-span-2 xl:col-span-2">
        <CardHeader>
          <CardTitle>Recent Notifications</CardTitle>
          <CardDescription>
            Stay updated with the latest alerts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {notifications.length > 0 ? (
            <ul className="space-y-4">
              {notifications.map(notification => (
                <li key={notification.id} className="flex items-start gap-4">
                  <div className='p-2 bg-primary/10 rounded-full'>
                    <Bell className="h-4 w-4 text-primary flex-shrink-0" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{notification.title}</p>
                    <p className="text-sm text-muted-foreground">{notification.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
             <div className="text-center py-8 text-muted-foreground">
                <p>You have no new notifications.</p>
            </div>
          )}
        </CardContent>
      </Card>
      
       <Card className="lg:col-span-2 xl:col-span-2">
        <CardHeader>
          <CardTitle>Upcoming Scheduled Pickups</CardTitle>
          <CardDescription>
            You have {pickups.length} upcoming special waste collection{pickups.length === 1 ? '' : 's'}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pickups.length > 0 ? (
            <ul className="space-y-3">
              {pickups.map(pickup => (
                <li key={pickup.id} className="flex items-start gap-4">
                  <CalendarClock className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-medium">{format(pickup.date, 'EEEE, MMMM d')}</p>
                    <p className="text-sm text-muted-foreground">{pickup.timeSlot}</p>
                    <p className="text-sm text-muted-foreground">{pickup.address}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No pickups scheduled.</p>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2 xl:col-span-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-destructive" />
            My Penalties
          </CardTitle>
          <CardDescription>
            A history of non-compliance reports filed against you.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Penalty Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myPenalties.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No penalties found. Keep up the good work!
                    </TableCell>
                  </TableRow>
                ) : (
                  myPenalties.map(penalty => (
                    <TableRow key={penalty.id}>
                      <TableCell>{format(penalty.reportedAt, 'PPP')}</TableCell>
                      <TableCell>
                        <ul className="list-disc list-inside text-sm">
                          {penalty.reason.skippedDry && <li>Skipped Dry Waste</li>}
                          {penalty.reason.skippedWet && <li>Skipped Wet Waste</li>}
                        </ul>
                      </TableCell>
                      <TableCell className="font-medium">
                        {penalty.penaltyAmount ? `₹${penalty.penaltyAmount.toFixed(2)}` : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={penalty.status === 'Penalty Applied' ? 'destructive' : penalty.status === 'Paid' ? 'default' : 'secondary'}>
                          {penalty.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {penalty.status === 'Penalty Applied' && (
                          <Button asChild size="sm">
                            <Link href={`/payment/${penalty.id}`}>
                              <CreditCard className="mr-2 h-4 w-4" />
                              Pay Now
                            </Link>
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
           </Table>
        </CardContent>
      </Card>
    </div>
  );
}
