
'use server';

import { detectSafeWord, type DetectSafeWordInput } from '@/ai/flows/detect-safe-word';

export interface ActionState {
  error?: string;
  safeWordDetected?: boolean;
  message?: string;
}

export async function handleSafeWordDetection(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const safeWord = formData.get('safeWord') as string;
  const audioDataUri = formData.get('audioDataUri') as string;

  if (!safeWord || !audioDataUri) {
    return { error: 'Missing safe word or audio data.' };
  }
  
  // Basic validation for data URI format
  if (!audioDataUri.startsWith('data:audio/') || !audioDataUri.includes(';base64,')) {
    return { error: 'Invalid audio data format. Recording might be empty or corrupted.' };
  }

  try {
    const input: DetectSafeWordInput = { safeWord, audioDataUri };
    const result = await detectSafeWord(input);

    if (result.safeWordDetected) {
      return { safeWordDetected: true, message: 'Safe word detected!' };
    } else {
      return { safeWordDetected: false, message: 'Safe word not detected. Please speak clearly and try again.' };
    }
  } catch (e) {
    console.error('Error in handleSafeWordDetection:', e);
    return { error: 'Failed to process audio. Please try again later.' };
  }
}
