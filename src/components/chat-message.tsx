import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { Message } from "@/lib/types";
import { Bot, User, AlertTriangle } from "lucide-react";

export function ChatMessage({ message }: { message: Message }) {
  const isAssistant = message.role === 'assistant';

  return (
    <div className={cn("flex items-start gap-4", isAssistant ? "" : "justify-end")}>
      {isAssistant && (
        <Avatar className="h-8 w-8 border bg-background">
          <AvatarFallback className="bg-transparent">
            <Bot className="h-5 w-5 text-primary" />
          </AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          "max-w-xl rounded-lg px-4 py-3 text-sm shadow-sm",
          isAssistant
            ? "bg-card text-card-foreground"
            : "bg-primary text-primary-foreground",
          message.isError && "bg-destructive text-destructive-foreground"
        )}
      >
        {message.isError && <AlertTriangle className="inline-block mr-2 h-4 w-4" />}
        <p className="whitespace-pre-wrap">{message.content}</p>
      </div>
      {!isAssistant && (
        <Avatar className="h-8 w-8 border bg-background">
          <AvatarFallback className="bg-transparent">
            <User className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
