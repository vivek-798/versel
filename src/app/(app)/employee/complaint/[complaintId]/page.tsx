'use client';

import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { useComplaints } from '@/hooks/use-complaints';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Loader2, ArrowLeft, User, Calendar, Tag, AlertTriangle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';

const mapImage = PlaceHolderImages.find(img => img.id === 'map-placeholder');

export default function ComplaintDetailPage() {
    const params = useParams();
    const router = useRouter();
    const complaintId = params.complaintId as string;
    const { complaints, loading } = useComplaints();

    const complaint = complaints.find(c => c.id === complaintId);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }

    if (!complaint) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Complaint Not Found</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>The requested complaint could not be found.</p>
                     <Button onClick={() => router.back()} className="mt-4">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
                    </Button>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <div className="max-w-4xl mx-auto space-y-6">
             <Button onClick={() => router.back()} variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to All Complaints
            </Button>
            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Complaint Details</CardTitle>
                        <CardDescription>ID: {complaint.id}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div className="flex items-start gap-3">
                            <Calendar className="h-5 w-5 text-muted-foreground mt-1" />
                            <div>
                                <p className="font-medium text-sm">Date Reported</p>
                                <p className="text-muted-foreground">{complaint.date}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <User className="h-5 w-5 text-muted-foreground mt-1" />
                            <div>
                                <p className="font-medium text-sm">Raised By</p>
                                <p className="text-muted-foreground">{complaint.raisedBy}</p>
                            </div>
                        </div>
                         <div className="flex items-start gap-3">
                            <Tag className="h-5 w-5 text-muted-foreground mt-1" />
                            <div>
                                <p className="font-medium text-sm">Category</p>
                                <p className="text-muted-foreground">{complaint.category}</p>
                            </div>
                        </div>
                         <div className="flex items-start gap-3">
                            <AlertTriangle className="h-5 w-5 text-muted-foreground mt-1" />
                            <div>
                                <p className="font-medium text-sm">Severity</p>
                                <p className="text-muted-foreground">{complaint.severity}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <Info className="h-5 w-5 text-muted-foreground mt-1" />
                            <div>
                                <p className="font-medium text-sm">Description</p>
                                <p className="text-muted-foreground">{complaint.description}</p>
                            </div>
                        </div>
                        
                        {complaint.imageUrl && (
                             <div>
                                <p className="font-medium text-sm mb-2">Attached Image</p>
                                 <div className="relative w-full aspect-video rounded-md overflow-hidden border">
                                    <Image
                                    src={complaint.imageUrl}
                                    alt={complaint.description}
                                    fill
                                    className="object-cover"
                                    />
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
                <Card className="flex flex-col">
                    <CardHeader>
                        <CardTitle>Location</CardTitle>
                        <CardDescription>{complaint.location}</CardDescription>
                    </CardHeader>
                     <CardContent className="flex-1">
                        <div className="relative w-full h-full min-h-[300px] overflow-hidden rounded-lg border">
                            {mapImage && (
                            <Image
                                src={mapImage.imageUrl}
                                alt={mapImage.description}
                                fill
                                className="object-cover"
                                data-ai-hint={mapImage.imageHint}
                            />
                            )}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                                <div className="relative">
                                    <div className="absolute -top-8 -left-4">
                                        <div className="relative">
                                            <div className="w-8 h-8 bg-red-500 rounded-full animate-ping" />
                                            <div className="absolute top-0 left-0 w-8 h-8 bg-red-500 rounded-full" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
