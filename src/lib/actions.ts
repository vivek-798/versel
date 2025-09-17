'use server';

import {
  complaintTriage,
  type ComplaintTriageInput,
  type ComplaintTriageOutput,
} from '@/ai/flows/complaint-triage';
import { z } from 'zod';

const ComplaintFormSchema = z.object({
  complaintDescription: z
    .string()
    .min(20, { message: 'Please provide a more detailed description (at least 20 characters).' }),
  userLocation: z.string().min(1, { message: 'Location is required.' }),
  photo: z.instanceof(File).optional(),
});

export type TriageState = (ComplaintTriageOutput & { error?: undefined }) | { error: string, summary?: undefined, category?: undefined, severity?: undefined, relevantAuthority?: undefined } | null;

async function fileToDataUri(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return `data:${file.type};base64,${buffer.toString('base64')}`;
}

export async function triageComplaintAction(
  prevState: TriageState,
  formData: FormData
): Promise<TriageState> {
  
  const validatedFields = ComplaintFormSchema.safeParse({
    complaintDescription: formData.get('description'),
    userLocation: formData.get('location'),
    photo: formData.get('photo'),
  });

  if (!validatedFields.success) {
    const fieldErrors = validatedFields.error.flatten().fieldErrors;
    return {
      error: fieldErrors.complaintDescription?.[0] || fieldErrors.userLocation?.[0] || 'Invalid input.'
    };
  }

  try {
    const { photo, ...rest } = validatedFields.data;
    const triageInput: ComplaintTriageInput = { ...rest };
    
    if (photo && photo.size > 0) {
      triageInput.photoDataUri = await fileToDataUri(photo);
    }
    
    const result = await complaintTriage(triageInput);
    return result;
  } catch (error) {
    console.error(error);
    return {
      error: 'An unexpected error occurred while triaging the complaint. Please try again later.',
    };
  }
}
