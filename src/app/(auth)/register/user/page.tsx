'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/hooks/use-auth';
import { FormEvent, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Loader2, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function UserRegisterPage() {
  const { signUp } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const fullName = formData.get('full-name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const houseNumber = formData.get('houseNumber') as string;
    const roadNumber = formData.get('roadNumber') as string;
    const street = formData.get('street') as string;
    const city = formData.get('city') as string;
    const pincode = formData.get('pincode') as string;
    const state = formData.get('state') as string;
    const mobileNumber = formData.get('mobileNumber') as string;

    try {
      await signUp(email, password, fullName, houseNumber, roadNumber, street, city, pincode, state, mobileNumber);
      toast({
        title: 'Registration Successful',
        description: "Please log in to continue.",
      });
      router.push('/login/user');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto max-w-lg w-full">
      <CardHeader className="space-y-1 text-center">
        <div className="flex justify-center mb-4">
          <Logo className="h-10 w-10 text-primary" />
        </div>
         <div className='flex items-center justify-center gap-2'>
            <User className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl font-bold">Create an Account</CardTitle>
        </div>
        <CardDescription>
          Enter your information to join the EcoNexus community
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
           {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Registration Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-2">
            <Label htmlFor="full-name">Username</Label>
            <Input id="full-name" name="full-name" placeholder="John Doe" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="m@example.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" required />
          </div>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <div className="space-y-2">
                <Label htmlFor="houseNumber">House Number</Label>
                <Input id="houseNumber" name="houseNumber" placeholder="e.g., #42" required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="roadNumber">Road Number</Label>
                <Input id="roadNumber" name="roadNumber" placeholder="e.g., 123" required />
            </div>
          </div>
          <div className="space-y-2">
              <Label htmlFor="street">Street</Label>
              <Input id="street" name="street" placeholder="e.g., Green Valley" required />
          </div>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" name="city" placeholder="e.g., Eco City" required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="pincode">Pincode</Label>
                <Input id="pincode" name="pincode" placeholder="e.g., 12345" required />
            </div>
          </div>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" name="state" placeholder="e.g., California" required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="mobileNumber">Mobile Number</Label>
                <Input id="mobileNumber" name="mobileNumber" type="tel" placeholder="e.g., 123-456-7890" required />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Account
          </Button>
        </form>
        <div className="mt-4 text-center text-sm">
          Already have an account?{' '}
          <Link href="/login/user" className="underline">
            Login
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

