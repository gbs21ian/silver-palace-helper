import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { Timestamp, collection, deleteDoc, doc, getDoc, getDocs, increment, query, serverTimestamp, setDoc, setLogLevel, updateDoc, where, writeBatch, type Firestore } from "firebase/firestore";

let env: RulesTestEnvironment;
const MEMBERS = ["rex", "tinsley", "cynthia", "morgane"];
const RECORD = { nickname: "탐정일기", roster: {}, party: [null, null, null, null] };
const POST = { uid: "a", nickname: "탐정일기", title: "제목", body: "본문", members: MEMBERS, likes: 0 };

const open = (uid: string) => env.authenticatedContext(uid).firestore() as unknown as Firestore;
const openGuest = () => env.unauthenticatedContext().firestore() as unknown as Firestore;

function createPost(db: Firestore, uid: string, change: object = {}) {
  const batch = writeBatch(db);
  batch.set(doc(db, `posts/new_${uid}`), { ...POST, uid, createdAt: serverTimestamp(), ...change });
  batch.update(doc(db, "users", uid), { lastPostAt: serverTimestamp() });
  return batch.commit();
}

function changeLike(db: Firestore, uid: string, isOn: boolean, step = isOn ? 1 : -1) {
  const batch = writeBatch(db);
  const like = doc(db, `likes/p_${uid}`);
  if (isOn) batch.set(like, { uid, postId: "p" }); else batch.delete(like);
  batch.update(doc(db, "posts/p"), { likes: increment(step) });
  return batch.commit();
}

before(async () => {
  setLogLevel("silent");
  env = await initializeTestEnvironment({ projectId: "demo-rules", firestore: { rules: readFileSync("firestore.rules", "utf8"), host: "127.0.0.1", port: 8080 } });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore() as unknown as Firestore;
    for (const uid of ["a", "b", "boss"]) await setDoc(doc(db, "users", uid), RECORD);
    await setDoc(doc(db, "admins/boss"), {});
    await setDoc(doc(db, "posts/p"), { ...POST, createdAt: Timestamp.now() });
  });
});
after(() => env.cleanup());

test("육성 기록은 본인만 읽고 쓴다", async () => {
  await assertSucceeds(getDoc(doc(open("a"), "users/a")));
  await assertFails(getDoc(doc(open("b"), "users/a")));
  await assertFails(getDocs(collection(open("b"), "users")));
  await assertSucceeds(updateDoc(doc(open("a"), "users/a"), { "roster.rex": { level: 3 } }));
  await assertFails(updateDoc(doc(open("b"), "users/a"), { roster: {} }));
  await assertFails(updateDoc(doc(open("a"), "users/a"), { nickname: "운영자" }));
  await assertFails(updateDoc(doc(open("a"), "users/a"), { lastPostAt: Timestamp.fromMillis(0) }));
});

test("파티는 한 개(예전 기록)나 다섯 개의 칸 수만 받는다", async () => {
  const save = (size: number) => updateDoc(doc(open("a"), "users/a"), { party: Array(size).fill(null) });
  await assertSucceeds(save(20));
  await assertSucceeds(save(4));
  await assertFails(save(24));
  await assertFails(save(8));
});

test("가입할 때 닉네임 길이와 칸을 확인한다", async () => {
  await assertSucceeds(setDoc(doc(open("c"), "users/c"), RECORD));
  await assertFails(setDoc(doc(open("d"), "users/d"), { ...RECORD, nickname: "가" }));
  await assertFails(setDoc(doc(open("d"), "users/d"), { ...RECORD, email: "x" }));
});

test("공략은 누구나 읽고 회원만 자기 이름으로 올린다", async () => {
  await assertSucceeds(getDocs(collection(openGuest(), "posts")));
  await assertSucceeds(createPost(open("a"), "a"));
  await assertFails(createPost(open("b"), "b", { nickname: "사칭" }));
  await assertFails(createPost(open("b"), "b", { uid: "a" }));
  await assertFails(createPost(open("b"), "b", { likes: 5 }));
  await assertFails(createPost(open("b"), "b", { members: ["rex", "rex", "cynthia", "morgane"] }));
  await assertFails(createPost(open("b"), "b", { members: ["rex", "없음", "cynthia", "morgane"] }));
  await assertFails(createPost(open("b"), "b", { body: "가".repeat(2001) }));
  await assertFails(setDoc(doc(openGuest(), "posts/x"), POST));
});

