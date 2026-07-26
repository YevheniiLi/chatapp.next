"use client";

import { collection, limit, orderBy, query } from "firebase/firestore";
import { useCollection } from "react-firebase-hooks/firestore";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowDown, MessageCircle } from "lucide-react";
import { firestore } from "@/lib/firebase";
import type { ChatMessage } from "@/types/message";
import { groupMessages } from "@/lib/group-messages";
import { getDayKey, formatDateSeparator } from "@/lib/format-time";
import { cn, prefersReducedMotion } from "@/lib/utils";
import { MessageGroup } from "@/components/chat/message-group";
import { DateSeparator } from "@/components/chat/date-separator";
import { Button } from "@/components/ui/button";

interface MessageListProps {
  currentUid: string;
}

interface DayBucket {
  key: string;
  label: string;
  groups: ChatMessage[][];
}

const NEAR_BOTTOM_THRESHOLD = 120;

export function MessageList({ currentUid }: MessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevMessageCount = useRef(0);
  const isNearBottomRef = useRef(true);

  const [retryKey, setRetryKey] = useState(0);
  const [hasNewMessages, setHasNewMessages] = useState(false);

  const messagesQuery = useMemo(() => {
    return query(collection(firestore, "messages"), orderBy("createdAt"), limit(5000));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- retryKey intentionally forces a fresh query reference
  }, [retryKey]);
  const [snapshot, loading, error] = useCollection(messagesQuery);

  const messages = useMemo<ChatMessage[] | undefined>(
    () =>
      snapshot?.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<ChatMessage, "id">),
      })),
    [snapshot],
  );

  const dayBuckets = useMemo<DayBucket[]>(() => {
    if (!messages) return [];
    const buckets: DayBucket[] = [];
    let currentKey = "";
    let currentDayMessages: ChatMessage[] = [];

    const flush = () => {
      if (currentDayMessages.length) {
        buckets.push({
          key: currentKey,
          label: formatDateSeparator(currentDayMessages[0].createdAt),
          groups: groupMessages(currentDayMessages),
        });
      }
    };

    for (const message of messages) {
      const dayKey = getDayKey(message.createdAt);
      if (dayKey !== currentKey) {
        flush();
        currentKey = dayKey;
        currentDayMessages = [message];
      } else {
        currentDayMessages.push(message);
      }
    }
    flush();

    return buckets;
  }, [messages]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < NEAR_BOTTOM_THRESHOLD;
    isNearBottomRef.current = nearBottom;
    if (nearBottom) setHasNewMessages(false);
  };

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    setHasNewMessages(false);
  };

  useEffect(() => {
    if (!messages) return;
    const isNewMessage = messages.length > prevMessageCount.current;
    const lastMessage = messages[messages.length - 1];
    const isOwnMessage = lastMessage?.uid === currentUid;

    if (isNewMessage) {
      if (isNearBottomRef.current || isOwnMessage) {
        bottomRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
        setHasNewMessages(false);
      } else {
        setHasNewMessages(true);
      }
    }
    prevMessageCount.current = messages.length;
  }, [messages, currentUid]);

  if (error) {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-muted-foreground">Couldn&apos;t load messages.</p>
          <Button variant="outline" size="sm" onClick={() => setRetryKey((key) => key + 1)}>
            Try again
          </Button>
        </div>
      </main>
    );
  }

  if (loading || !messages) {
    return (
      <main className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
        <ul className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((i) => (
            <li
              key={i}
              className={cn("flex items-end gap-2", i % 2 ? "justify-end" : "justify-start")}
            >
              {i % 2 === 0 && (
                <div className="h-7 w-7 shrink-0 animate-pulse rounded-full bg-muted" />
              )}
              <div
                className={cn(
                  "h-9 animate-pulse rounded-2xl bg-muted",
                  i % 2 ? "w-32 rounded-br-md" : "w-44 rounded-bl-md",
                )}
              />
            </li>
          ))}
        </ul>
      </main>
    );
  }

  if (messages.length === 0) {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center p-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <MessageCircle className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm font-medium">No messages yet</p>
          <p className="text-sm text-muted-foreground">
            Send the first message to start the conversation.
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <main
        ref={containerRef}
        onScroll={handleScroll}
        aria-label="Messages"
        aria-live="polite"
        aria-atomic="false"
        className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6"
      >
        <ul role="list" className="flex flex-col gap-3">
          {dayBuckets.map((bucket) => (
            <li key={bucket.key} role="listitem" className="flex flex-col gap-3">
              <DateSeparator label={bucket.label} />
              <ul role="list" className="flex flex-col gap-3">
                {bucket.groups.map((group) => (
                  <MessageGroup
                    key={group[0].id}
                    messages={group}
                    isOwnMessage={group[0].uid === currentUid}
                  />
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <div ref={bottomRef} />
      </main>

      {hasNewMessages && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
          <Button
            size="sm"
            onClick={scrollToBottom}
            className="pointer-events-auto rounded-full shadow-lg"
          >
            <ArrowDown className="h-3.5 w-3.5" />
            New messages
          </Button>
        </div>
      )}
    </div>
  );
}
