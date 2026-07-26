import type { Timestamp } from "firebase/firestore";

export interface ChatMessage {
  id: string;
  text: string;
  createdAt: Timestamp | null;
  uid: string;
  photoURL: string | null;
}
