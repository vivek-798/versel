import { ComplaintForm } from '@/components/ComplaintForm';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { MessageSquarePlus } from 'lucide-react';

export default function NewComplaintPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <MessageSquarePlus className="h-6 w-6 text-primary" />
            <div>
              <CardTitle>Report a New Issue</CardTitle>
              <CardDescription>
                Help us keep your area clean. Describe the issue and our AI will help triage it.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ComplaintForm />
        </CardContent>
      </Card>
    </div>
  );
}
