'use server';

/**
 * @fileOverview This file defines a Genkit flow for triaging user complaints related to waste management.
 *
 * It analyzes the complaint description to categorize the issue, assign a severity level,
 * and identify the relevant local authority.
 *
 * - complaintTriage - The main function to triage complaints.
 * - ComplaintTriageInput - The input type for the complaintTriage function.
 * - ComplaintTriageOutput - The output type for the complaintTriage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ComplaintTriageInputSchema = z.object({
  complaintDescription: z
    .string()
    .describe('Detailed description of the complaint provided by the user.'),
  userLocation: z
    .string()
    .optional()
    .describe('The user location, if available'),
  photoDataUri: z
    .string()
    .optional()
    .describe(
      "A photo of the issue, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ComplaintTriageInput = z.infer<typeof ComplaintTriageInputSchema>;

const ComplaintTriageOutputSchema = z.object({
  category: z
    .string()
    .describe(
      'The category of the complaint, e.g., illegal dumping, missed collection.'
    ),
  severity: z
    .string()
    .describe(
      'The severity level of the complaint (low, medium, high, critical).'
    ),
  relevantAuthority: z
    .string()
    .describe(
      'The local authority or department responsible for handling the complaint.'
    ),
  summary: z
    .string()
    .describe('A short summary of the complaint and its key details.'),
});

export type ComplaintTriageOutput = z.infer<typeof ComplaintTriageOutputSchema>;

export async function complaintTriage(
  input: ComplaintTriageInput
): Promise<ComplaintTriageOutput> {
  return complaintTriageFlow(input);
}

const complaintTriagePrompt = ai.definePrompt({
  name: 'complaintTriagePrompt',
  input: {schema: ComplaintTriageInputSchema},
  output: {schema: ComplaintTriageOutputSchema},
  prompt: `You are an AI assistant specialized in triaging waste management complaints.
  Analyze the user-submitted complaint description and photo to categorize the issue, assign a severity level (low, medium, high, critical) based on impact and urgency, and identify the relevant local authority to handle the issue. Provide a short summary of the complaint.

Complaint Description: {{{complaintDescription}}}
User Location: {{{userLocation}}}
{{#if photoDataUri}}
Photo: {{media url=photoDataUri}}
{{/if}}

Respond in a JSON format.
`,
});

const complaintTriageFlow = ai.defineFlow(
  {
    name: 'complaintTriageFlow',
    inputSchema: ComplaintTriageInputSchema,
    outputSchema: ComplaintTriageOutputSchema,
  },
  async input => {
    const {output} = await complaintTriagePrompt(input);
    return output!;
  }
);
