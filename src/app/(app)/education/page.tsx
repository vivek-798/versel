'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { CheckCircle, Film, PlayCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from '@/components/ui/dialog';
import type { EducationalVideo } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

const videos: EducationalVideo[] = PlaceHolderImages
  .filter(img => img.id.startsWith('education-'))
  .map(img => ({
    id: img.id,
    title: img.description,
    description: `Learn about ${img.imageHint} and how you can contribute to a greener planet.`,
    imageUrl: img.imageUrl,
    imageHint: img.imageHint,
    type: img.id.includes('child') ? 'child' : 'adult',
    points: 10,
  }));

const VideoAssignmentCard = ({
  video,
  onComplete,
  isCompleted,
}: {
  video: EducationalVideo;
  onComplete: (videoId: string, points: number) => void;
  isCompleted: boolean;
}) => (
    <Dialog>
        <DialogTrigger asChild>
            <Card className="overflow-hidden flex flex-col cursor-pointer group">
                <div className="relative aspect-video">
                <Image
                    src={video.imageUrl}
                    alt={video.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={video.imageHint}
                />
                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <PlayCircle className="h-12 w-12 text-white/80" />
                </div>
                 {isCompleted && (
                    <div className="absolute top-2 right-2 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle className="h-4 w-4" />
                        <span>Completed</span>
                    </div>
                )}
                </div>
                <CardHeader>
                <CardTitle className="text-base">{video.title}</CardTitle>
                <CardDescription className="line-clamp-2 text-xs">{video.description}</CardDescription>
                </CardHeader>
                 <CardContent className="mt-auto">
                    <div className="flex justify-between items-center">
                        <span className="text-sm font-bold text-primary">{video.points} Points</span>
                         <span className="text-xs text-muted-foreground">Click to watch</span>
                    </div>
                </CardContent>
            </Card>
        </DialogTrigger>
        <DialogContent className="sm:max-w-2xl">
             <DialogHeader>
                <DialogTitle>{video.title}</DialogTitle>
                <DialogDescription>{video.description}</DialogDescription>
            </DialogHeader>
            <div className="aspect-video bg-muted rounded-md flex items-center justify-center">
                 <div className="relative w-full h-full">
                    <Image
                        src={video.imageUrl}
                        alt={video.title}
                        fill
                        className="object-cover rounded-md"
                    />
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                         {/* This would be a real video player */}
                        <Film className="h-24 w-24 text-white/50" />
                    </div>
                 </div>
            </div>
             <DialogFooter className="sm:justify-between">
                <div className="text-sm text-muted-foreground">
                    {isCompleted ? "You have already earned points for this assignment." : "Points will be awarded after you close this."}
                </div>
                <DialogClose asChild>
                    <Button 
                        type="button" 
                        onClick={() => {
                            if (!isCompleted) {
                                onComplete(video.id, video.points)
                            }
                        }}
                    >
                      <X className="mr-2 h-4 w-4" />  Close
                    </Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);

export default function EducationPage() {
  const [completedVideos, setCompletedVideos] = useState<string[]>([]);
  const { user, addPoints } = useAuth();
  const { toast } = useToast();

  const handleCompleteVideo = (videoId: string, points: number) => {
    if (!user) {
      toast({
        title: "Not Logged In",
        description: "You must be logged in to complete assignments.",
        variant: "destructive",
      });
      return;
    }
    
    if (completedVideos.includes(videoId)) return;

    addPoints(user.uid, points);
    setCompletedVideos(prev => [...prev, videoId]);
    toast({
      title: "Assignment Completed!",
      description: `You've earned ${points} reward points.`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Assignment Center</h1>
        <p className="text-muted-foreground">
          Complete assignments by watching videos and earn reward points!
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((video) => (
          <VideoAssignmentCard
            key={video.id}
            video={video}
            onComplete={handleCompleteVideo}
            isCompleted={completedVideos.includes(video.id)}
          />
        ))}
      </div>
    </div>
  );
}
