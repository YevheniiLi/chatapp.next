import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { addDoc, collection, getDocs, limit, onSnapshot, orderBy, query, serverTimestamp, startAfter, type QueryDocumentSnapshot } from "firebase/firestore";
import { auth, firestore } from "./firebase";
import type { Post, Quote } from "./punto";

export { auth };
export const login = () => signInWithPopup(auth, new GoogleAuthProvider());
export function describeSignInError(cause: unknown): string {
  const code = typeof cause === "object" && cause && "code" in cause ? cause.code : undefined;
  switch (code) {
    case "auth/popup-blocked": return "Your browser blocked the Google popup. Open Punto in Safari or Chrome, allow popups for this site, and try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request": return "Google sign-in was not completed. Try again when you’re ready.";
    case "auth/unauthorized-domain": return "Google sign-in isn’t enabled for this site address. You can still use the demo room.";
    case "auth/operation-not-allowed": return "Google sign-in isn’t enabled for this Firebase project. You can still use the demo room.";
    case "auth/network-request-failed": return "Couldn’t reach Google sign-in. Check your connection and try again.";
    default: return "Google sign-in couldn’t be completed. Try again, or use the demo room below.";
  }
}
export const logout = () => signOut(auth);
const messages = collection(firestore, "messages");
const recent = query(messages, orderBy("createdAt", "desc"), limit(50));
function unpack(doc: QueryDocumentSnapshot): Post {
  const data = doc.data({ serverTimestamps: "estimate" });
  return { id: doc.id, uid: data.uid, name: data.name || "Member", text: data.text, time: data.createdAt?.toMillis() ?? Date.now(), reply: data.reply };
}
export function watch(update: (posts: Post[], cursor?: QueryDocumentSnapshot) => void, fail: () => void) {
  return onSnapshot(recent, snapshot => update(snapshot.docs.map(unpack), snapshot.docs.at(-1)), fail);
}
export async function older(cursor: QueryDocumentSnapshot) {
  const page = await getDocs(query(recent, startAfter(cursor)));
  return { posts: page.docs.map(unpack), cursor: page.docs.at(-1) };
}
export async function send(text: string, reply?: Quote) {
  const user = auth.currentUser;
  if (!user) throw Error("Sign in again.");
  await addDoc(messages, { text, uid: user.uid, photoURL: user.photoURL, name: user.displayName || "Member", createdAt: serverTimestamp(), ...(reply && { reply }) });
}
