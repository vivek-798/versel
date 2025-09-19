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
  HeartHandshake,
  MapPin,
  MessageSquareWarning,
  Shield,
  User,
  UserCog,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-landing');
const donationImage1 = PlaceHolderImages.find((img) => img.id === 'donation-2');
const donationImage2 = PlaceHolderImages.find((img) => img.id === 'donation-4');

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
      "Bring your plastics, glass, and paper for our city-wide recycling drive. Let's make recycling a habit!",
  },
  {
    title: 'Tree Planting Day',
    date: 'Saturday, Dec 2, 2023',
    location: 'Greenwood Forest Trail',
    description:
      'Help us plant 500 new saplings to restore our local green cover. A great activity for the whole family.',
  },
];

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
          <Link href="/education" className="hover:text-primary transition-colors">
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
              {heroImage && (
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  width={600}
                  height={400}
                  className="rounded-xl shadow-2xl object-cover"
                  data-ai-hint={heroImage.imageHint}
                />
              )}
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
            <div className="grid md:grid-cols-3 gap-8">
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
                    <HeartHandshake className="h-6 w-6" />
                  </div>
                  <CardTitle>Donate & Discover</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Give pre-loved items a new life. Post things you no longer
                    need on our donation platform and help reduce landfill
                    waste.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section id="donate" className="py-20 md:py-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <h2 className="text-3xl md:text-4xl font-headline font-bold">
                  Give Your Items a Second Life
                </h2>
                <p className="text-lg text-muted-foreground">
                  Don't throw away what someone else might treasure. Our
                  donation platform makes it easy to find a new home for your
                  gently used items, reducing waste and supporting your
                  community.
                </p>
                <Button size="lg" asChild>
                  <Link href="/donations">
                    Start Donating <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {donationImage1 && (
                  <Image
                    src={donationImage1.imageUrl}
                    alt={donationImage1.description}
                    width={300}
                    height={400}
                    className="rounded-xl shadow-lg object-cover"
                    data-ai-hint={donationImage1.imageHint}
                  />
                )}
                {donationImage2 && (
                  <Image
                    src={donationImage2.imageUrl}
                    alt={donationImage2.description}
                    width={300}
                    height={400}
                    className="rounded-xl shadow-lg object-cover mt-8"
                    data-ai-hint={donationImage2.imageHint}
                  />
                )}
              </div>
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
