import { getCharacter } from "../shared/characters.ts";
import type { GearPieces, Growth, Roster } from "../shared/growth.ts";
import { PARTY_COUNT, PARTY_SIZE, type Party } from "../shared/party.ts";

const KEY = "silver-palace-helper";
export type Saved = { roster: Roster; parties: Party[] };
/** Firestore는 배열 안의 배열을 저장하지 못하므로, 저장할 때는 다섯 파티를 한 줄로 잇는다. */
export type SavedRecord = { roster: Roster; party: Party };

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

/** 2026-12-29 이전 기록은 파티가 하나뿐이므로, 뒤에 빈 파티를 잇는다. */
function splitParties(party: Party): Party[] {
  const slots: Party = party.length === PARTY_SIZE ? [...party, ...Array(PARTY_SIZE * (PARTY_COUNT - 1)).fill(null)] : party;
  if (slots.length !== PARTY_SIZE * PARTY_COUNT) throw new Error("저장된 파티의 칸 수가 잘못되었습니다.");
  return Array.from({ length: PARTY_COUNT }, (_, i) => slots.slice(i * PARTY_SIZE, (i + 1) * PARTY_SIZE));
}

export function makeRecord({ roster, parties }: Saved): SavedRecord {
  return { roster, party: parties.flat() };
}

/** 브라우저나 계정에 저장된 값을 확인하고, 육성 기록과 파티만 꺼낸다. */
export function parseSaved(value: unknown): Saved {
  const { roster: stored, party } = value as { roster: Record<string, Growth | CountedGrowth>; party: Party };
  const roster: Roster = Object.fromEntries(Object.entries(stored).map(([id, growth]) => [id, convertPieces(growth)]));
  for (const [id, growth] of Object.entries(roster)) {
    getCharacter(id);
    assertGrowth(id, growth);
  }
  return { roster, parties: splitParties(party) };
}

export function readSaved(): Saved {
  const text = localStorage.getItem(KEY);
  return text === null ? { roster: {}, parties: splitParties(Array(PARTY_SIZE * PARTY_COUNT).fill(null)) } : parseSaved(JSON.parse(text));
}

export function writeSaved(saved: Saved): void {
  localStorage.setItem(KEY, JSON.stringify(makeRecord(saved)));
}
