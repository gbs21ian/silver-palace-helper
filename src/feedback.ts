import { collection, deleteDoc, doc, getDocs, limit, orderBy, query, serverTimestamp, writeBatch } from "firebase/firestore";
import type { Feedback } from "../shared/feedback.ts";
import { db } from "./firebase.ts";

/** 규칙이 1분에 하나만 받도록, 마지막으로 올린 시각을 한 묶음으로 남긴다. */
export async function sendFeedback(uid: string, kind: string, body: string): Promise<void> {
  const batch = writeBatch(db);
  batch.set(doc(collection(db, "feedback")), { kind, body, createdAt: serverTimestamp() });
  batch.update(doc(db, "users", uid), { lastPostAt: serverTimestamp() });
  await batch.commit();
}

export async function listFeedback(): Promise<Feedback[]> {
  const found = await getDocs(query(collection(db, "feedback"), orderBy("createdAt", "desc"), limit(50)));
  return found.docs.map((d) => ({ id: d.id, kind: d.data().kind, body: d.data().body, createdAt: d.data().createdAt.toDate() }));
}

export const deleteFeedback = (id: string) => deleteDoc(doc(db, "feedback", id));
