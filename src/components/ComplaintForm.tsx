'use client';

import { useFormStatus } from 'react-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { triageComplaintAction, type TriageState } from '@/lib/actions';
import { AlertCircle, Bot, CheckCircle, Loader2, ImagePlus, MapPin, LocateFixed } from 'lucide-react';
import React, { useState, useActionState, useEffect } from 'react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useComplaints } from '@/hooks/use-complaints';
import { format } from 'date-fns';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Raise Complaint
    </Button>
  );
}

const mapImage = PlaceHolderImages.find(img => img.id === 'map-placeholder');


export function ComplaintForm() {
  const initialState: TriageState = null;
  const [state, formAction] = useActionState(triageComplaintAction, initialState);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [pinPosition, setPinPosition] = useState({ x: 50, y: 50 });
  const [formKey, setFormKey] = useState(Date.now()); // to reset the form

  const { addComplaint } = useComplaints();

  useEffect(() => {
    if (state && !state.error && state.summary) {
       addComplaint({
        id: `CMP-${Date.now()}`,
        date: format(new Date(), 'yyyy-MM-dd'),
        description: state.summary,
        status: 'Pending',
        category: state.category,
        severity: state.severity,
        raisedBy: 'Citizen User',
        location: location,
        imageUrl: photoPreview ?? undefined
      });

      // Reset form
      setPhotoPreview(null);
      setLocation('');
      setFormKey(Date.now());
    }
  }, [state, addComplaint, photoPreview, location]);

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
  
  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        setLocation(`Lat: ${lat.toFixed(6)}, Lon: ${lon.toFixed(6)}`);
        // This is a mock conversion of lat/lon to pixel position on the map image
        // In a real app, you would use a map library for this.
        const x = ((lon + 180) / 360) * 100;
        const y = ((90 - lat) / 180) * 100;
        setPinPosition({ x, y });
      });
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPinPosition({ x, y });
    setLocation(`Pinned at ${x.toFixed(2)}%, ${y.toFixed(2)}% on map`);
  };

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-6" key={formKey}>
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

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
             <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                 <div className="flex gap-2 mb-2">
                    <Button type="button" variant="outline" size="sm" onClick={handleUseCurrentLocation} >
                        <LocateFixed className="mr-2 h-4 w-4" /> Use Current Location
                    </Button>
                </div>
                <Input
                    id="location"
                    name="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Enter address or use location buttons"
                    required
                />
            </div>
            <div className="space-y-2">
              <Label htmlFor="photo">Upload Photo (optional)</Label>
              <div className="flex items-center justify-center w-full">
                <label htmlFor="photo" className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted/80">
                  {photoPreview ? (
                    <Image src={photoPreview} alt="Complaint preview" width={160} height={160} className="object-contain h-full w-full p-2" />
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <ImagePlus className="w-8 h-8 mb-4 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span></p>
                      <p className="text-xs text-muted-foreground">PNG, JPG or GIF</p>
                    </div>
                  )}
                  <Input id="photo" name="photo" type="file" className="hidden" onChange={handlePhotoChange} accept="image/*" />
                </label>
              </div>
            </div>
          </div>
          <div className="space-y-2">
             <Label>Map Preview</Label>
              <div 
                className="relative w-full h-full min-h-[280px] overflow-hidden rounded-lg border cursor-crosshair"
                onClick={handleMapClick}
              >
                {mapImage && (
                <Image
                    src={mapImage.imageUrl}
                    alt={mapImage.description}
                    fill
                    className="object-cover"
                    data-ai-hint={mapImage.imageHint}
                />
                )}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ top: `${pinPosition.y}%`, left: `${pinPosition.x}%` }}>
                    <MapPin className="h-8 w-8 text-red-500 drop-shadow-lg" />
                </div>
            </div>
          </div>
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
