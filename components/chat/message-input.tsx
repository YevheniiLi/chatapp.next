"use client";

import { useState, type FormEvent } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import type { User } from "firebase/auth";
import { Send } from "lucide-react";
import { firestore } from "@/lib/firebase";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface MessageInputProps {
  currentUser: User;
}

export function MessageInput({ currentUser }: MessageInputProps) {
  const [formValue, setFormValue] = useState("");

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    const text = formValue.trim();
    if (!text) return;

    const { uid, photoURL } = currentUser;
    await addDoc(collection(firestore, "messages"), {
      text,
      createdAt: serverTimestamp(),
      uid,
      photoURL,
    });
    setFormValue("");
  };

  return (
    <form
      onSubmit={sendMessage}
      className="flex shrink-0 items-center gap-2.5 border-t border-border/60 bg-background p-3 md:px-6"
    >
      <label htmlFor="message-input" className="sr-only">
        Message
      </label>
      <Input
        id="message-input"
        value={formValue}
        onChange={(e) => setFormValue(e.target.value)}
        placeholder="Type a message..."
        autoComplete="off"
      />
      <Button
        type="submit"
        size="icon"
        className="shrink-0 rounded-full"
        disabled={!formValue.trim()}
        aria-label="Send message"
      >
        <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}
