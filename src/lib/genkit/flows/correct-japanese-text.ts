'use server';

/**
 * @fileOverview A Japanese text correction AI agent.
 *
 * - correctJapaneseText - A function that handles the text correction process.
 * - CorrectJapaneseTextInput - The input type for the correctJapaneseText function.
 * - CorrectJapaneseTextOutput - The return type for the correctJapaneseText function.
 */

import {ai} from '@/lib/genkit/genkit';
import {z} from 'genkit';

const CorrectJapaneseTextInputSchema = z.object({
  text: z.string().describe('The Japanese text to correct.'),
});
export type CorrectJapaneseTextInput = z.infer<typeof CorrectJapaneseTextInputSchema>;

const CorrectJapaneseTextOutputSchema = z.object({
  correctedText: z.string().describe('The corrected Japanese text.'),
});
export type CorrectJapaneseTextOutput = z.infer<typeof CorrectJapaneseTextOutputSchema>;

export async function correctJapaneseText(input: CorrectJapaneseTextInput): Promise<CorrectJapaneseTextOutput> {
  return correctJapaneseTextFlow(input);
}

const correctJapaneseTextPrompt = ai.definePrompt({
  name: 'correctJapaneseTextPrompt',
  input: {schema: CorrectJapaneseTextInputSchema},
  output: {schema: CorrectJapaneseTextOutputSchema},
  prompt: `You are an expert Japanese language teacher. Please correct the following Japanese text for any grammatical errors and improve the clarity of the expression.\n\nText: {{{text}}}`,
});

const correctJapaneseTextFlow = ai.defineFlow(
  {
    name: 'correctJapaneseTextFlow',
    inputSchema: CorrectJapaneseTextInputSchema,
    outputSchema: CorrectJapaneseTextOutputSchema,
  },
  async input => {
    const {output} = await correctJapaneseTextPrompt(input);
    return output!;
  }
);
