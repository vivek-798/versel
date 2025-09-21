'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { BookOpen, CheckCircle, Film, GraduationCap, Library, PlayCircle, X } from 'lucide-react';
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
import type { EducationalContent } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

const videos: EducationalContent[] = [
  {
    id: 'education-adult-1',
    title: 'A person sorting plastic bottles into a recycling bin.',
    description: 'Learn about recycling plastic and how you can contribute to a greener planet.',
    imageUrl: '/images/assignment-1.png',
    imageHint: 'recycling plastic',
    contentType: 'video',
    points: 10,
    videoUrl: 'https://www.youtube.com/embed/6jQ7y_qQYUA'
  },
  {
    id: 'education-adult-2',
    title: 'A diagram showing a composting process.',
    description: 'Learn about composting and how you can contribute to a greener planet.',
    imageUrl: '/images/assignment-2.png',
    imageHint: 'compost diagram',
    contentType: 'video',
    points: 10,
    videoUrl: 'https://www.youtube.com/embed/OasbYWF4_S8'
  },
  {
    id: 'education-adult-3',
    title: 'A worker at a recycling facility.',
    description: 'Learn about recycling facilities and how you can contribute to a greener planet.',
    imageUrl: '/images/assignment-3.png',
    imageHint: 'recycling facility',
    contentType: 'video',
    points: 10,
    videoUrl: 'https://www.youtube.com/embed/koWRsaYdAMs'
  },
  {
    id: 'education-adult-4',
    title: 'Reducing E-Waste',
    description: 'Understand the impact of electronic waste and how to dispose of it responsibly.',
    imageUrl: '/images/ewaste.jpeg',
    imageHint: 'electronic waste',
    contentType: 'video',
    points: 15,
    videoUrl: 'https://www.youtube.com/embed/sW_7i6T_H78'
  },
  {
    id: 'education-adult-5',
    title: 'The Journey of a Plastic Bottle',
    description: 'Follow a plastic bottle from disposal to its new life as a recycled product.',
    imageUrl: '/images/plastic.jpeg',
    imageHint: 'plastic bottle journey',
    contentType: 'video',
    points: 10,
    videoUrl: 'https://www.youtube.com/embed/hKd7b5_qA4c'
  },
  {
    id: 'education-adult-6',
    title: 'DIY Upcycling Projects',
    description: 'Get creative and learn how to turn common household waste into useful items.',
    imageUrl: '/images/diy.jpeg',
    imageHint: 'diy upcycling',
    contentType: 'video',
    points: 20,
    videoUrl: 'https://www.youtube.com/embed/y_m_v-K-w-s'
  },
  {
    id: 'education-adult-7',
    title: 'Waste-to-Energy Explained',
    description: 'Discover how modern technology can convert non-recyclable waste into electricity.',
    imageUrl: '/images/energy.jpeg',
    imageHint: 'waste to energy',
    contentType: 'video',
    points: 15,
    videoUrl: 'https://www.youtube.com/watch?v=O9pwV3JoqwA'
  },
  {
    id: 'education-adult-8',
    title: 'The Problem with Fast Fashion',
    description: 'Learn about the environmental cost of the fashion industry and how to make sustainable choices.',
    imageUrl: '/images/clothing.png',
    imageHint: 'fast fashion waste',
    contentType: 'video',
    points: 10,
    videoUrl: 'https://www.youtube.com/watch?v=BDD_Tl5OY_Y'
  },
  {
    id: 'education-adult-9',
    title: 'Zero-Waste Lifestyle for Beginners',
    description: 'Practical tips and simple swaps to start your journey towards a zero-waste life.',
    imageUrl: '/images/zerowaste.jpeg',
    imageHint: 'zero waste kitchen',
    contentType: 'video',
    points: 25,
    videoUrl: 'https://www.youtube.com/watch?v=VzC6w0DdEtA'
  }
];

const VideoAssignmentCard = ({
  video,
  onComplete,
  isCompleted,
}: {
  video: EducationalContent;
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
        <DialogContent className="w-screen h-screen max-w-4xl rounded-lg flex flex-col">
             <DialogHeader className="flex-shrink-0">
                <DialogTitle>{video.title}</DialogTitle>
                <DialogDescription>{video.description}</DialogDescription>
            </DialogHeader>
            <div className="aspect-video bg-muted rounded-md flex items-center justify-center flex-grow">
                 {video.videoUrl ? (
                    <iframe
                        className="w-full h-full rounded-md"
                        src={video.videoUrl}
                        title={video.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                 ) : (
                     <div className="relative w-full h-full">
                        <Image
                            src={video.imageUrl}
                            alt={video.title}
                            fill
                            className="object-cover rounded-md"
                        />
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                            <Film className="h-24 w-24 text-white/50" />
                        </div>
                     </div>
                 )}
            </div>
             <DialogFooter className="sm:justify-between flex-shrink-0">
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
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Assignment Center</h1>
        <p className="text-muted-foreground">
          Complete video assignments to earn reward points.
        </p>
      </div>
      
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <GraduationCap className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold font-headline">Video Assignments</h2>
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
    </div>
  );
}
