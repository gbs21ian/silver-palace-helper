import { getCharacter } from "./characters.ts";
import { PARTY_SIZE } from "./party.ts";

/** firestore.rules에도 같은 길이 제한이 있다. 바꿀 때 함께 고친다. */
export const TITLE_MAX = 40;
export const BODY_MAX = 2000;
export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 12;
export const REPORT_REASONS = ["욕설이나 비방", "광고나 도배", "게임과 무관한 내용", "기타"] as const;

export type Post = { id: string; uid: string; nickname: string; title: string; body: string; members: string[]; likes: number; createdAt: Date };
export type Report = { id: string; postId: string; reason: string };

/** 서로 다른 등록된 캐릭터 4명인지 확인한다. 주소와 서버에서 온 파티에 쓴다. */
export function assertParty(members: string[]): string[] {
  members.forEach(getCharacter);
  if (members.length !== PARTY_SIZE || new Set(members).size !== PARTY_SIZE) throw new Error("파티에는 서로 다른 캐릭터 4명이 있어야 합니다.");
  return members;
}
