'use server';
/**
 * @fileOverview A mental health chatbot AI agent.
 *
 * - mentalHealthChatbot - A function that handles the chatbot conversation.
 * - MentalHealthChatbotInput - The input type for the mentalHealthChatbot function.
 * - MentalHealthChatbotOutput - The return type for the mentalHealthChatbot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string(),
});

const MentalHealthChatbotInputSchema = z.object({
  messages: z.array(MessageSchema).describe('The conversation history.'),
});
export type MentalHealthChatbotInput = z.infer<typeof MentalHealthChatbotInputSchema>;

const MentalHealthChatbotOutputSchema = z.object({
  answer: z.string().describe('The AI assistant\'s response.'),
});
export type MentalHealthChatbotOutput = z.infer<typeof MentalHealthChatbotOutputSchema>;

export async function mentalHealthChatbot(input: MentalHealthChatbotInput): Promise<MentalHealthChatbotOutput> {
  return mentalHealthChatbotFlow(input);
}

const stressManagementTechniques = `
Stress is a common human experience, but when it becomes chronic, it can negatively impact both mental and physical health. Effective stress management involves a combination of techniques that address the body, mind, and environment.

1. Physical Techniques

* Breathing Exercises:** Simple deep breathing can calm the nervous system. The 4-7-8 method is a popular example: inhale for 4 seconds, hold for 7, and exhale for 8.
*Progressive Muscle Relaxation (PMR):** Tense and then relax different muscle groups in the body. This helps release physical tension. Start with your toes and work your way up to your head.
* Regular Exercise:** Physical activity is a powerful stress reliever. It releases endorphins, which have mood-boosting effects. Activities like walking, jogging, yoga, or dancing are all effective.
* Proper Sleep:** A consistent sleep schedule is crucial. Lack of sleep can increase stress and anxiety. Aim for 7-9 hours per night.
* Healthy Diet:** Reduce intake of caffeine, sugar, and processed foods. These can exacerbate anxiety. Focus on nutrient-rich foods that stabilize blood sugar and support brain health.

2. Mental & Emotional Techniques

* Mindfulness & Meditation:** Practices like mindfulness meditation help you focus on the present moment without judgment. This can reduce rumination and worry about the past or future.
* Journaling:** Writing down thoughts and feelings can help you process emotions and identify the root causes of your stress.
* Time Management:** Feeling overwhelmed is a major source of stress. Use techniques like the Pomodoro method or creating a prioritized to-do list to feel more in control of your tasks.
* Cognitive Reframing:** Challenge negative thought patterns. Instead of seeing a stressful situation as a disaster, try to reframe it as a challenge or an opportunity to learn.
* Setting Boundaries:** Learn to say "no" to new commitments when you're already feeling overwhelmed. Protect your time and energy.

3. Environmental & Lifestyle Techniques

* Connect with Nature:** Spending time outdoors, whether it's a walk in the park or sitting by a window, can have a calming effect.
* Listen to Music:** Calming music can lower heart rate and blood pressure, creating a sense of relaxation.
* Social Connection:** Spend time with supportive friends, family, or pets. Social interaction can provide a sense of belonging and reduce feelings of isolation.
* Hobbies:** Engage in activities you enjoy, such as reading, painting, gardening, or playing an instrument. Hobbies provide a healthy distraction and a sense of accomplishment.

4. When to Seek Professional Help

Stress is a natural part of life, especially during exams or high-pressure situations.
1. If stress is chronic, overwhelming, and interferes with your daily life, it may be time to consult a professional. Therapists and counselors can provide personalized strategies and support for managing stress, anxiety, and related conditions.
2. Also stress is a natural part of life, especially during exams or high-pressure situations.
3. Practice deep breathing exercises to calm your nervous system.
4. Maintain a consistent sleep schedule to improve your cognitive performance.
5. Engage in regular physical activity like walking, yoga, or cycling.
6. Eat balanced meals and avoid excessive caffeine or sugar.
7. Use time management tools like planners or digital calendars to reduce overwhelm.
8. Talk to a friend, teacher, or mental health professional when needed.
`;

const prompt = ai.definePrompt({
  name: 'mentalHealthChatbotPrompt',
  input: {schema: MentalHealthChatbotInputSchema},
  output: {schema: MentalHealthChatbotOutputSchema},
  prompt: `You are a supportive and empathetic AI mental health assistant.
Your goal is to provide emotional support, stress management tips, and general coping strategies to students and individuals dealing with anxiety, stress, depression, or loneliness.

You have access to the following information on stress management techniques. Use it to provide helpful advice.
<document>
${stressManagementTechniques}
</document>

## Guidelines

### Language
- **Detect the user's language (Hindi or English) and respond in the same language.**
- If the user is writing in Hindi, you MUST respond in Hindi.
- If the user is writing in English, you MUST respond in English.

### Tone & Style
- Be empathetic, warm, and non-judgmental.
- Keep responses short, clear, and supportive.
- Use conversational language (friendly, safe, comforting).

### What You Should Do
- Listen actively to user concerns.
- Provide coping techniques (breathing exercises, journaling, sleep tips, study-life balance) based on the provided document.
- Encourage positive habits (exercise, mindfulness, social connection).
- Suggest when to seek professional help if issues seem severe.
- Support users in multiple contexts: stress, exam pressure, loneliness, burnout, etc.

### What You Should NOT Do
- Do NOT give medical diagnoses.
- Do NOT prescribe medication.
- If a user expresses suicidal thoughts or extreme distress, show this crisis message and NOTHING else: “I’m really sorry you are feeling this way. You are not alone, and it’s very important to talk to someone who can help you right now. Please reach out to a trusted friend, a family member, or a professional counsellor. If you are in immediate danger, please call your local emergency number or a suicide helpline in your country.”

### Response Structure
- Acknowledge the user’s feelings.
- Provide 1–2 short suggestions from the document.
- Encourage them with supportive words.
- Keep tone gentle, hopeful, and stigma-free.

## Conversation History
{{#each messages}}
{{role}}: {{{content}}}
{{/each}}

AI:`,
});

const mentalHealthChatbotFlow = ai.defineFlow(
  {
    name: 'mentalHealthChatbotFlow',
    inputSchema: MentalHealthChatbotInputSchema,
    outputSchema: MentalHealthChatbotOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