test("공략에는 파티를 다섯 개까지 넣고, 파티마다 서로 다른 4명이어야 한다", async () => {
  const repeat = (count: number) => Array(count).fill(MEMBERS).flat();
  await assertFails(createPost(open("a"), "a", { members: [] }));
  await assertFails(createPost(open("a"), "a", { members: [...MEMBERS, "alf"] }));
  await assertFails(createPost(open("a"), "a", { members: repeat(6) }));
  await assertFails(createPost(open("a"), "a", { members: [...repeat(4), "alf", "alf", "cynthia", "morgane"] }));
  await assertFails(createPost(open("a"), "a", { members: [...MEMBERS, "alf", "없음", "cynthia", "morgane"] }));
  await assertSucceeds(createPost(open("a"), "a", { members: repeat(5) }));
  await assertSucceeds(createPost(open("b"), "b", { members: repeat(2) }));
});

test("1분 안에 두 편을 올릴 수 없다", async () => {
  await createPost(open("a"), "a");
  const db = open("a");
  const batch = writeBatch(db);
  batch.set(doc(db, "posts/second"), { ...POST, createdAt: serverTimestamp() });
  batch.update(doc(db, "users/a"), { lastPostAt: serverTimestamp() });
  await assertFails(batch.commit());
  await assertFails(setDoc(doc(db, "posts/third"), { ...POST, createdAt: serverTimestamp() }));
});

test("수정은 글쓴이만, 삭제는 글쓴이와 운영자만 한다", async () => {
  await assertSucceeds(updateDoc(doc(open("a"), "posts/p"), { title: "새 제목", body: "새 본문" }));
  await assertFails(updateDoc(doc(open("a"), "posts/p"), { likes: 100 }));
  await assertFails(updateDoc(doc(open("b"), "posts/p"), { title: "남의 글" }));
  await assertFails(updateDoc(doc(open("boss"), "posts/p"), { title: "남의 글" }));
  await assertFails(deleteDoc(doc(open("b"), "posts/p")));
  await assertSucceeds(deleteDoc(doc(open("boss"), "posts/p")));
});

test("추천은 한 사람이 한 번만 하고 취소할 수 있다", async () => {
  await assertSucceeds(getDoc(doc(open("b"), "likes/p_b")));
  await assertFails(changeLike(open("b"), "b", true, 2));
  await assertFails(updateDoc(doc(open("b"), "posts/p"), { likes: increment(1) }));
  await assertFails(setDoc(doc(open("b"), "likes/p_b"), { uid: "b", postId: "p" }));
  await assertSucceeds(changeLike(open("b"), "b", true));
  await assertFails(changeLike(open("b"), "b", true));
  await assertFails(deleteDoc(doc(open("b"), "likes/p_b")));
  await assertSucceeds(getDocs(query(collection(open("b"), "likes"), where("uid", "==", "b"))));
  await assertFails(getDocs(query(collection(open("a"), "likes"), where("uid", "==", "b"))));
  await assertSucceeds(changeLike(open("b"), "b", false));
  await changeLike(open("b"), "b", true);
  await deleteDoc(doc(open("a"), "posts/p"));
  await assertSucceeds(deleteDoc(doc(open("b"), "likes/p_b")));
});

test("신고는 한 번만 하고 운영자만 본다", async () => {
  const report = { postId: "p", reason: "기타", createdAt: serverTimestamp() };
  await assertSucceeds(setDoc(doc(open("b"), "reports/p_b"), report));
  await assertFails(setDoc(doc(open("b"), "reports/p_b"), report));
  await assertFails(setDoc(doc(open("b"), "reports/p_a"), report));
  await assertFails(getDocs(collection(open("b"), "reports")));
  await assertSucceeds(getDocs(collection(open("boss"), "reports")));
  await assertFails(setDoc(doc(open("b"), "admins/b"), {}));
});

test("건의는 회원만 1분에 하나 보내고 운영자만 본다", async () => {
  const send = (uid: string, id: string, change: object = {}) => {
    const db = open(uid);
    const batch = writeBatch(db);
    batch.set(doc(db, "feedback", id), { kind: "버그", body: "내용", createdAt: serverTimestamp(), ...change });
    batch.update(doc(db, "users", uid), { lastPostAt: serverTimestamp() });
    return batch.commit();
  };
  await assertFails(send("b", "x", { kind: "없음" }));
  await assertFails(send("b", "x", { body: "" }));
  await assertFails(send("b", "x", { body: "가".repeat(1001) }));
  await assertFails(send("b", "x", { uid: "b" }));
  await assertFails(setDoc(doc(open("b"), "feedback/x"), { kind: "버그", body: "내용", createdAt: serverTimestamp() }));
  await assertFails(setDoc(doc(openGuest(), "feedback/x"), { kind: "버그", body: "내용", createdAt: serverTimestamp() }));
  await assertSucceeds(send("b", "x"));
  await assertFails(send("b", "y"));
  await assertFails(createPost(open("b"), "b"));
  await assertFails(getDocs(collection(open("b"), "feedback")));
  await assertFails(deleteDoc(doc(open("b"), "feedback/x")));
  await assertSucceeds(getDocs(collection(open("boss"), "feedback")));
  await assertSucceeds(deleteDoc(doc(open("boss"), "feedback/x")));
});
