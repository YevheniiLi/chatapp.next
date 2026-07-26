"use client";

import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
import { AppShell } from "@/components/layout/app-shell";
import { ChatRoom } from "@/components/chat/chat-room";
import { SignInScreen } from "@/components/chat/sign-in-screen";

export function ChatApp() {
  const [user, loading] = useAuthState(auth);

  if (loading) return null;

  if (!user) return <SignInScreen />;

  return (
    <AppShell user={user} title="General">
      <ChatRoom currentUser={user} />
    </AppShell>
  );
}
