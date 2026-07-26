import { User } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/message";
import { MessageBubble } from "@/components/chat/message-bubble";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface MessageGroupProps {
  messages: ChatMessage[];
  isOwnMessage: boolean;
}

export function MessageGroup({ messages, isOwnMessage }: MessageGroupProps) {
  const { photoURL } = messages[messages.length - 1];

  return (
    <li
      role="listitem"
      className={cn("flex items-end gap-2", isOwnMessage ? "justify-end" : "justify-start")}
    >
      {!isOwnMessage && (
        <Avatar className="h-7 w-7">
          <AvatarImage src={photoURL ?? undefined} alt="" />
          <AvatarFallback>
            <User className="h-3.5 w-3.5" />
          </AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          "flex max-w-[75%] flex-col gap-1 md:max-w-[60%]",
          isOwnMessage && "items-end",
        )}
      >
        {messages.map((message, index) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwnMessage={isOwnMessage}
            isFirstInGroup={index === 0}
            isLastInGroup={index === messages.length - 1}
          />
        ))}
      </div>
    </li>
  );
}
