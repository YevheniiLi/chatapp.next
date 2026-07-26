"use client";

import { useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

interface AppShellProps {
  user: User;
  title: string;
  children: ReactNode;
}

export function AppShell({ user, title, children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <button
        type="button"
        aria-label="Close menu"
        aria-hidden={!sidebarOpen}
        tabIndex={sidebarOpen ? 0 : -1}
        onClick={() => setSidebarOpen(false)}
        className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-200 md:hidden ${
          sidebarOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <Sidebar user={user} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={title} onOpenSidebar={() => setSidebarOpen(true)} />
        <div className="mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}
