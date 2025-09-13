"use client";

import { useActionState, useEffect, useState } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";
import { getAiAnswer, type ActionState } from "@/lib/actions";
import type { Message } from "@/lib/types";
import { FilePanel } from "./file-panel";
import { ChatPanel } from "./chat-panel";

const initialState: ActionState = { id: 'initial' };

export default function ChatPage() {
  const [fileContent, setFileContent] = useLocalStorage<string | null>('fileContent', null);
  const [fileName, setFileName] = useLocalStorage<string | null>('fileName', null);
  const [messages, setMessages] = useLocalStorage<Message[]>('chatHistory', []);
  const [state, formAction, isPending] = useActionState(getAiAnswer, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.id === 'initial') return;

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
  }, [state, setMessages, toast]);

  const handleFileChange = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setFileContent(e.target?.result as string);
      setFileName(file.name);
      setMessages([]);
      toast({
        title: "File Uploaded",
        description: `${file.name} is ready.`,
      });
    };
    reader.readAsText(file);
  };

  const handleRemoveFile = () => {
    setFileContent(null);
    setFileName(null);
    setMessages([]);
    toast({ title: "File Removed" });
  };
  
  const handleSendMessage = (question: string) => {
    if (!question.trim() || !fileContent) return;
    
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: question }]);
    
    const formData = new FormData();
    formData.append('question', question);
    formData.append('fileContent', fileContent);

    formAction(formData);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full max-h-screen p-6">
      <div className="lg:col-span-1 flex flex-col h-full min-h-0">
        <FilePanel
          fileName={fileName}
          fileContent={fileContent}
          onFileChange={handleFileChange}
          onRemoveFile={handleRemoveFile}
        />
      </div>
      <div className="lg:col-span-2 flex flex-col h-full min-h-0">
        <ChatPanel
          messages={messages}
          isPending={isPending}
          onSendMessage={handleSendMessage}
          disabled={!fileContent}
        />
      </div>
    </div>
  );
}
