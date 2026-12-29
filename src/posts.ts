import { collection, deleteDoc, doc, getDoc, getDocs, increment, limit, orderBy, query, serverTimestamp, setDoc, startAfter, updateDoc, where, writeBatch, type DocumentData, type DocumentSnapshot, type QueryDocumentSnapshot } from "firebase/firestore";
import { splitMembers, type Post, type Report } from "../shared/post.ts";
import type { Member } from "./account.ts";
import { db } from "./firebase.ts";

export type PostSort = "createdAt" | "likes";
export type PostFilter = { sort: PostSort; member: string | null };
export type PostPage = { posts: Post[]; cursor: QueryDocumentSnapshot | null };

const byUser = (postId: string, uid: string) => `${postId}_${uid}`;

function parsePost(id: string, data: DocumentData): Post {
  return { id, uid: data.uid, nickname: data.nickname, title: data.title, body: data.body, parties: splitMembers(data.members), likes: data.likes, createdAt: data.createdAt.toDate() };
}

export async function listPosts({ sort, member }: PostFilter, size: number, cursor: DocumentSnapshot | null): Promise<PostPage> {
  const found = await getDocs(query(collection(db, "posts"), ...(member ? [where("members", "array-contains", member)] : []), orderBy(sort, "desc"), ...(cursor ? [startAfter(cursor)] : []), limit(size)));
  return { posts: found.docs.map((d) => parsePost(d.id, d.data())), cursor: found.size === size ? found.docs.at(-1)! : null };
}

export async function listMyPosts(uid: string): Promise<Post[]> {
  const found = await getDocs(query(collection(db, "posts"), where("uid", "==", uid)));
  return found.docs.map((d) => parsePost(d.id, d.data())).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function readPost(id: string): Promise<Post> {
  const found = await getDoc(doc(db, "posts", id));
  if (!found.exists()) throw new Error("지워졌거나 없는 공략입니다.");
  return parsePost(id, found.data());
}

/** 규칙이 1분에 한 편만 받도록, 마지막으로 올린 시각을 글과 한 묶음으로 남긴다. */
export async function createPost(author: Member, text: { title: string; body: string }, parties: string[][]): Promise<string> {
  const post = doc(collection(db, "posts"));
  const batch = writeBatch(db);
  batch.set(post, { ...text, members: parties.flat(), uid: author.uid, nickname: author.nickname, likes: 0, createdAt: serverTimestamp() });
  batch.update(doc(db, "users", author.uid), { lastPostAt: serverTimestamp() });
  await batch.commit();
  return post.id;
}

export const updatePost = (id: string, text: { title: string; body: string }) => updateDoc(doc(db, "posts", id), text);
export const deletePost = (id: string) => deleteDoc(doc(db, "posts", id));

export async function readMyLike(postId: string, uid: string): Promise<boolean> {
  return (await getDoc(doc(db, "likes", byUser(postId, uid)))).exists();
}

export async function changeLike(postId: string, uid: string, isLiked: boolean): Promise<void> {
  const batch = writeBatch(db);
  const like = doc(db, "likes", byUser(postId, uid));
  if (isLiked) batch.set(like, { uid, postId });
  else batch.delete(like);
  batch.update(doc(db, "posts", postId), { likes: increment(isLiked ? 1 : -1) });
  await batch.commit();
}

export const reportPost = (postId: string, uid: string, reason: string) => setDoc(doc(db, "reports", byUser(postId, uid)), { postId, reason, createdAt: serverTimestamp() });
export const deleteReport = (id: string) => deleteDoc(doc(db, "reports", id));

export async function listReports(): Promise<Report[]> {
  const found = await getDocs(query(collection(db, "reports"), orderBy("createdAt", "desc"), limit(50)));
  return found.docs.map((d) => ({ id: d.id, postId: d.data().postId, reason: d.data().reason }));
}

/** 남의 글에 남은 추천은 추천 수와 함께 빼고, 이미 지워진 글의 추천은 기록만 지운다. */
async function removeLike(postId: string, uid: string): Promise<void> {
  if ((await getDoc(doc(db, "posts", postId))).exists()) await changeLike(postId, uid, false);
  else await deleteDoc(doc(db, "likes", byUser(postId, uid)));
}

export async function deleteMyPostsAndLikes(uid: string): Promise<void> {
  const mine = (name: string) => getDocs(query(collection(db, name), where("uid", "==", uid)));
  for (const post of (await mine("posts")).docs) await deleteDoc(post.ref);
  for (const like of (await mine("likes")).docs) await removeLike(like.data().postId, uid);
}
