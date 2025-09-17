import Image from 'next/image';
import { PlayCircle } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { EducationalVideo } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const videos: EducationalVideo[] = PlaceHolderImages
  .filter(img => img.id.startsWith('education-'))
  .map(img => ({
    id: img.id,
    title: img.description,
    description: `Learn about ${img.imageHint} and how you can contribute to a greener planet.`,
    imageUrl: img.imageUrl,
    imageHint: img.imageHint,
    type: img.id.includes('child') ? 'child' : 'adult',
  }));

const adultVideos = videos.filter(v => v.type === 'adult');
const childVideos = videos.filter(v => v.type === 'child');

const VideoCard = ({ video }: { video: EducationalVideo }) => (
  <Card className="overflow-hidden group cursor-pointer">
    <div className="relative aspect-video">
      <Image
        src={video.imageUrl}
        alt={video.title}
        fill
        className="object-cover transition-transform duration-300 group-hover:scale-105"
        data-ai-hint={video.imageHint}
      />
      <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <PlayCircle className="h-16 w-16 text-white/80" />
      </div>
    </div>
    <CardHeader>
      <CardTitle className="text-base">{video.title}</CardTitle>
      <CardDescription className="line-clamp-2 text-xs">{video.description}</CardDescription>
    </CardHeader>
  </Card>
);

export default function EducationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Education Center</h1>
        <p className="text-muted-foreground">
          Knowledge is power. Learn how to manage waste effectively.
        </p>
      </div>

      <Tabs defaultValue="adults" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="adults">For Adults & Workers</TabsTrigger>
          <TabsTrigger value="children">For Children</TabsTrigger>
        </TabsList>
        <TabsContent value="adults">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {adultVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="children">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {childVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
