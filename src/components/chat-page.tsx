"use client";

import { useActionState, useEffect, startTransition } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";
import { getMentalHealthChatbotAnswer, type ActionState } from "@/lib/actions";
import type { Message } from "@/lib/types";
import { ChatPanel } from "./chat-panel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Sparkles } from "lucide-react";

const initialState: ActionState = { id: 'initial' };

export default function ChatPage() {
  const [messages, setMessages] = useLocalStorage<Message[]>('chatHistory', []);
  const [state, formAction, isPending] = useActionState(getMentalHealthChatbotAnswer, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.id === 'initial') return;

    const newAssistantMessage: Message = state.answer
      ? { id: state.id!, role: 'assistant', content: state.answer }
      : { id: state.id!, role: 'assistant', content: state.error!, isError: true };
    
    const existingMessage = messages.find(m => m.id === state.id);
    if (!existingMessage) {
      setMessages(prev => [...prev, newAssistantMessage]);
    }

    if (state.error) {
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: state.error,
      });
    }
  }, [state, setMessages, toast, messages]);

  const handleSendMessage = (formData: FormData) => {
    const question = formData.get('question') as string;
    if (!question.trim()) return;
    
    const newUserMessage: Message = { id: Date.now().toString(), role: 'user', content: question };
    const currentMessages = [...messages, newUserMessage];
    setMessages(currentMessages);
    
    const actionFormData = new FormData();
    actionFormData.append('messages', JSON.stringify(currentMessages));
    
    startTransition(() => {
        formAction(actionFormData);
    });
  };

  return (
    <div className="flex flex-col h-full min-h-0">
       <Card className="flex-shrink-0">
         <CardHeader>
           <CardTitle className="flex items-center gap-2 font-headline">
             <Sparkles className="text-primary w-6 h-6" />
             <span>Mental Health Support Chat</span>
           </CardTitle>
           <CardDescription>An empathetic AI assistant to support you.</CardDescription>
         </CardHeader>
       </Card>
      <div className="flex-grow mt-6">
        <ChatPanel
          messages={messages}
          isPending={isPending}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  );
}
