<div align="center">

# Superchat

**A modern, real-time messaging app built with Next.js, TypeScript, and Firebase.**

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-components-000000)](https://ui.shadcn.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](#license)

</div>

---

## Overview

Superchat is a single-room, real-time chat application designed to look and feel like a
product a small team would actually ship — not a tutorial project. It pairs a Firebase
backend (Authentication + Firestore) with a hand-built, dark-mode-first UI inspired by
Telegram, Discord, Linear, and Vercel.

The goal isn't feature breadth — it's depth: production-grade UX details (message
grouping, smart auto-scroll, date separators, loading/empty/error states), a clean
component architecture, and accessibility that's actually correct rather than
decorative.

## Features

- 🔐 **Google Authentication** via Firebase Auth
- 💬 **Real-time messaging** with Cloud Firestore
- 🌗 **Dark / Light / System theme**, persisted, with zero flash on load
- 📱 **Fully responsive** — off-canvas mobile sidebar, centered desktop layout
- ♿ **Accessible by default** — see [Accessibility](#accessibility)
- 🧩 **Message grouping** — consecutive messages from the same sender are visually
  clustered, breaking on sender change or a 5-minute gap
- 📅 **Date separators** — "Today", "Yesterday", or a full date
- 🧭 **Smart auto-scroll** — only jumps to the bottom if you're already there (or it's
  your own message); otherwise shows a "New messages" indicator
- ⏳ **Loading, empty, and error states** — with a working retry action, not just a spinner
- ⌨️ **Full keyboard accessibility** — including a fixed keyboard-trap bug in the mobile
  drawer
- 🏗️ **Modern component architecture** — clear separation between layout, chat, theme,
  and UI primitives

## Tech Stack

| Technology              | Purpose                                      |
| ------------------------ | --------------------------------------------- |
| **Next.js 15**            | App Router, React Server/Client Components   |
| **React 19**               | UI runtime                                    |
| **TypeScript**            | Static typing across the codebase             |
| **Tailwind CSS 4**        | Utility-first styling, CSS-based theme tokens |
| **shadcn/ui**             | Accessible, unstyled component primitives     |
| **Firebase Authentication** | Google sign-in                             |
| **Cloud Firestore**       | Real-time message storage and sync            |
| **React Firebase Hooks**  | Declarative Firebase state in React           |
| **Lucide Icons**          | Icon set                                      |


## Project Structure

```
superchat-next/
├── app/
│   ├── layout.tsx          # Root layout, theme init script, font/meta setup
│   ├── page.tsx            # Entry point — renders <ChatApp />
│   └── globals.css         # Design tokens (dark default + light overrides), keyframes
├── components/
│   ├── chat/                # Chat feature: messages, input, sign-in, room
│   ├── layout/               # App shell: sidebar, topbar, responsive shell
│   ├── theme/                 # Theme provider, context, and selector UI
│   └── ui/                     # shadcn/ui primitives (button, input, avatar, dropdown-menu)
├── lib/
│   ├── firebase.ts           # Firebase app/auth/firestore initialization
│   ├── format-time.ts         # Timestamp + date-separator formatting
│   ├── group-messages.ts       # Message grouping logic
│   └── utils.ts                 # cn() helper, reduced-motion check
├── types/
│   └── message.ts             # Shared ChatMessage type
└── public/
```

**Why this structure:** `components/` is split by concern, not by page — `chat/` owns
the messaging experience, `layout/` owns the app shell, `theme/` owns theming, and `ui/`
holds generic, reusable primitives with no app-specific logic. `lib/` holds pure
functions and side-effect-free utilities, kept separate from anything that renders UI.

## Getting Started

### Prerequisites

- Node.js 18.18 or later
- A [Firebase](https://firebase.google.com/) project with **Authentication** (Google
  provider) and **Cloud Firestore** enabled

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# then fill in your Firebase project's values (see below)

# 3. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Production build

```bash
npm run build
npm start
```

## Environment Variables

Create a `.env.local` file in the project root with the following variables, available
from your Firebase project settings:

| Variable                                        | Description                          | Example                          |
| ------------------------------------------------ | ------------------------------------- | --------------------------------- |
| `NEXT_PUBLIC_FIREBASE_API_KEY`                    | Firebase Web API key                  | `AIzaSyD-xxxxxxxxxxxxxxxxxxxxxxxx` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`                | Firebase Auth domain                  | `your-app.firebaseapp.com`         |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`                 | Firebase project ID                   | `your-app`                         |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`             | Cloud Storage bucket                  | `your-app.appspot.com`             |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`        | Firebase Cloud Messaging sender ID    | `123456789012`                     |
| `NEXT_PUBLIC_FIREBASE_APP_ID`                     | Firebase app ID                       | `1:123456789012:web:abc123def456`  |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`             | Google Analytics measurement ID       | `G-XXXXXXXXXX`                     |

> These are client-side Firebase config values, not secrets — Firebase's security model
> relies on [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started),
> not on hiding this configuration.

## Accessibility

Accessibility was treated as a correctness requirement, not a checklist item:

- **Keyboard navigation** — every interactive element (sidebar, theme menu, message
  input, retry button) is reachable and operable by keyboard alone
- **Focus management** — the mobile sidebar drawer is marked `inert` when closed, so
  its controls are correctly removed from the tab order instead of remaining
  invisibly focusable
- **Reduced motion** — a global `prefers-reduced-motion` rule disables animations and
  transitions app-wide, and JavaScript-driven scrolling checks the same preference
  before choosing `smooth` vs. `auto`
- **`aria-live` regions** — the message list announces incoming messages to screen
  readers without re-announcing the entire history on load
- **Semantic landmarks** — proper `main`, `nav`, `aside`, and `header` regions, with
  `list`/`listitem` roles explicitly restored where Tailwind's base styles strip
  default list semantics
- **Screen reader support** — accessible names on icon-only buttons, decorative images
  marked with empty `alt`, and an accessible dropdown menu (focus trap, roving
  `tabindex`, `Escape` to close) via Radix primitives

## Performance

- **Optimized rendering** — messages are grouped and memoized (`useMemo`) so day/sender
  grouping isn't recomputed on every render
- **Grouped messages** — reduces DOM node count and re-render surface area compared to
  rendering every message as an independent list item
- **Lazy where it matters** — the mobile sidebar drawer and dropdown menu content are
  only mounted when opened (Radix portals)
- **Minimal dependencies** — no state-management library, no animation library, no
  date-formatting library; native `Intl`, CSS transitions, and React state cover every
  need
- **Small bundle footprint** — theming is implemented with a few dozen lines of context
  + a blocking inline script, rather than a third-party theming package

## Design Principles

- **Minimal** — no gradients, glassmorphism, or decorative visual noise; every element
  earns its place
- **Production-oriented** — real loading/empty/error states, not just a happy path
- **Accessible** — accessibility is a default, not an afterthought bolted on later
- **Responsive** — designed mobile-first, refined for desktop (constrained content width,
  no edge-to-edge stretching on large screens)
- **Maintainable** — small, single-purpose components and pure utility functions over
  clever abstractions
- **Startup-quality** — the bar is "would a small, design-conscious team ship this?"

## Future Improvements

- Multiple chat rooms / channels
- Message reactions
- File and image uploads
- Threaded replies
- Message editing and deletion
- Push notifications
- Message search
- Presence indicators (online/typing status)

## Deployment

The easiest way to deploy Superchat is [Vercel](https://vercel.com/), the platform built
by the creators of Next.js:

1. Push this repository to GitHub
2. Import the project at [vercel.com/new](https://vercel.com/new)
3. Add the environment variables from the [table above](#environment-variables) in the
   Vercel project settings
4. Deploy — Vercel automatically detects Next.js and configures the build

```bash
# Or deploy from the CLI
npm i -g vercel
vercel
```

## License

Distributed under the **MIT License**. See `LICENSE` for details.

## Author

**Yevhenii Lymarenko**

- GitHub: [@YevheniiLi](https://github.com/YevheniiLi)
- LinkedIn: https://www.linkedin.com/in/lymarenko/

### Google sign-in on Netlify

- Enable **Google** under **Firebase Console → Authentication → Sign-in method**.
- Under **Authentication → Settings → Authorized domains**, add the exact host of your deployed app (for the public demo: `chatappnext.netlify.app`). Add any preview host separately before testing OAuth there.
- Set the existing `NEXT_PUBLIC_FIREBASE_*` environment variables in Netlify to the **same Firebase Web App** and redeploy after changing them. For the standard Firebase popup setup, use the `authDomain` from that Web App's configuration. Do not put an OAuth client secret in frontend variables.
- Smoke test in a regular browser: **Continue with Google → choose a test account → return to the General room → reload and confirm Sign out is still visible**. Send a test message and verify it arrives in another signed-in test browser, then sign out and confirm the demo room returns. The guest demo does not send messages to the shared room.
