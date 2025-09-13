'use server';

import { generateContextAwareAnswer } from '@/ai/flows/generate-context-aware-answers';
import { summarizeDocumentForConciseAnswers } from '@/ai/flows/summarize-document-for-concise-answers';

export interface ActionState {
  answer?: string;
  error?: string;
  id?: string;
}

const SUMMARIZATION_THRESHOLD = 4000;

export async function getAiAnswer(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const question = formData.get('question') as string;
  const fileContent = formData.get('fileContent') as string;
  const messageId = Date.now().toString();

  if (!question) {
    return { error: 'Question is required.', id: messageId };
  }
  if (!fileContent) {
    return { error: 'A file must be uploaded before asking questions.', id: messageId };
  }

  try {
    let context = fileContent;

    if (fileContent.length > SUMMARIZATION_THRESHOLD) {
      const summaryResult = await summarizeDocumentForConciseAnswers({
        documentContent: fileContent,
        question: question,
      });
      if (!summaryResult || !summaryResult.summary) {
        throw new Error('Summarization failed to produce a result.');
      }
      context = summaryResult.summary;
    }

    const answerResult = await generateContextAwareAnswer({
      fileContent: context,
      userQuestion: question,
    });
    if (!answerResult || !answerResult.answer) {
        throw new Error('Answer generation failed to produce a result.');
    }

    return { answer: answerResult.answer, id: messageId };
  } catch (error) {
    console.error('AI action failed:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { error: `Failed to get an answer from AI. ${errorMessage}`, id: messageId };
  }
}
