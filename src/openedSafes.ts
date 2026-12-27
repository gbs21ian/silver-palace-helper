import { getSafe } from "../shared/safes.ts";

const KEY = "silver-palace-helper-safes";

/** 연 금고의 목록을 이 브라우저에서 읽는다. */
export function readOpenedSafes(): string[] {
  const ids: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
  if (!Array.isArray(ids)) throw new Error("저장된 금고 기록의 형식이 잘못되었습니다.");
  return ids.map((id) => getSafe(id).id);
}

export function writeOpenedSafes(ids: string[]): void {
  localStorage.setItem(KEY, JSON.stringify(ids));
}
