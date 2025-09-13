'use server';

/**
 * @fileOverview A document summarization AI agent. It summarizes a document to provide concise answers, minimizing token usage.
 *
 * - summarizeDocumentForConciseAnswers - A function that summarizes a document for concise answers.
 * - SummarizeDocumentForConciseAnswersInput - The input type for the summarizeDocumentForConciseAnswers function.
 * - SummarizeDocumentForConciseAnswersOutput - The return type for the summarizeDocumentForConciseAnswers function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeDocumentForConciseAnswersInputSchema = z.object({
  documentContent: z
    .string()
    .describe('The content of the document to be summarized.'),
  question: z.string().describe('The user question about the document.'),
});
export type SummarizeDocumentForConciseAnswersInput =
  z.infer<typeof SummarizeDocumentForConciseAnswersInputSchema>;

const SummarizeDocumentForConciseAnswersOutputSchema = z.object({
  summary: z.string().describe('The summary of the document.'),
});
export type SummarizeDocumentForConciseAnswersOutput =
  z.infer<typeof SummarizeDocumentForConciseAnswersOutputSchema>;

export async function summarizeDocumentForConciseAnswers(
  input: SummarizeDocumentForConciseAnswersInput
): Promise<SummarizeDocumentForConciseAnswersOutput> {
  return summarizeDocumentForConciseAnswersFlow(input);
}

const summarizeDocumentPrompt = ai.definePrompt({
  name: 'summarizeDocumentPrompt',
  input: {schema: SummarizeDocumentForConciseAnswersInputSchema},
  output: {schema: SummarizeDocumentForConciseAnswersOutputSchema},
  prompt: `Summarize the following document content, focusing on key information that can help answer the user's question.  The summary should be concise and minimize token usage. Be sure to include any information that could answer the question.

Document Content:
{{documentContent}}

User Question:
{{question}}

Summary:`,
});

const summarizeDocumentForConciseAnswersFlow = ai.defineFlow(
  {
    name: 'summarizeDocumentForConciseAnswersFlow',
    inputSchema: SummarizeDocumentForConciseAnswersInputSchema,
    outputSchema: SummarizeDocumentForConciseAnswersOutputSchema,
  },
  async input => {
    const {output} = await summarizeDocumentPrompt(input);
    return output!;
  }
);
