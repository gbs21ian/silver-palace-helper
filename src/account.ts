import { useEffect, useState } from "react";
import { GoogleAuthProvider, deleteUser, onAuthStateChanged, reauthenticateWithPopup, signInWithPopup, signOut } from "firebase/auth";
import { deleteDoc, doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db, describeError } from "./firebase.ts";
import { deleteMyPostsAndLikes } from "./posts.ts";
import { makeRecord, parseSaved, type Saved } from "./storage.ts";

export type Member = { status: "member"; uid: string; nickname: string; saved: Saved; isAdmin: boolean };
/** new는 Google로 로그인했지만 아직 닉네임을 정하지 않은 상태다. */
export type Account = { status: "loading" } | { status: "guest" } | { status: "new"; uid: string } | Member | { status: "error"; message: string };

export function useAccount(): Account {
  const [account, setAccount] = useState<Account>({ status: "loading" });
  useEffect(() => {
    let stopRecord = () => {};
    const stopAuth = onAuthStateChanged(auth, async (user) => {
      stopRecord();
      if (!user) return setAccount({ status: "guest" });
      setAccount({ status: "loading" });
      const fail = (error: Error) => setAccount({ status: "error", message: describeError(error) });
      try {
        const { uid } = user;
        const isAdmin = (await getDoc(doc(db, "admins", uid))).exists();
        if (auth.currentUser?.uid !== uid) return;
        stopRecord = onSnapshot(doc(db, "users", uid), (record) => {
          try {
            const data = record.data();
            setAccount(data ? { status: "member", uid, isAdmin, nickname: data.nickname, saved: parseSaved(data) } : { status: "new", uid });
          } catch (error) {
            fail(error as Error);
          }
        }, fail);
      } catch (error) {
        fail(error as Error);
      }
    });
    return () => { stopAuth(); stopRecord(); };
  }, []);
  return account;
}

export async function signIn(): Promise<void> {
  await signInWithPopup(auth, new GoogleAuthProvider().setCustomParameters({ prompt: "select_account" }));
}

export const leaveAccount = () => signOut(auth);

/** 처음 가입할 때만 이 브라우저의 육성 기록을 계정으로 복사한다. */
export async function createMember(uid: string, nickname: string, saved: Saved): Promise<void> {
  await setDoc(doc(db, "users", uid), { nickname, ...makeRecord(saved) });
}

/** Google에서 본인을 다시 확인한 뒤 글, 추천, 기록, 로그인 정보를 차례로 지운다. */
export async function deleteAccount(): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error("로그인한 계정이 없습니다.");
  await reauthenticateWithPopup(user, new GoogleAuthProvider());
  await deleteMyPostsAndLikes(user.uid);
  await deleteDoc(doc(db, "users", user.uid));
  await deleteUser(user);
}
