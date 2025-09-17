import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";

const mapImage = PlaceHolderImages.find(img => img.id === 'map-placeholder');

export default function EmployeeRoutePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>My Collection Route</CardTitle>
        <CardDescription>
          This is a placeholder page for the employee's route map. It will show the assigned area and highlight locations of reported complaints.
        </CardDescription>
      </CardHeader>
      <CardContent>
         <div className="relative w-full h-96 overflow-hidden rounded-lg border">
            {mapImage && (
               <Image
                src={mapImage.imageUrl}
                alt={mapImage.description}
                fill
                className="object-cover"
                data-ai-hint={mapImage.imageHint}
              />
            )}
          </div>
      </CardContent>
    </Card>
  )
}
