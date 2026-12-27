import { FirebaseError, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { FIREBASE_CONFIG } from "./firebaseConfig.ts";

const app = initializeApp(FIREBASE_CONFIG);
export const auth = getAuth(app);
export const db = getFirestore(app);

if (import.meta.env.MODE === "emulator") {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}

const MESSAGES: Record<string, string> = {
  "auth/popup-closed-by-user": "로그인 창이 닫혔습니다.",
  "auth/cancelled-popup-request": "로그인 창이 이미 열려 있습니다.",
  "auth/popup-blocked": "브라우저가 로그인 창을 막았습니다. 팝업을 허용한 뒤 다시 누르세요.",
  "auth/user-mismatch": "지금 로그인한 계정과 다른 Google 계정입니다.",
  "auth/network-request-failed": "네트워크에 연결할 수 없습니다.",
  "permission-denied": "서버가 거절했습니다. 권한이 없거나 입력이 규칙에 맞지 않습니다.",
  "not-found": "이미 지워진 글입니다.",
  "unavailable": "서버에 연결할 수 없습니다.",
  "resource-exhausted": "오늘 쓸 수 있는 서버 사용량을 넘었습니다. 내일 다시 시도하세요.",
};

export const isDenied = (error: unknown) => error instanceof FirebaseError && error.code === "permission-denied";

export function describeError(error: Error): string {
  return error instanceof FirebaseError ? MESSAGES[error.code] ?? error.message : error.message;
}
