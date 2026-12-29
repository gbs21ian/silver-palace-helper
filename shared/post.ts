import { getCharacter } from "./characters.ts";
import { PARTY_COUNT, PARTY_SIZE } from "./party.ts";

/** firestore.rules에도 같은 길이 제한이 있다. 바꿀 때 함께 고친다. */
export const TITLE_MAX = 40;
export const BODY_MAX = 2000;
export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 12;
export const REPORT_REASONS = ["욕설이나 비방", "광고나 도배", "게임과 무관한 내용", "기타"] as const;

export type Post = { id: string; uid: string; nickname: string; title: string; body: string; parties: string[][]; likes: number; createdAt: Date };
export type Report = { id: string; postId: string; reason: string };

/** 서로 다른 등록된 캐릭터 4명인지 확인한다. 주소와 서버에서 온 파티에 쓴다. */
export function assertParty(members: string[]): string[] {
  members.forEach(getCharacter);
  if (members.length !== PARTY_SIZE || new Set(members).size !== PARTY_SIZE) throw new Error("파티에는 서로 다른 캐릭터 4명이 있어야 합니다.");
  return members;
}

/** 공략의 members는 파티마다 4명씩 이은 목록이다. */
export function splitMembers(members: string[]): string[][] {
  const count = members.length / PARTY_SIZE;
  if (!Number.isInteger(count) || count < 1 || count > PARTY_COUNT) throw new Error(`공략의 파티는 1개에서 ${PARTY_COUNT}개까지이고 4명씩이어야 합니다.`);
  return Array.from({ length: count }, (_, i) => assertParty(members.slice(i * PARTY_SIZE, (i + 1) * PARTY_SIZE)));
}
