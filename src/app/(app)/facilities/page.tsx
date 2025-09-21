import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Recycle, Search, Factory } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Facility } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const facilities: Facility[] = [
  {
    id: 'F01',
    name: 'GreenValley Biogas Plant',
    type: 'Biogas Plant',
    address: '123 Bio-Energy Rd, Eco City',
    distance: '2.5 miles',
  },
  {
    id: 'F02',
    name: 'Eco-Cycle Recycling Center',
    type: 'Recycling Center',
    address: '456 Recycle Ave, Eco City',
    distance: '3.1 miles',
  },
  {
    id: 'F03',
    name: 'North-End Disposal Site',
    type: 'Disposal Site',
    address: '789 Landfill Ln, Eco City',
    distance: '5.8 miles',
  },
   {
    id: 'F04',
    name: 'City Central Recycling',
    type: 'Recycling Center',
    address: '101 Reuse Blvd, Eco City',
    distance: '1.2 miles',
  },
    {
    id: 'F05',
    name: 'Westside Scrap & Recycle',
    type: 'Recycling Center',
    address: '234 Metal Dr, Eco City',
    distance: '4.5 miles',
  },
];

const mapImage = PlaceHolderImages.find(img => img.id === 'map-placeholder');

const facilityIcons = {
  'Biogas Plant': <Factory className="h-5 w-5 text-green-600" />,
  'Recycling Center': <Recycle className="h-5 w-5 text-blue-600" />,
  'Disposal Site': <MapPin className="h-5 w-5 text-red-600" />,
}

export default function FacilitiesPage() {
  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col space-y-4">
       <div>
        <h1 className="text-3xl font-bold font-headline">Nearby Facility Locator</h1>
        <p className="text-muted-foreground">
          Find biogas plants, recycling centers, and disposal sites near you.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        <Card className="lg:col-span-1 flex flex-col">
          <CardHeader>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search facilities..." className="pl-8" />
            </div>
          </CardHeader>
          <ScrollArea className="flex-1">
            <CardContent className="space-y-1">
              {facilities.map((facility) => (
                <Link
                  key={facility.id}
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(facility.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-lg hover:bg-muted/80"
                >
                  <div className="flex items-start gap-4 p-3">
                    <div className="p-2 bg-muted rounded-full">
                      {facilityIcons[facility.type]}
                    </div>
                    <div>
                      <h3 className="font-semibold">{facility.name}</h3>
                      <p className="text-sm text-muted-foreground">{facility.address}</p>
                      <p className="text-sm font-medium">{facility.distance} away</p>
                    </div>
                  </div>
                </Link>
              ))}
            </CardContent>
          </ScrollArea>
        </Card>
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="relative w-full h-full">
            {mapImage && (
               <Image
                src={`https://maps.googleapis.com/maps/api/staticmap?center=New+York,NY&zoom=11&size=800x600&maptype=roadmap&key=AIzaSyDk1rblakyjTXydr3ybVVS21DH3-yekIHI`}
                alt={mapImage.description}
                fill
                className="object-cover"
                data-ai-hint={mapImage.imageHint}
              />
            )}
             <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
          </div>
        </Card>
      </div>
    </div>
  );
}
