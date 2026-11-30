import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { addDoc, collection, getDocs, limit, onSnapshot, orderBy, query, serverTimestamp, startAfter, type QueryDocumentSnapshot } from "firebase/firestore";
import { auth, firestore } from "./firebase";
import type { Post, Quote } from "./punto";

export { auth };
export const login = () => signInWithPopup(auth, new GoogleAuthProvider());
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
