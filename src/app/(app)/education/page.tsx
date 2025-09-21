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
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

const videos: EducationalContent[] = PlaceHolderImages
  .filter(img => img.id.startsWith('education-adult-'))
  .map(img => ({
    id: img.id,
    title: img.description,
    description: `Learn about ${img.imageHint} and how you can contribute to a greener planet.`,
    imageUrl: img.imageUrl,
    imageHint: img.imageHint,
    contentType: 'video',
    points: 10,
  }));

const articles: EducationalContent[] = PlaceHolderImages
    .filter(img => img.id.startsWith('article-'))
    .map(img => ({
        id: img.id,
        title: img.description,
        description: `Read this article to learn more about ${img.imageHint}.`,
        imageUrl: img.imageUrl,
        imageHint: img.imageHint,
        contentType: 'article',
        points: 0,
        content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo. Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt."
    }));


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
        <DialogContent className="w-screen h-screen max-w-none rounded-none flex flex-col">
             <DialogHeader className="flex-shrink-0">
                <DialogTitle>{video.title}</DialogTitle>
                <DialogDescription>{video.description}</DialogDescription>
            </DialogHeader>
            <div className="aspect-video bg-muted rounded-md flex items-center justify-center flex-grow">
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

const ArticleCard = ({ article }: { article: EducationalContent }) => (
     <Dialog>
        <DialogTrigger asChild>
            <Card className="overflow-hidden flex flex-col cursor-pointer group">
                <div className="relative aspect-video">
                <Image
                    src={article.imageUrl}
                    alt={article.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={article.imageHint}
                />
                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <BookOpen className="h-12 w-12 text-white/80" />
                </div>
                </div>
                <CardHeader>
                    <CardTitle className="text-base">{article.title}</CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">{article.description}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                    <span className="text-xs text-muted-foreground">Click to read</span>
                </CardContent>
            </Card>
        </DialogTrigger>
        <DialogContent className="w-screen h-screen max-w-none rounded-none flex flex-col">
            <DialogHeader className="flex-shrink-0">
                <DialogTitle>{article.title}</DialogTitle>
                <DialogDescription>{article.description}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 overflow-y-auto pr-4 flex-grow">
                <div className="relative aspect-video w-full">
                     <Image
                        src={article.imageUrl}
                        alt={article.title}
                        fill
                        className="object-cover rounded-md"
                    />
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                    {article.content}
                </p>
            </div>
             <DialogFooter className="flex-shrink-0">
                <DialogClose asChild>
                    <Button type="button" variant="secondary">
                        <X className="mr-2 h-4 w-4" /> Close
                    </Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
     </Dialog>
)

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
          Complete video assignments to earn reward points and read articles to learn more.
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
      
      <Separator />

      <div className="space-y-6">
         <div className="flex items-center gap-3">
          <Library className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold font-headline">Articles for You</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </div>
    </div>
  );
}
