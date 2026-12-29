import type { SKILL_NAMES } from "./guide.ts";

export type SkillName = (typeof SKILL_NAMES)[number];
/** 같은 순위의 스킬들. lead는 다음 순위와의 차이이고, 마지막 순위는 null이다. */
export type SkillRank = { skills: SkillName[]; lead: ">>" | ">" | ">=" | null };

/** 이잘키 시트에 2026-12-27까지 적혀 있던 순서. 그 뒤 시트에서 빠져 수동으로 옮겼다. 여기 없는 캐릭터는 시트가 스킬 레벨을 올리지 않아도 된다고 한 서포터다. */
export const SKILL_ORDER: Record<string, SkillRank[]> = {
  cinderella: [{ skills: ["평타", "스킬", "필살기"], lead: ">" }, { skills: ["기습기"], lead: null }],
  alf: [{ skills: ["평타", "스킬", "필살기"], lead: ">" }, { skills: ["기습기"], lead: null }],
  bentham: [{ skills: ["평타"], lead: ">>" }, { skills: ["스킬", "필살기"], lead: ">" }, { skills: ["기습기"], lead: null }],
  rex: [{ skills: ["스킬"], lead: ">" }, { skills: ["필살기"], lead: ">" }, { skills: ["평타"], lead: ">" }, { skills: ["기습기"], lead: null }],
  detective: [{ skills: ["스킬"], lead: ">>" }, { skills: ["필살기"], lead: ">" }, { skills: ["평타"], lead: ">" }, { skills: ["기습기"], lead: null }],
  cordelia: [{ skills: ["평타"], lead: ">>" }, { skills: ["스킬"], lead: ">" }, { skills: ["필살기", "기습기"], lead: null }],
  lorin: [{ skills: ["평타"], lead: ">>" }, { skills: ["스킬", "필살기"], lead: ">" }, { skills: ["기습기"], lead: null }],
  kaboom: [{ skills: ["스킬"], lead: ">" }, { skills: ["필살기", "평타"], lead: ">" }, { skills: ["기습기"], lead: null }],
  tinsley: [{ skills: ["스킬"], lead: ">=" }, { skills: ["평타", "필살기"], lead: ">" }, { skills: ["기습기"], lead: null }],
  gratia: [{ skills: ["스킬"], lead: ">>" }, { skills: ["필살기"], lead: ">=" }, { skills: ["기습기", "평타"], lead: null }],
  feys: [{ skills: ["스킬"], lead: ">>" }, { skills: ["필살기", "기습기", "평타"], lead: null }],
  firtho: [{ skills: ["스킬"], lead: ">>" }, { skills: ["필살기", "기습기", "평타"], lead: null }],
};
