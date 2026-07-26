import { formatMessageTime } from "@/lib/format-time";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/message";

interface MessageBubbleProps {
  message: ChatMessage;
  isOwnMessage: boolean;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
}

export function MessageBubble({
  message,
  isOwnMessage,
  isFirstInGroup,
  isLastInGroup,
}: MessageBubbleProps) {
  const time = formatMessageTime(message.createdAt);

  return (
    <div className={cn("flex flex-col gap-1", isOwnMessage ? "items-end" : "items-start")}>
      <p
        className={cn(
          "animate-message-in whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-[14px] leading-relaxed",
          isOwnMessage ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
          isOwnMessage && !isFirstInGroup && "rounded-tr-md",
          isOwnMessage && !isLastInGroup && "rounded-br-md",
          !isOwnMessage && !isFirstInGroup && "rounded-tl-md",
          !isOwnMessage && !isLastInGroup && "rounded-bl-md",
        )}
      >
        {message.text}
      </p>
      {isLastInGroup && time && (
        <span className="px-1 text-[11px] text-muted-foreground">{time}</span>
      )}
    </div>
  );
}
