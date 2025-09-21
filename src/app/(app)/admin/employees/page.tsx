'use client';
import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useEmployees } from '@/hooks/use-employees';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function AdminEmployeesPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const { employees, loading: employeesLoading } = useEmployees();

  async function handleAddEmployee(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const fullName = formData.get('fullName') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const joiningDate = formData.get('joiningDate') as string;
    const assignedRoute = formData.get('assignedRoute') as string;
    const mobileNumber = formData.get('mobileNumber') as string;

    const employeeId = 'EMP' + Date.now().toString().slice(-6);

    try {
       // Use the main auth instance
       const userCredential = await createUserWithEmailAndPassword(auth, email, password);
       
       await setDoc(doc(db, 'employees', userCredential.user.uid), {
         uid: userCredential.user.uid,
         fullName,
         email,
         role: 'employee',
         employeeId,
         joiningDate,
         assignedRoute,
         mobileNumber,
       });

      toast({
        title: 'Employee Added',
        description: `${fullName} has been added with ID: ${employeeId}.`,
      });
      setOpen(false);
      (e.target as HTMLFormElement).reset();
    } catch (error: any) {
      console.error('Error adding employee:', error);
       if (error.code === 'auth/email-already-in-use') {
        toast({
          title: 'Error: Email already in use',
          description: 'An account with this email address already exists.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Error',
          description: error.message || 'Failed to add employee.',
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Manage Employees</CardTitle>
          <CardDescription>
            Add, view, and manage employee details.
          </CardDescription>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Employee
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleAddEmployee}>
              <DialogHeader>
                <DialogTitle>Add New Employee</DialogTitle>
                <DialogDescription>
                  Fill in the details for the new employee. The ID will be generated automatically.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" name="fullName" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" name="password" type="password" required minLength={6} />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="mobileNumber">Mobile Number</Label>
                  <Input id="mobileNumber" name="mobileNumber" type="tel" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="joiningDate">Joining Date</Label>
                  <Input id="joiningDate" name="joiningDate" type="date" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assignedRoute">Assigned Route</Label>
                  <Input id="assignedRoute" name="assignedRoute" required />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Add Employee
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
          <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Employee ID</TableHead>
                    <TableHead>Mobile Number</TableHead>
                    <TableHead>Joining Date</TableHead>
                    <TableHead>Assigned Route</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {employeesLoading ? (
                    <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                             <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                            <p className="mt-2 text-muted-foreground">Loading employees...</p>
                        </TableCell>
                    </TableRow>
                ) : employees.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                            No employees found. Add one to get started.
                        </TableCell>
                    </TableRow>
                ) : (
                    employees.map(employee => (
                        <TableRow key={employee.uid}>
                            <TableCell>{employee.fullName}</TableCell>
                            <TableCell>{employee.email}</TableCell>
                            <TableCell>{employee.employeeId}</TableCell>
                            <TableCell>{employee.mobileNumber}</TableCell>
                            <TableCell>{employee.joiningDate}</TableCell>
                            <TableCell>{employee.assignedRoute}</TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
          </Table>
      </CardContent>
    </Card>
  );
}
