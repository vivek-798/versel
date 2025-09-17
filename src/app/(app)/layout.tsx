'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Bell,
  CalendarClock,
  ChevronDown,
  GraduationCap,
  Grid3x3,
  HeartHandshake,
  LogOut,
  Map,
  MessageSquareWarning,
  User,
  Users,
  Shield,
  Route,
} from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
  useSidebar,
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Logo } from '@/components/Logo';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ScheduledPickupsProvider } from '@/hooks/use-scheduled-pickups';
import { useState, useEffect } from 'react';
import { ComplaintsProvider } from '@/hooks/use-complaints';

const userAvatar = PlaceHolderImages.find(img => img.id === 'user-avatar');

const userNavItems = [
  { href: '/dashboard', icon: Grid3x3, label: 'Dashboard' },
  { href: '/schedule', icon: CalendarClock, label: 'Schedule Pickup' },
  { href: '/complaints', icon: MessageSquareWarning, label: 'Complaints' },
  { href: '/donations', icon: HeartHandshake, label: 'Donations' },
  { href: '/education', icon: GraduationCap, label: 'Learn' },
  { href: '/facilities', icon: Map, label: 'Nearby Facilities' },
];

const adminNavItems = [
  { href: '/admin/employees', icon: Users, label: 'Employees' },
  { href: '/admin/complaints', icon: Shield, label: 'All Complaints' },
  { href: '/admin/schedules', icon: CalendarClock, label: 'Scheduled Pickups' },
];

const employeeNavItems = [
  { href: '/employee/route', icon: Route, label: 'My Route' },
  { href: '/employee/complaints', icon: MessageSquareWarning, label: 'Assigned Complaints' },
  { href: '/employee/schedules', icon: CalendarClock, label: 'Scheduled Pickups' },
];

type UserRole = 'user' | 'admin' | 'employee';

function AppSidebar() {
  const pathname = usePathname();
  const [role, setRole] = useState<UserRole>('user');
  const [userName, setUserName] = useState('Citizen User');
  const [userEmail, setUserEmail] = useState('user@email.com');

  useEffect(() => {
    if (pathname.startsWith('/admin')) {
      setRole('admin');
      setUserName('Admin User');
      setUserEmail('admin@gmail.com');
    } else if (pathname.startsWith('/employee')) {
      setRole('employee');
      setUserName('Employee User');
      setUserEmail('employee@gmail.com');
    } else {
      setRole('user');
       setUserName('Citizen User');
      setUserEmail('user@email.com');
    }
  }, [pathname]);


  const isActive = (href: string) => {
    // Exact match for dashboard, prefix for others.
    if (href === '/dashboard' || href === '/admin/employees' || href === '/employee/route') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };
  
  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Logo className="w-7 h-7 text-primary" />
          <span className="text-lg font-semibold tracking-tight transition-opacity duration-200 group-data-[collapsible=icon]:opacity-0">
            EcoNexus
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {role === 'user' && (
          <SidebarGroup>
            <SidebarGroupLabel>User Menu</SidebarGroupLabel>
            <SidebarMenu>
              {userNavItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href}>
                    <SidebarMenuButton
                      isActive={isActive(item.href)}
                      tooltip={{ children: item.label }}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        )}
        
        {role === 'employee' && (
          <SidebarGroup>
            <SidebarGroupLabel>Employee Menu</SidebarGroupLabel>
            <SidebarMenu>
            {employeeNavItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href}>
                  <SidebarMenuButton
                    isActive={isActive(item.href)}
                    tooltip={{ children: item.label }}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
            </SidebarMenu>
          </SidebarGroup>
        )}
        
        {role === 'admin' && (
          <SidebarGroup>
            <SidebarGroupLabel>Admin Menu</SidebarGroupLabel>
            <SidebarMenu>
            {adminNavItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href}>
                  <SidebarMenuButton
                    isActive={isActive(item.href)}
                    tooltip={{ children: item.label }}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
            </SidebarMenu>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full justify-start gap-2 h-12 px-2 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:w-12 group-data-[collapsible=icon]:h-12 group-data-[collapsible=icon]:justify-center">
              {userAvatar && (
                 <Image
                  src={userAvatar.imageUrl}
                  alt="User avatar"
                  width={32}
                  height={32}
                  className="rounded-full"
                />
              )}
              <div className="text-left group-data-[collapsible=icon]:hidden">
                <p className="font-medium text-sm">{userName}</p>
                <p className="text-xs text-muted-foreground">{userEmail}</p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 mb-2" side="top" align="start">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <Link href="/">
              <DropdownMenuItem>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}


function AppHeader() {
  return (
    <header className="flex h-16 items-center gap-4 border-b bg-card px-6 sticky top-0 z-10">
      <SidebarTrigger className="md:hidden" />
      <div className="flex-1">
        {/* Can add breadcrumbs or page title here */}
      </div>
      <Button variant="ghost" size="icon">
        <Bell className="h-5 w-5" />
        <span className="sr-only">Notifications</span>
      </Button>
    </header>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <ComplaintsProvider>
        <ScheduledPickupsProvider>
          <div className="flex min-h-screen">
            <AppSidebar />
            <SidebarInset className="flex flex-col flex-1">
              <AppHeader />
              <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-background">
                {children}
              </main>
            </SidebarInset>
          </div>
        </ScheduledPickupsProvider>
      </ComplaintsProvider>
    </SidebarProvider>
  );
}
