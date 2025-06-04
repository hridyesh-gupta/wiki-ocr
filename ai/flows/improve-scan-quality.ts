// This is an experimental implementation that uses Gemini 2.0 Flash image generation to improve image quality before OCR.
'use server';
/**
 * @fileOverview This file defines a Genkit flow for improving the quality of scanned document pages before OCR.
 *
 * - improveScanQuality - A function that enhances the quality of a scanned document page.
 * - ImproveScanQualityInput - The input type for the improveScanQuality function.
 * - ImproveScanQualityOutput - The return type for the improveScanQuality function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImproveScanQualityInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a scanned document page, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ImproveScanQualityInput = z.infer<typeof ImproveScanQualityInputSchema>;

const ImproveScanQualityOutputSchema = z.object({
  improvedPhotoDataUri: z
    .string()
    .describe("The improved photo of the scanned document page as a data URI."),
});
export type ImproveScanQualityOutput = z.infer<typeof ImproveScanQualityOutputSchema>;

export async function improveScanQuality(input: ImproveScanQualityInput): Promise<ImproveScanQualityOutput> {
  return improveScanQualityFlow(input);
}

const improveScanQualityFlow = ai.defineFlow(
  {
    name: 'improveScanQualityFlow',
    inputSchema: ImproveScanQualityInputSchema,
    outputSchema: ImproveScanQualityOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      // IMPORTANT: ONLY the googleai/gemini-2.0-flash-exp model is able to generate images. You MUST use exactly this model to generate images.
      model: 'googleai/gemini-2.0-flash-exp',
      prompt: [
        {media: {url: input.photoDataUri}},
        {
          text:
            'improve the image quality, remove noise, deskew, adjust contrast. Return only the improved image, without any text description.'
        },
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'], // MUST provide both TEXT and IMAGE, IMAGE only won't work
      },
    });

    return {improvedPhotoDataUri: media.url!};
  }
);
