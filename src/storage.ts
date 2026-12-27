import { getCharacter } from "../shared/characters.ts";
import type { GearPieces, Growth, Roster } from "../shared/growth.ts";
import { PARTY_SIZE } from "../shared/party.ts";

const KEY = "silver-palace-helper";
export type Saved = { roster: Roster; party: (string | null)[] };

function assertGrowth(id: string, g: Growth): void {
  const isValid = [g.level, g.breakthrough, ...g.skills].every(Number.isInteger) && g.skills.length === 4
    && typeof g.hasMotive === "boolean" && typeof g.hasEpiphany === "boolean"
    && g.gearPieces.length === 4 && g.gearPieces.every((piece) => typeof piece === "boolean");
  if (!isValid) throw new Error(`저장된 ${id} 육성 정보의 형식이 잘못되었습니다.`);
}

type CountedGrowth = Omit<Growth, "gearPieces"> & { setPieces: number };

/** 2026-12-27 이전 기록은 장비를 개수로만 적었으므로, 그때 화면에 켜져 있던 앞쪽 부위로 옮긴다. */
function convertPieces(growth: Growth | CountedGrowth): Growth {
  if (!("setPieces" in growth)) return growth;
  const { setPieces, ...rest } = growth;
  return { ...rest, gearPieces: [1, 2, 3, 4].map((n) => n <= setPieces) as GearPieces };
}

/** 브라우저나 계정에 저장된 값을 확인하고, 육성 기록과 파티만 꺼낸다. */
export function parseSaved(value: unknown): Saved {
  const { roster: stored, party } = value as { roster: Record<string, Growth | CountedGrowth>; party: Saved["party"] };
  const roster: Roster = Object.fromEntries(Object.entries(stored).map(([id, growth]) => [id, convertPieces(growth)]));
  for (const [id, growth] of Object.entries(roster)) {
    getCharacter(id);
    assertGrowth(id, growth);
  }
  if (party.length !== PARTY_SIZE) throw new Error("저장된 파티의 칸 수가 잘못되었습니다.");
  return { roster, party };
}

export function readSaved(): Saved {
  const text = localStorage.getItem(KEY);
  return text === null ? { roster: {}, party: Array(PARTY_SIZE).fill(null) } : parseSaved(JSON.parse(text));
}

export function writeSaved(saved: Saved): void {
  localStorage.setItem(KEY, JSON.stringify(saved));
}
