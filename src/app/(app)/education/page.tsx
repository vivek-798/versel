'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { CheckCircle, Film } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
  <Card className="overflow-hidden flex flex-col">
    <div className="relative aspect-video">
      <Image
        src={video.imageUrl}
        alt={video.title}
        fill
        className="object-cover"
        data-ai-hint={video.imageHint}
      />
    </div>
    <CardHeader>
      <CardTitle className="text-base">{video.title}</CardTitle>
      <CardDescription className="line-clamp-2 text-xs">{video.description}</CardDescription>
    </CardHeader>
    <CardContent className="mt-auto">
      <div className="flex justify-between items-center">
        <span className="text-sm font-bold text-primary">{video.points} Points</span>
        <Button
          onClick={() => onComplete(video.id, video.points)}
          disabled={isCompleted}
          size="sm"
        >
          {isCompleted ? (
            <>
              <CheckCircle className="mr-2 h-4 w-4" />
              Completed
            </>
          ) : (
            'Mark as Complete'
          )}
        </Button>
      </div>
    </CardContent>
  </Card>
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
