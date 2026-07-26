import type { ChatMessage } from "@/types/message";

const GROUP_WINDOW_MS = 5 * 60 * 1000;

export function groupMessages(messages: ChatMessage[]): ChatMessage[][] {
  const groups: ChatMessage[][] = [];

  for (const message of messages) {
    const currentGroup = groups[groups.length - 1];
    const previousMessage = currentGroup?.[currentGroup.length - 1];

    const sameSender = previousMessage?.uid === message.uid;
    const withinWindow =
      previousMessage?.createdAt && message.createdAt
        ? message.createdAt.toMillis() - previousMessage.createdAt.toMillis() < GROUP_WINDOW_MS
        : true;

    if (currentGroup && sameSender && withinWindow) {
      currentGroup.push(message);
    } else {
      groups.push([message]);
    }
  }

  return groups;
}
