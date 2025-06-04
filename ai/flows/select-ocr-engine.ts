// src/ai/flows/select-ocr-engine.ts
'use server';

/**
 * @fileOverview Automatically selects the most appropriate OCR engine based on document characteristics.
 *
 * - autoSelectOcrEngine - A function that selects an OCR engine.
 * - AutoSelectOcrEngineInput - The input type for the autoSelectOcrEngine function.
 * - AutoSelectOcrEngineOutput - The return type for the autoSelectOcrEngine function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutoSelectOcrEngineInputSchema = z.object({
  documentDescription: z
    .string()
    .describe('A description of the document, including language, font type, and image quality.'),
});
export type AutoSelectOcrEngineInput = z.infer<typeof AutoSelectOcrEngineInputSchema>;

const AutoSelectOcrEngineOutputSchema = z.object({
  ocrEngine: z
    .enum(['Google Cloud Vision', 'Tesseract', 'Transkribus'])
    .describe('The OCR engine to use.'),
  reason: z.string().describe('The reason for selecting the OCR engine.'),
});
export type AutoSelectOcrEngineOutput = z.infer<typeof AutoSelectOcrEngineOutputSchema>;

export async function autoSelectOcrEngine(input: AutoSelectOcrEngineInput): Promise<AutoSelectOcrEngineOutput> {
  return autoSelectOcrEngineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'autoSelectOcrEnginePrompt',
  input: {schema: AutoSelectOcrEngineInputSchema},
  output: {schema: AutoSelectOcrEngineOutputSchema},
  prompt: `Given the following document description, select the most appropriate OCR engine from the following options: Google Cloud Vision, Tesseract, or Transkribus.

Document Description: {{{documentDescription}}}

Explain the reason for your selection.

Output in JSON format:
{
  "ocrEngine": "The OCR engine to use",
  "reason": "The reason for selecting the OCR engine"
}
`,
});

const autoSelectOcrEngineFlow = ai.defineFlow(
  {
    name: 'autoSelectOcrEngineFlow',
    inputSchema: AutoSelectOcrEngineInputSchema,
    outputSchema: AutoSelectOcrEngineOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
