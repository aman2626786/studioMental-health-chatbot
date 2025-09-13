"use client";

import { useActionState, useEffect } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";
import { getMentalHealthChatbotAnswer, type ActionState } from "@/lib/actions";
import type { Message } from "@/lib/types";
import { ChatPanel } from "./chat-panel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Sparkles, Trash2 } from "lucide-react";

const initialState: ActionState = { id: 'initial' };

export default function ChatPage() {
  const [messages, setMessages] = useLocalStorage<Message[]>('chatHistory', []);
  const [state, formAction, isPending] = useActionState(getMentalHealthChatbotAnswer, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.id === 'initial' || state.id === null) return;

    // Prevent processing the same state update multiple times
    const existingMessage = messages.find(m => m.id === state.id);
    if (existingMessage) return;

    const newAssistantMessage: Message = state.answer
      ? { id: state.id!, role: 'assistant', content: state.answer }
      : { id: state.id!, role: 'assistant', content: state.error!, isError: true };

    setMessages(prev => [...prev, newAssistantMessage]);

    if (state.error) {
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: state.error,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const handleSendMessage = (formData: FormData) => {
    const question = formData.get('question') as string;
    if (!question.trim()) return;

    const newUserMessage: Message = { id: crypto.randomUUID(), role: 'user', content: question };
    const currentMessages = [...messages, newUserMessage];
    setMessages(currentMessages);

    const actionFormData = new FormData();
    actionFormData.append('messages', JSON.stringify(currentMessages.map(({id, ...rest}) => rest))); // Strip id from messages sent to AI

    formAction(actionFormData);
  };
  
  const handleClearChat = () => {
    setMessages([]);
  }

  return (
    <div className="flex flex-col h-full min-h-0">
       <Card className="flex-shrink-0">
         <CardHeader>
           <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Sparkles className="text-primary w-6 h-6" />
                <span>Mental Health Support Chat</span>
              </CardTitle>
              <CardDescription>An empathetic AI assistant to support you.</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleClearChat} disabled={messages.length === 0}>
              <Trash2 className="h-4 w-4 mr-2" />
              New Chat
            </Button>
           </div>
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
