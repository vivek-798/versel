'use client';

import { useParams, useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CreditCard, Wallet } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const paymentMethods = [
  { id: 'gpay', name: 'GPay', icon: '/gpay-icon.png' },
  { id: 'phonepe', name: 'PhonePe', icon: '/phonepe-icon.png' },
  { id: 'upi', name: 'UPI', icon: '/upi-icon.png' },
  { id: 'card', name: 'Credit/Debit Card', icon: null },
];


export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const penaltyId = params.penaltyId;
  const penaltyAmount = 50; // In a real app, you'd fetch this

  const handlePayment = () => {
    // In a real app, this would trigger the payment processing logic.
    // For this demo, we'll just show a success message and redirect.
    toast({
      title: 'Payment Successful!',
      description: `Your payment of ₹${penaltyAmount.toFixed(2)} has been received.`,
    });
    // Here you would also update the penalty status in Firestore to 'Paid'.
    router.push('/dashboard');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Wallet />
            Complete Your Payment
          </CardTitle>
          <CardDescription>
            You are paying a penalty for a non-compliance report.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-between items-center bg-muted/50 p-4 rounded-lg">
            <span className="text-muted-foreground">Penalty Amount</span>
            <span className="text-2xl font-bold">₹{penaltyAmount.toFixed(2)}</span>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Select Payment Method</h3>
            <RadioGroup defaultValue="card" className="grid gap-4">
              {paymentMethods.map(method => (
                <Label
                  key={method.id}
                  htmlFor={method.id}
                  className="flex items-center gap-4 rounded-md border p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary"
                >
                   <RadioGroupItem value={method.id} id={method.id} />
                   {method.icon ? (
                     <div className="relative h-8 w-14 flex items-center">
                        <Image 
                            src={method.icon}
                            alt={`${method.name} icon`}
                            width={56} // w-14
                            height={32} // h-8
                            className="object-contain"
                        />
                     </div>
                   ) : (
                    <CreditCard className="h-6 w-6 text-muted-foreground" />
                   )}
                  <span>{method.name}</span>
                </Label>
              ))}
            </RadioGroup>
          </div>
        </CardContent>
        <CardFooter className="flex-col items-stretch gap-4">
          <Button className="w-full" size="lg" onClick={handlePayment}>
            Pay Securely
          </Button>
          <Button variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
