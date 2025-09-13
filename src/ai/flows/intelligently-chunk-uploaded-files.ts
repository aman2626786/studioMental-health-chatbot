'use server';
/**
 * @fileOverview A flow to intelligently chunk uploaded file content for efficient AI processing.
 *
 * - intelligentlyChunkUploadedFiles - A function that handles the chunking process.
 * - IntelligentlyChunkUploadedFilesInput - The input type for the intelligentlyChunkUploadedFiles function.
 * - IntelligentlyChunkUploadedFilesOutput - The return type for the intelligentlyChunkUploadedFiles function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IntelligentlyChunkUploadedFilesInputSchema = z.object({
  fileContent: z
    .string()
    .describe('The content of the uploaded file.'),
});
export type IntelligentlyChunkUploadedFilesInput = z.infer<typeof IntelligentlyChunkUploadedFilesInputSchema>;

const IntelligentlyChunkUploadedFilesOutputSchema = z.array(z.string()).describe('An array of file content chunks.');
export type IntelligentlyChunkUploadedFilesOutput = z.infer<typeof IntelligentlyChunkUploadedFilesOutputSchema>;

export async function intelligentlyChunkUploadedFiles(input: IntelligentlyChunkUploadedFilesInput): Promise<IntelligentlyChunkUploadedFilesOutput> {
  return intelligentlyChunkUploadedFilesFlow(input);
}

const chunkingPrompt = ai.definePrompt({
  name: 'chunkingPrompt',
  input: {schema: IntelligentlyChunkUploadedFilesInputSchema},
  output: {schema: IntelligentlyChunkUploadedFilesOutputSchema},
  prompt: `You are an expert in preparing documents for ingestion by AI models.
Your task is to divide the following document into optimal chunks for processing, considering both content coherence and token limits.

Document: {{{fileContent}}}

Return a JSON array where each element is a chunk of the document.  Each chunk should be a complete sentence or paragraph where possible. Do not split sentences or paragraphs unnecessarily.
Minimize the number of chunks while ensuring each chunk is reasonably sized for AI processing.

Ensure that the output is a valid JSON array of strings.
`,
});

const intelligentlyChunkUploadedFilesFlow = ai.defineFlow(
  {
    name: 'intelligentlyChunkUploadedFilesFlow',
    inputSchema: IntelligentlyChunkUploadedFilesInputSchema,
    outputSchema: IntelligentlyChunkUploadedFilesOutputSchema,
  },
  async input => {
    const {output} = await chunkingPrompt(input);
    return output!;
  }
);
