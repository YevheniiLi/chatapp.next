"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { MessageCircle } from "lucide-react";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";

export function SignInScreen() {
  const signInWithGoogle = () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider).catch((error) => {
      console.error("Firebase Error:", error.message);
    });
  };

  return (
    <div className="flex h-dvh w-full flex-col items-center justify-center gap-8 bg-background px-6 text-center text-foreground">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
        <MessageCircle className="h-6 w-6" />
      </div>
      <div className="space-y-2">
        <h1 className="text-xl font-semibold tracking-tight">Welcome to Superchat</h1>
        <p className="text-sm text-muted-foreground">Sign in to join the conversation.</p>
      </div>
      <Button onClick={signInWithGoogle}>Continue with Google</Button>
    </div>
  );
}
