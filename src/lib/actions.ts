'use server';

import {
  complaintTriage,
  type ComplaintTriageOutput,
} from '@/ai/flows/complaint-triage';
import { z } from 'zod';

const ComplaintFormSchema = z.object({
  complaintDescription: z
    .string()
    .min(20, { message: 'Please provide a more detailed description (at least 20 characters).' }),
  userLocation: z.string().min(1, { message: 'Location is required.' }),
  photoDataUri: z.string().optional(),
});

export type TriageState = (ComplaintTriageOutput & { error?: undefined }) | { error: string, summary?: undefined, category?: undefined, severity?: undefined, relevantAuthority?: undefined } | null;

export async function triageComplaintAction(
  prevState: TriageState,
  formData: FormData
): Promise<TriageState> {
  
  const validatedFields = ComplaintFormSchema.safeParse({
    complaintDescription: formData.get('description'),
    userLocation: formData.get('location'),
    photoDataUri: formData.get('photoDataUri'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.complaintDescription?.[0] || validatedFields.error.flatten().fieldErrors.userLocation?.[0] || 'Invalid input.'
    };
  }

  try {
    const result = await complaintTriage(validatedFields.data);
    return result;
  } catch (error) {
    console.error(error);
    return {
      error: 'An unexpected error occurred while triaging the complaint. Please try again later.',
    };
  }
}
