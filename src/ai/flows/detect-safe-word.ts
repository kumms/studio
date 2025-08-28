'use server';

/**
 * @fileOverview This file defines a Genkit flow for detecting a safe word spoken by the user.
 *
 * The flow takes audio data as input and uses a language model to determine if the safe word has been spoken.
 * - detectSafeWord - A function that handles the safe word detection process.
 * - DetectSafeWordInput - The input type for the detectSafeWord function.
 * - DetectSafeWordOutput - The return type for the detectSafeWord function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const DetectSafeWordInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      'Audio data as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
  safeWord: z.string().describe('The pre-set safe word to detect.'),
});
export type DetectSafeWordInput = z.infer<typeof DetectSafeWordInputSchema>;

const DetectSafeWordOutputSchema = z.object({
  safeWordDetected: z
    .boolean()
    .describe('Whether the safe word was detected in the audio.'),
});
export type DetectSafeWordOutput = z.infer<typeof DetectSafeWordOutputSchema>;

export async function detectSafeWord(input: DetectSafeWordInput): Promise<DetectSafeWordOutput> {
  return detectSafeWordFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectSafeWordPrompt',
  input: {schema: DetectSafeWordInputSchema},
  output: {schema: DetectSafeWordOutputSchema},
  prompt: `You are a safety application that analyzes audio data to detect a specific safe word.

  Input audio: {{media url=audioDataUri}}
  Safe word to detect: {{{safeWord}}}

  Determine if the safe word is present in the audio. Return true if the safe word is detected, otherwise return false.
  Consider variations in pronunciation and background noise.
  Response should be concise and accurate.
  `,
});

const detectSafeWordFlow = ai.defineFlow(
  {
    name: 'detectSafeWordFlow',
    inputSchema: DetectSafeWordInputSchema,
    outputSchema: DetectSafeWordOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
