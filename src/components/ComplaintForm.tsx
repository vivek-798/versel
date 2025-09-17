'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { triageComplaintAction, type TriageState } from '@/lib/actions';
import { AlertCircle, Bot, CheckCircle, Loader2, ImagePlus } from 'lucide-react';
import React, { useState } from 'react';
import Image from 'next/image';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Raise Complaint
    </Button>
  );
}

export function ComplaintForm() {
  const initialState: TriageState = null;
  const [state, formAction] = useFormState(triageComplaintAction, initialState);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const photoInputRef = React.useRef<HTMLInputElement>(null);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPhotoPreview(null);
    }
  };

  const handleFormAction = (formData: FormData) => {
    if (photoInputRef.current?.files?.[0]) {
      const file = photoInputRef.current.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        formData.set('photoDataUri', reader.result as string);
        formAction(formData);
      };
      reader.readAsDataURL(file);
    } else {
      formAction(formData);
    }
  };

  return (
    <div className="space-y-6">
      <form action={handleFormAction} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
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
          </div>
          <div className="space-y-2">
            <Label htmlFor="photo">Upload Photo</Label>
            <div className="flex items-center justify-center w-full">
              <label htmlFor="photo" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted/80">
                {photoPreview ? (
                  <Image src={photoPreview} alt="Complaint preview" width={192} height={192} className="object-contain h-full w-full p-2" />
                ) : (
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <ImagePlus className="w-8 h-8 mb-4 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG or GIF</p>
                  </div>
                )}
                <Input id="photo" name="photo" type="file" className="hidden" onChange={handlePhotoChange} ref={photoInputRef} accept="image/*" />
              </label>
            </div>
          </div>
        </div>
        <input type="hidden" name="photoDataUri" value={photoPreview || ''} />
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
