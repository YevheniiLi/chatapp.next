"use client";

import { useEffect, useState } from "react";
import { LogOut, MessageCircle } from "lucide-react";
import type { User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeSelector } from "@/components/theme/theme-selector";
import { cn } from "@/lib/utils";

interface SidebarProps {
  user: User;
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ user, open, onClose }: SidebarProps) {
  const initials = (user.displayName ?? user.email ?? "U").charAt(0).toUpperCase();

  // The drawer is only ever off-canvas below the md breakpoint; on desktop it's
  // always visible regardless of `open`, so it must never be marked inert there.
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  return (
    <aside
      inert={!isDesktop && !open}
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-sidebar transition-transform duration-200 ease-out",
        "md:static md:z-auto md:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full",
      )}
      aria-label="Conversations"
    >
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-border/60 px-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <MessageCircle className="h-4 w-4" />
        </div>
        <span className="text-sm font-semibold tracking-tight">Superchat</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3">
        <button
          type="button"
          onClick={onClose}
          aria-current="true"
          className="flex w-full items-center gap-2.5 rounded-md bg-muted px-3 py-2.5 text-left text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/15 text-[13px] font-semibold leading-none text-primary">
            #
          </span>
          General
        </button>
      </nav>

      <div className="border-t border-border/60 p-2">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left outline-none transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            <Avatar>
              <AvatarImage src={user.photoURL ?? undefined} alt="" />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium leading-tight">
                {user.displayName ?? "Signed in"}
              </p>
              <p className="truncate text-xs leading-tight text-muted-foreground">{user.email}</p>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="top">
            <DropdownMenuLabel>Theme</DropdownMenuLabel>
            <ThemeSelector />
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => auth.signOut()}>
              <LogOut className="h-3.5 w-3.5 text-muted-foreground" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
