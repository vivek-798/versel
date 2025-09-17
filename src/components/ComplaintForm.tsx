'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { triageComplaintAction, type TriageState } from '@/lib/actions';
import { AlertCircle, Bot, CheckCircle, Loader2 } from 'lucide-react';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Triage Complaint
    </Button>
  );
}

export function ComplaintForm() {
  const initialState: TriageState = null;
  const [state, formAction] = useFormState(triageComplaintAction, initialState);

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="description">Complaint Description</Label>
          <Textarea
            id="description"
            name="description"
            placeholder="e.g., There is a large pile of garbage bags on the corner of Main St and Park Ave that hasn't been picked up in days."
            rows={5}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="location">Location (optional)</Label>
          <Input
            id="location"
            name="location"
            placeholder="e.g., Near the old library"
          />
        </div>
        <SubmitButton />
      </form>

      {state?.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state?.summary && (
        <Card className="bg-primary/5">
          <CardHeader className="flex-row gap-3 space-y-0">
             <Bot className="h-6 w-6 text-primary" />
            <div>
            <CardTitle>AI Triage Complete</CardTitle>
            <p className="text-sm text-muted-foreground">Here is the analysis of your report.</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-sm">Summary</h4>
              <p className="text-sm text-muted-foreground">{state.summary}</p>
            </div>
             <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-semibold">Category</h4>
                  <p className="text-muted-foreground">{state.category}</p>
                </div>
                <div>
                  <h4 className="font-semibold">Severity</h4>
                  <p className="text-muted-foreground">{state.severity}</p>
                </div>
             </div>
             <div>
                <h4 className="font-semibold text-sm">Assigned Authority</h4>
                <p className="text-sm text-muted-foreground">{state.relevantAuthority}</p>
            </div>
             <Alert variant="default" className="bg-card">
              <CheckCircle className="h-4 w-4 text-primary" />
              <AlertTitle>Action Taken</AlertTitle>
              <AlertDescription>
                Your complaint has been successfully filed and routed to the correct department. You have been awarded 20 reward points!
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
