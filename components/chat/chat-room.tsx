import type { User } from "firebase/auth";
import { MessageList } from "@/components/chat/message-list";
import { MessageInput } from "@/components/chat/message-input";

interface ChatRoomProps {
  currentUser: User;
}

export function ChatRoom({ currentUser }: ChatRoomProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <MessageList currentUid={currentUser.uid} />
      <MessageInput currentUser={currentUser} />
    </div>
  );
}
