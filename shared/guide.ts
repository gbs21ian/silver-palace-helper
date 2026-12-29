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

const NAME_COLUMN = 0;
/** 시트의 열 순서는 바뀌므로 두 줄짜리 제목에서 열을 찾는다. */
const LABELS = { style: "전투 스타일", skills: "스킬 레벨", motives: "동기", epiphany: "깨달음", substats: "엔딩효과", gearSet: "장비세트", breakthrough: "핵심 돌파", party: "추천 파티", reactor: "리액터", crit: "치명타 확률 계산", note: "기타" };
type Columns = Record<keyof typeof LABELS, number>;

function readCell(row: string[], column: number): string {
  return (row[column] ?? "").trim();
}

function findColumns(rows: string[][]): Columns {
  const isLabel = (cell: string | undefined, label: string) => (cell ?? "").replace(/\s+/g, " ").trim().startsWith(label);
  const top = rows.findIndex((row) => row.some((cell) => isLabel(cell, LABELS.style)));
  if (top < 0) throw new Error("시트에서 제목 줄을 찾지 못했습니다.");
  const width = Math.max(...rows.map((row) => row.length));
  return Object.fromEntries(Object.entries(LABELS).map(([key, label]) => {
    const column = Array.from({ length: width }, (_, i) => i).find((i) => isLabel(rows[top]![i], label) || isLabel(rows[top + 1]?.[i], label));
    if (column === undefined) throw new Error(`시트에서 "${label}" 열을 찾지 못했습니다.`);
    return [key, column];
  })) as Columns;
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

function parseGuide(name: string, row: string[], columns: Columns): Guide {
  const style = readCell(row, columns.style);
  const [levels = "", ...skillNote] = readCell(row, columns.skills).split("\n");
  const breakthrough = readCell(row, columns.breakthrough);
  return {
    style,
    role: parseRole(name, style),
    skillTargets: parseSkillTargets(name, levels),
    skillNote: skillNote.join("\n").trim(),
    motives: readCell(row, columns.motives),
    epiphany: readCell(row, columns.epiphany),
    substats: readCell(row, columns.substats),
    gearSet: readCell(row, columns.gearSet),
    coreBreakthroughs: (breakthrough.match(/\d+/g) ?? []).map(Number),
    breakthroughNote: breakthrough,
    partyNote: readCell(row, columns.party),
    reactor: readCell(row, columns.reactor),
    critNote: readCell(row, columns.crit),
    note: readCell(row, columns.note),
  };
}

/** 시트는 내용 행이 먼저 나오고 캐릭터 이름이 그 아래 행에 나온다. */
export function parseGuideRows(rows: string[][]): Omit<GuideSnapshot, "fetchedAt"> {
  const columns = findColumns(rows);
  const guides: GuideBook = {};
  const unknownNames: string[] = [];
  let pending: string[] | null = null;
  for (const row of rows) {
    const style = readCell(row, columns.style);
    if (style !== "") {
      // 내용 행의 이름 칸에는 "미출시" 같은 상태가 적히기도 하므로 이름으로 읽지 않는다.
      pending = style === LABELS.style ? null : row;
      continue;
    }
    const name = readCell(row, NAME_COLUMN);
    if (name === "" || pending === null) continue;
    const isReleased = readCell(pending, columns.style) !== "미공개";
    const character = CHARACTERS.find((c) => c.name === name);
    if (!isReleased || !character) unknownNames.push(name);
    else guides[character.id] = parseGuide(name, pending, columns);
    pending = null;
  }
  const missing = CHARACTERS.filter((c) => !guides[c.id]).map((c) => c.name);
  if (missing.length > 0) throw new Error(`시트에서 찾지 못한 캐릭터: ${missing.join(", ")}`);
  return { guides, unknownNames };
}
