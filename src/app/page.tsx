

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ArrowRight,
  Calendar,
  CalendarClock,
  GraduationCap,
  HeartHandshake,
  MapPin,
  MessageSquareWarning,
  PlayCircle,
  Shield,
  User,
  UserCog,
  X,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { EducationalVideo } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose, DialogFooter } from '@/components/ui/dialog';


const campaigns = [
  {
    title: 'Community Park Clean-Up',
    date: 'Saturday, Nov 18, 2023',
    location: 'Central Park',
    description:
      'Join us to clean up and beautify our beloved Central Park. Gloves and bags will be provided.',
  },
  {
    title: 'Recycling Drive',
    date: 'Sunday, Nov 26, 2023',
    location: 'City Mall Parking Lot',
    description:
      "Bring your plastics, glass, and paper for our city-wide recycling drive. Let's make recycling a habit.",
  },
  {
    title: 'Tree Planting Day',
    date: 'Saturday, Dec 2, 2023',
    location: 'Greenwood Forest Trail',
    description:
      'Help us plant 500 new saplings to restore our local green cover. A great activity for the whole family.',
  },
];

const childVideos: EducationalVideo[] = [
  {
    id: 'education-child-1',
    title: 'A cartoon earth smiling.',
    description: 'Learn about recycling and how you can contribute to a greener planet.',
    imageUrl: "/images/earthsimple.png",
    imageHint: 'cartoon earth',
    type: 'child',
    points: 0,
    videoUrl: 'https://www.youtube.com/embed/OasbYWF4_S8', // Example URL
  },
  {
    id: 'education-child-2',
    title: 'Children planting a small tree.',
    description: 'Learn about planting trees and how you can contribute to a greener planet.',
    imageUrl: '/images/Childrenplanting.jpg',
    imageHint: 'children planting',
    type: 'child',
    points: 0,
    videoUrl: 'https://www.youtube.com/watch?v=SJfpnGEMrKM', // Example URL
  },
  {
    id: 'education-child-3',
    title: 'An animated video about separating waste into different colored bins.',
    description: 'Learn about separating waste and how you can contribute to a greener planet.',
    imageUrl: '/images/seperation.jpg',
    imageHint: 'recycling animation',
    type: 'child',
    points: 0,
    videoUrl: 'https://www.youtube.com/embed/6jQ7y_qQYUA', // Example URL
  }
];

const landingImage = PlaceHolderImages.find(img => img.id === 'hero-landing');

const VideoCard = ({ video }: { video: EducationalVideo }) => (
  <Dialog>
    <DialogTrigger asChild>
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
        </CardHeader>
      </Card>
    </DialogTrigger>
    <DialogContent className="max-w-4xl h-auto flex flex-col">
       <DialogHeader>
        <DialogTitle>{video.title}</DialogTitle>
      </DialogHeader>
      <div className="aspect-video w-full">
        <iframe
            className="w-full h-full rounded-md"
            src={video.videoUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
        ></iframe>
      </div>
      <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              <X className="mr-2 h-4 w-4" /> Close
            </Button>
          </DialogClose>
        </DialogFooter>
    </DialogContent>
  </Dialog>
);

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Logo className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold tracking-tight text-foreground">
            EcoNexus
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link
            href="#features"
            className="hover:text-primary transition-colors"
          >
            Features
          </Link>
          <Link href="#learn" className="hover:text-primary transition-colors">
            Learn
          </Link>
          <Link href="/facilities" className="hover:text-primary transition-colors">
            Facilities
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <Button variant="ghost" asChild>
            <Link href="/login/user">Login</Link>
          </Button>
          <Button asChild>
            <Link href="/register/user">
              Get Started <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-6xl font-headline font-bold tracking-tighter text-foreground">
                Smarter Waste Management for a Cleaner Tomorrow
              </h1>
              <p className="text-lg text-muted-foreground">
                EcoNexus connects communities for efficient waste collection,
                complaint resolution, and promoting a sustainable lifestyle.
                Join us in making our world greener.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Button size="lg" asChild className="h-auto py-4">
                  <Link href="/login/user" className='flex flex-col items-start'>
                    <div className='flex items-center gap-2'>
                        <User className="h-5 w-5" />
                        <span className='font-bold text-lg'>User</span>
                    </div>
                    <span className='font-normal text-sm'>Login or Register</span>
                  </Link>
                </Button>
                 <Button size="lg" asChild variant="outline" className="h-auto py-4">
                  <Link href="/login/employee" className='flex flex-col items-start'>
                     <div className='flex items-center gap-2'>
                        <UserCog className="h-5 w-5" />
                        <span className='font-bold text-lg'>Employee</span>
                    </div>
                    <span className='font-normal text-sm'>Login to your portal</span>
                  </Link>
                </Button>
                 <Button size="lg" asChild variant="secondary" className="h-auto py-4">
                  <Link href="/login/admin" className='flex flex-col items-start'>
                     <div className='flex items-center gap-2'>
                        <Shield className="h-5 w-5" />
                        <span className='font-bold text-lg'>Admin</span>
                    </div>
                    <span className='font-normal text-sm'>Access dashboard</span>
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative">
              <Image
  src="/images/landing-page.png"
  alt="Illustration of a clean city with people recycling and managing waste"
  width={600}
  height={400}
  className="rounded-xl shadow-2xl object-cover"
/>
            </div>
          </div>
        </section>

        <section id="features" className="bg-card py-20 md:py-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-12">
              <h2 className="text-3xl md:text-4xl font-headline font-bold">
                A Nexus of Eco-Friendly Solutions
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to manage waste responsibly and contribute
                to a healthier planet, all in one place.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="flex flex-row items-center gap-4">
                  <div className="p-3 rounded-full bg-primary/10 text-primary">
                    <MessageSquareWarning className="h-6 w-6" />
                  </div>
                  <CardTitle>Report & Reward</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Instantly report illegal dumping or missed collections. Our
                    AI triages your complaint, and you earn reward points for
                    helping keep your city clean.
                  </p>
                </CardContent>
              </Card>
              <Card className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="flex flex-row items-center gap-4">
                  <div className="p-3 rounded-full bg-primary/10 text-primary">
                    <CalendarClock className="h-6 w-6" />
                  </div>
                  <CardTitle>Schedule Pickups</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Hosting an event? Schedule a special waste pickup at your
                    convenience. A clean home is just a few clicks away.
                  </p>
                </CardContent>
              </Card>
              <Card className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="flex flex-row items-center gap-4">
                  <div className="p-3 rounded-full bg-primary/10 text-primary">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  <CardTitle>Learn & Earn</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Watch short educational videos about waste management and complete assignments to earn reward points.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section id="learn" className="py-20 md:py-28">
           <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-12">
              <h2 className="text-3xl md:text-4xl font-headline font-bold">
                Fun Learning for Kids
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Engaging videos to teach the next generation about recycling and protecting our planet.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {childVideos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          </div>
        </section>

        <section id="campaigns" className="bg-card py-20 md:py-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-12">
              <h2 className="text-3xl md:text-4xl font-headline font-bold">
                Upcoming Green Campaigns
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Get involved in local initiatives to create a cleaner, greener
                neighborhood.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {campaigns.map((campaign) => (
                <Card key={campaign.title}>
                  <CardHeader>
                    <CardTitle>{campaign.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>{campaign.date}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{campaign.location}</span>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {campaign.description}
                    </p>
                    <Button variant="secondary" className="w-full">
                      I'm Interested
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-card border-t">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Logo className="h-6 w-6 text-primary" />
            <span className="text-md font-semibold">EcoNexus</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} EcoNexus. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
