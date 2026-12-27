import { CHARACTERS } from "./characters.ts";

export type Role = "딜러" | "제압" | "서포터" | "힐러";
export const ROLES: Role[] = ["딜러", "제압", "서포터", "힐러"];
export const SKILL_NAMES = ["평타", "스킬", "필살기", "기습기"] as const;
export type SkillLevels = [number, number, number, number];

export type Guide = {
  style: string;
  role: Role;
  skillTargets: SkillLevels;
  skillNote: string;
  motives: string;
  epiphany: string;
  substats: string;
  gearSet: string;
  coreBreakthroughs: number[];
  breakthroughNote: string;
  partyNote: string;
  reactor: string;
  critNote: string;
  note: string;
};
export type GuideBook = Record<string, Guide>;
export type GuideSnapshot = { fetchedAt: string; guides: GuideBook; unknownNames: string[] };

const COLUMN = { name: 0, identity: 1, style: 2, skills: 3, motives: 4, epiphany: 5, substats: 6, gearSet: 7, breakthrough: 8, party: 9, reactor: 10, crit: 11, note: 12 };

function readCell(row: string[], column: number): string {
  return (row[column] ?? "").trim();
}

function parseRole(name: string, style: string): Role {
  const role = ROLES.find((r) => style.endsWith(r));
  if (!role) throw new Error(`시트의 ${name} 전투 스타일을 해석할 수 없습니다: "${style}"`);
  return role;
}

/** "7 ~ 10, 10, 10, 5"처럼 범위가 있으면 큰 값을 목표로 삼는다. */
function parseSkillTargets(name: string, line: string): SkillLevels {
  const levels = line.split(",").map((part) => Number(part.match(/\d+(?=\D*$)/)?.[0]));
  if (levels.length !== 4 || levels.some(Number.isNaN)) throw new Error(`시트의 ${name} 스킬 레벨을 해석할 수 없습니다: "${line}"`);
  return levels as SkillLevels;
}

function parseGuide(name: string, row: string[]): Guide {
  const style = readCell(row, COLUMN.style);
  const [levels = "", ...skillNote] = readCell(row, COLUMN.skills).split("\n");
  const breakthrough = readCell(row, COLUMN.breakthrough);
  return {
    style,
    role: parseRole(name, style),
    skillTargets: parseSkillTargets(name, levels),
    skillNote: skillNote.join("\n").trim(),
    motives: readCell(row, COLUMN.motives),
    epiphany: readCell(row, COLUMN.epiphany),
    substats: readCell(row, COLUMN.substats),
    gearSet: readCell(row, COLUMN.gearSet),
    coreBreakthroughs: (breakthrough.match(/\d+/g) ?? []).map(Number),
    breakthroughNote: breakthrough,
    partyNote: readCell(row, COLUMN.party),
    reactor: readCell(row, COLUMN.reactor),
    critNote: readCell(row, COLUMN.crit),
    note: readCell(row, COLUMN.note),
  };
}

/** 시트는 내용 행이 먼저 나오고 캐릭터 이름이 그 아래 행에 나온다. */
export function parseGuideRows(rows: string[][]): Omit<GuideSnapshot, "fetchedAt"> {
  const guides: GuideBook = {};
  const unknownNames: string[] = [];
  let pending: string[] | null = null;
  for (const row of rows) {
    const style = readCell(row, COLUMN.style);
    if (style !== "") {
      // 내용 행의 이름 칸에는 "미출시" 같은 상태가 적히기도 하므로 이름으로 읽지 않는다.
      pending = style === "전투 스타일" ? null : row;
      continue;
    }
    const name = readCell(row, COLUMN.name);
    if (name === "" || pending === null) continue;
    const isReleased = readCell(pending, COLUMN.style) !== "미공개";
    const character = CHARACTERS.find((c) => c.name === name);
    if (!isReleased || !character) unknownNames.push(name);
    else guides[character.id] = parseGuide(name, pending);
    pending = null;
  }
  const missing = CHARACTERS.filter((c) => !guides[c.id]).map((c) => c.name);
  if (missing.length > 0) throw new Error(`시트에서 찾지 못한 캐릭터: ${missing.join(", ")}`);
  return { guides, unknownNames };
}
