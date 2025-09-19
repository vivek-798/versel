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
  Send,
  Trophy,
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

const leaderboard = [
  { name: 'Alice Johnson', points: 250, avatar: 'https://picsum.photos/seed/u1/40/40' },
  { name: 'You', points: 0, avatar: 'https://picsum.photos/seed/13/40/40' },
  { name: 'Bob Williams', points: 150, avatar: 'https://picsum.photos/seed/u2/40/40' },
  { name: 'Charlie Brown', points: 120, avatar: 'https://picsum.photos/seed/u3/40/40' },
  { name: 'Diana Miller', points: 95, avatar: 'https://picsum.photos/seed/u4/40/40' },
];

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
  
  const userPoints = userData?.points ?? 0;

  const updatedLeaderboard = leaderboard.map(user => 
    user.name === 'You' ? { ...user, points: userPoints } : user
  ).sort((a, b) => b.points - a.points);
  
  const handleSendNotification = () => {
    const phoneNumber = '7981392040';
    const message = `Reminder: The garbage collection vehicle will be arriving on your street shortly. Please have your waste ready for pickup.`;
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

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
      
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daily Alert (Prototype)</CardTitle>
          <CardDescription className="text-xs">
            Simulate sending a daily cleaning reminder via WhatsApp.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleSendNotification} className="w-full">
            <Send className="mr-2 h-4 w-4" />
            Send Daily Reminder
          </Button>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2 xl:col-span-1">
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
      
      <Card className="lg:col-span-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Trophy className="text-amber-500" /> Green Champion Leaderboard</CardTitle>
          <CardDescription>
            Top contributors for this month. Keep up the great work!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rank</TableHead>
                <TableHead>Citizen</TableHead>
                <TableHead className="text-right">Points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {updatedLeaderboard.map((user, index) => (
                <TableRow key={user.name} className={user.name === 'You' ? 'bg-primary/10' : ''}>
                  <TableCell className="font-medium">{index + 1}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{user.points}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
