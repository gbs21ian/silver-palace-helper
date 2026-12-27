import { findCharacters, type Character } from "./characters.ts";

/** 시트의 추천 파티 문구 한 줄. slot은 "코델리아 (틴슬리)"처럼 추천과 대체 캐릭터만 적힌 줄이다. */
export type PartyNoteLine =
  | { kind: "slot"; picks: Character[]; alternates: Character[] }
  | { kind: "text"; text: string; mentioned: Character[] };

function removeNames(text: string, characters: Character[]): string {
  return characters.flatMap((c) => [c.name, ...c.aliases]).reduce((rest, name) => rest.replaceAll(name, ""), text);
}

function parseLine(line: string): PartyNoteLine {
  const mentioned = findCharacters(line);
  const picks = findCharacters(line.split("(")[0]!);
  const hasOnlyNames = removeNames(line, mentioned).replace(/[\s(),]/g, "") === "";
  if (picks.length === 0 || !hasOnlyNames) return { kind: "text", text: line.trim(), mentioned };
  return { kind: "slot", picks, alternates: mentioned.filter((c) => !picks.includes(c)) };
}

export function parsePartyNote(note: string): PartyNoteLine[] {
  return note.split("\n").filter((line) => line.trim() !== "").map(parseLine);
}
