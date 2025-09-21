'use client';

import { useState, type FormEvent } from 'react';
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
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, CheckCircle, Loader2, MailQuestion } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setSubmitted(false);

    try {
      await sendPasswordReset(email);
      setSubmitted(true);
      toast({ title: 'Check Your Email', description: 'A password reset link has been sent.' });
    } catch (err) {
      if ((err as Error).message.includes('auth/user-not-found')) {
         setError('No user found with this email address.');
      } else {
         setError((err as Error).message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto max-w-sm w-full">
      <CardHeader className="space-y-2 text-center">
        <div className="flex justify-center mb-4">
          <Logo className="h-10 w-10 text-primary" />
        </div>
        <div className='flex items-center justify-center gap-2'>
            <MailQuestion className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl font-bold">Reset Password</CardTitle>
        </div>
        <CardDescription>
          Enter your email to receive a password reset link.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {submitted ? (
             <Alert variant="default" className="border-green-500 text-green-700">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <AlertTitle>Request Sent</AlertTitle>
              <AlertDescription>
                If an account exists for {email}, you will receive an email with instructions on how to reset your password.
              </AlertDescription>
            </Alert>
        ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
                <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                />
            </div>
            
            <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send Reset Link
            </Button>
            </form>
        )}
        <div className="mt-4 text-center text-sm">
          Remembered your password?{' '}
          <Link href="/login/user" className="underline">
            Login
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
