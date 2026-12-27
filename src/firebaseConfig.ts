import type { FirebaseOptions } from "firebase/app";

/** Firebase 콘솔의 프로젝트 설정에 나오는 공개 식별자. 비밀이 아니며, 접근은 firestore.rules가 막는다. */
export const FIREBASE_CONFIG: FirebaseOptions = { apiKey: "demo", authDomain: "demo-silver-palace.firebaseapp.com", projectId: "demo-silver-palace" };
