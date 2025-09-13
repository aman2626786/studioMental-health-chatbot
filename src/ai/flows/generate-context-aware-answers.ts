'use server';

/**
 * @fileOverview Generates context-aware answers based on the content of the uploaded file.
 *
 * - generateContextAwareAnswer - A function that generates answers based on the content of the uploaded file.
 * - GenerateContextAwareAnswerInput - The input type for the generateContextAwareAnswer function.
 * - GenerateContextAwareAnswerOutput - The return type for the generateContextAwareAnswer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateContextAwareAnswerInputSchema = z.object({
  fileContent: z.string().describe('The content of the uploaded file.'),
  userQuestion: z.string().describe('The user question related to the file content.'),
});
export type GenerateContextAwareAnswerInput = z.infer<typeof GenerateContextAwareAnswerInputSchema>;

const GenerateContextAwareAnswerOutputSchema = z.object({
  answer: z.string().describe('The answer to the user question based on the file content.'),
});
export type GenerateContextAwareAnswerOutput = z.infer<typeof GenerateContextAwareAnswerOutputSchema>;

export async function generateContextAwareAnswer(input: GenerateContextAwareAnswerInput): Promise<GenerateContextAwareAnswerOutput> {
  return generateContextAwareAnswerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateContextAwareAnswerPrompt',
  input: {schema: GenerateContextAwareAnswerInputSchema},
  output: {schema: GenerateContextAwareAnswerOutputSchema},
  prompt: `You are a helpful AI assistant. Use the content of the following file to answer the user's question. If the answer is not in the file say so.

File content:
{{{fileContent}}}

User question:
{{{userQuestion}}}`,
});

const generateContextAwareAnswerFlow = ai.defineFlow(
  {
    name: 'generateContextAwareAnswerFlow',
    inputSchema: GenerateContextAwareAnswerInputSchema,
    outputSchema: GenerateContextAwareAnswerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
