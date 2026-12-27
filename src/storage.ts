import { getCharacter } from "../shared/characters.ts";
import { PARTY_SIZE } from "../shared/party.ts";
import type { Growth, Roster } from "../shared/growth.ts";

const KEY = "silver-palace-helper";
export type Saved = { roster: Roster; party: (string | null)[] };

function assertGrowth(id: string, g: Growth): void {
  const isValid = [g.level, g.breakthrough, g.setPieces, ...g.skills].every(Number.isInteger) && g.skills.length === 4
    && typeof g.hasMotive === "boolean" && typeof g.hasEpiphany === "boolean";
  if (!isValid) throw new Error(`저장된 ${id} 육성 정보의 형식이 잘못되었습니다.`);
}

export function readSaved(): Saved {
  const text = localStorage.getItem(KEY);
  if (text === null) return { roster: {}, party: Array(PARTY_SIZE).fill(null) };
  const saved = JSON.parse(text) as Saved;
  for (const [id, growth] of Object.entries(saved.roster)) {
    getCharacter(id);
    assertGrowth(id, growth);
  }
  if (saved.party.length !== PARTY_SIZE) throw new Error("저장된 파티의 칸 수가 잘못되었습니다.");
  return saved;
}

export function writeSaved(saved: Saved): void {
  localStorage.setItem(KEY, JSON.stringify(saved));
}
