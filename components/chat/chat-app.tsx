"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Reply, Send, X } from "lucide-react";
import type { User } from "firebase/auth";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import { readLocal, saveLocal, samples, type Post, type Quote } from "@/lib/punto";

type Live = typeof import("@/lib/live-chat");
const initials = (name: string) => name.split(" ").map(word => word[0]).slice(0, 2).join("");
const date = (time: number) => new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const clock = (time: number) => new Date(time).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export function ChatApp() {
  const [live, setLive] = useState<Live>();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    // Load the SDK and restore any session before the click. Awaiting a dynamic
    // import inside the click can lose the browser's permission to open a popup.
    void import("@/lib/live-chat").then(api => {
      if (disposed) return;
      setLive(api);
      unsubscribe = api.auth.onAuthStateChanged(next => {
        if (disposed) return;
        setUser(next);
        setReady(true);
      });
    }).catch(() => {
      if (!disposed) setError("Google sign-in could not initialize. Reload to try again, or use the demo room below.");
    });
    return () => { disposed = true; unsubscribe?.(); };
  }, []);
  async function account() {
    if (!live || !ready || busy) return;
    setBusy(true);
    setError("");
    try {
      if (user) {
        await live.logout();
        setUser(null);
      } else {
        const credential = await live.login();
        setUser(credential.user);
      }
    } catch (cause) {
      setError(user ? "Couldn’t sign out. Try again." : live.describeSignInError(cause));
    } finally { setBusy(false); }
  }
  return <main><header className="mast"><span className="brand">punto<b>.</b></span>
    <button className="account" disabled={!ready || busy} onClick={account}>{!ready ? "Preparing Google sign-in…" : busy ? (user ? "Signing out…" : "Connecting…") : user ? "Sign out" : "Continue with Google"}</button></header>
    {error && <div role="alert" className="notice">{error}</div>}
    <Room key={user?.uid ?? "demo"} user={user} live={user ? live : undefined} />
  </main>;
}

function Room({ user, live }: { user: User | null; live?: Live }) {
  const uid = user?.uid ?? "demo";
  const draftKey = "punto.draft." + uid;
  const [posts, setPosts] = useState<Post[]>(live ? [] : samples);
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState<Quote>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [more, setMore] = useState(false);
  const [paging, setPaging] = useState(false);
  const [showDown, setShowDown] = useState(false);
  const cursor = useRef<QueryDocumentSnapshot>(undefined);
  const scroll = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const follow = useRef(true);
  const paged = useRef(false);
  function merge(batch: Post[]) {
    setPosts(prev => Array.from(new Map([...prev, ...batch].map(p => [p.id, p])).values()).sort((a,b) => a.time-b.time || a.id.localeCompare(b.id)));
  }
  useEffect(() => {
    // Restore browser-only state after the server-rendered demo hydrates.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(readLocal(draftKey, ""));
    if (!live) {
      setPosts([...samples, ...readLocal<Post[]>("punto.demo", [])]);
      setReady(true);
      return;
    }
    return live.watch((batch, last) => {
      merge(batch);
      if (!paged.current) { cursor.current = last; setMore(batch.length === 50); }
      setReady(true);
    }, () => setError("Couldn’t load the room. Refresh to reconnect."));
  }, [draftKey, live]);
  useEffect(() => {
    if (follow.current && scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [posts]);
  async function history() {
    if (!live || !cursor.current || paging) return;
    setPaging(true);
    try {
      const page = await live.older(cursor.current);
      paged.current = true;
      cursor.current = page.cursor;
      setMore(page.posts.length === 50);
      follow.current = false;
      merge(page.posts);
    } catch { setError("Couldn’t load older messages. Try again."); }
    finally { setPaging(false); }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    setBusy(true); setError("");
    try {
      follow.current = true;
      if (live) await live.send(text, reply);
      else {
        const post = { id: crypto.randomUUID(), name: "You", uid, text, time: Date.now(), reply };
        const local = [...readLocal<Post[]>("punto.demo", []), post];
        saveLocal("punto.demo", local);
        setPosts([...samples, ...local]);
      }
      setDraft(""); saveLocal(draftKey, ""); setReply(undefined);
    } catch { setError("Message couldn’t be sent. Your draft is ready to retry."); }
    finally { setBusy(false); input.current?.focus(); }
  }
  return <section className="room" aria-label="Team chat"><header className="roomHead">
      <h1>{live ? "General" : "Design studio"}</h1>
      <p>{live ? "Shared team room" : "Demo room · Only you see your messages"}</p>
    </header>
    <div className="stream" ref={scroll} onScroll={e => { const el=e.currentTarget; follow.current=el.scrollHeight-el.scrollTop-el.clientHeight<80; setShowDown(!follow.current); }}>
      {more && <button disabled={paging} onClick={history}>Load earlier messages</button>}
      {!posts.length && <p>{ready ? "Start the conversation." : "Connecting to the room…"}</p>}
      {posts.map((post,i) => {
        const mine = post.uid === uid;
        const day = !i || date(posts[i-1].time) !== date(post.time);
        const group = day || posts[i-1].uid !== post.uid;
        return <div key={post.id}>{day && <div className="date">{date(post.time)}</div>}
          <article className={'post '+(mine ? 'mine ' : '')+(group ? 'first' : '')}>
          {group && <span className="avatar" aria-hidden="true">{mine ? "Y" : initials(post.name)}</span>}
          <div className="entry">{group && <div className="by">{mine ? "You" : post.name} <time>{clock(post.time)}</time></div>}
          <button className="bubble" title="Reply to message" aria-label={'Reply to '+post.name+': '+post.text} onClick={() => { setReply({ name: post.name, text: post.text }); input.current?.focus(); }}>
          {post.reply && <span className="quote"><strong>{post.reply.name}</strong>{post.reply.text}</span>}{post.text}</button></div></article></div>;
      })}
    </div>
    {showDown && <button className="down" aria-label="Latest messages" onClick={() => scroll.current?.scrollTo({ top:scroll.current.scrollHeight })}><ArrowDown size={16}/></button>}
    <footer>{error && <p role="alert">{error}</p>}{reply && <div className="reply"><Reply size={16}/><span><b>{reply.name}</b> · {reply.text}</span><button aria-label="Cancel reply" onClick={()=>setReply(undefined)}><X size={15}/></button></div>}
    <form onSubmit={submit}>
      <input
        ref={input}
        aria-label="Message"
        placeholder="Write a message…"
        maxLength={4000}
        value={draft}
        readOnly={busy}
        onChange={event => {
          setDraft(event.target.value);
          saveLocal(draftKey, event.target.value);
        }}
      />
      <button type="submit" className="send" aria-label="Send message" disabled={busy || !draft.trim()}>
        <Send size={17} />
      </button>
    </form></footer></section>;
}
