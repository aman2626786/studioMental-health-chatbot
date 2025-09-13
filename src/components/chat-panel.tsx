"use client";

import { useState, useRef, useEffect } from "react";
import type { Message } from "@/lib/types";
import { Card, CardContent } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { ChatMessage } from "./chat-message";
import { LoaderCircle, Send, Bot } from "lucide-react";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";

interface ChatPanelProps {
  messages: Message[];
  isPending: boolean;
  onSendMessage: (formData: FormData) => void;
  disabled?: boolean;
}

export function ChatPanel({ messages, isPending, onSendMessage, disabled }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setTimeout(() => {
      if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
      }
    }, 100);
  }, [messages, isPending]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const formData = new FormData(e.currentTarget);
    onSendMessage(formData);
    setInput('');
  };

  return (
    <Card className="flex flex-col h-full">
      <CardContent className="flex-grow flex flex-col gap-4 overflow-hidden pt-6">
        <ScrollArea className="flex-grow pr-4 -mr-4" ref={scrollAreaRef}>
          <div className="space-y-6">
            {messages.map((m) => (
              <ChatMessage key={m.id} message={m} />
            ))}
            {isPending && (
              <div className="flex items-start gap-4">
                <Avatar className="h-8 w-8 border"><AvatarFallback><Bot className="h-5 w-5 text-primary" /></AvatarFallback></Avatar>
                <div className="bg-card rounded-lg px-4 py-3 flex items-center gap-2">
                  <LoaderCircle className="h-5 w-5 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">Thinking...</span>
                </div>
              </div>
            )}
            {messages.length === 0 && !isPending && (
              <div className="text-center text-muted-foreground flex flex-col justify-center items-center h-full">
                <div className="text-lg">
                  {disabled ? 'Please wait...' : 'Ask a question to get started.'}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="flex items-start gap-4 pt-4 border-t"
        >
          <Textarea
            name="question"
            placeholder={disabled ? "Please wait..." : "Ask a question..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={disabled || isPending}
            className="flex-grow resize-none"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                formRef.current?.requestSubmit();
              }
            }}
          />
          <Button type="submit" size="icon" disabled={disabled || isPending || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
