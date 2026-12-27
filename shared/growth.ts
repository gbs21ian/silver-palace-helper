import { SKILL_NAMES, type Guide, type SkillLevels } from "./guide.ts";

export const MAX_LEVEL = 80;
export const MAX_SKILL = 10;
export const MAX_BREAKTHROUGH = 6;
export const GEAR_SLOTS = 4;

export type Growth = { level: number; skills: SkillLevels; breakthrough: number; hasMotive: boolean; hasEpiphany: boolean; setPieces: number };
export type Roster = Record<string, Growth>;

export const NEW_GROWTH: Growth = { level: 1, skills: [1, 1, 1, 1], breakthrough: 0, hasMotive: false, hasEpiphany: false, setPieces: 0 };

function calculateSkillRatio(skills: SkillLevels, targets: SkillLevels): number {
  const done = targets.reduce((sum, target, i) => sum + Math.min(target, skills[i]!), 0);
  return done / targets.reduce((sum, target) => sum + target, 0);
}

/** 육성도 0~100. 레벨 40, 스킬 20, 세트 20, 동기 10, 깨달음 10 비중은 이 앱이 정한 값이다. */
export function calculateGrowth(g: Growth, guide: Guide): number {
  return Math.round(
    (g.level / MAX_LEVEL) * 40 + calculateSkillRatio(g.skills, guide.skillTargets) * 20 + (g.setPieces / GEAR_SLOTS) * 20
    + (g.hasMotive ? 10 : 0) + (g.hasEpiphany ? 10 : 0));
}

export type Step = { title: string; detail: string };

function listSkillGaps(g: Growth, guide: Guide): string[] {
  return SKILL_NAMES.flatMap((name, i) => g.skills[i]! < guide.skillTargets[i]! ? [`${name} ${g.skills[i]}→${guide.skillTargets[i]}`] : []);
}

export function listNextSteps(g: Growth, guide: Guide): Step[] {
  const steps: Step[] = [];
  if (g.level < MAX_LEVEL) steps.push({ title: `레벨 ${g.level} → ${MAX_LEVEL}`, detail: "" });
  const gaps = listSkillGaps(g, guide);
  if (gaps.length > 0) steps.push({ title: `스킬 ${gaps.join(", ")}`, detail: guide.skillNote });
  if (!g.hasMotive) steps.push({ title: "추천 동기 장착", detail: guide.motives });
  if (!g.hasEpiphany) steps.push({ title: "추천 깨달음 장착", detail: guide.epiphany });
  if (g.setPieces < GEAR_SLOTS) steps.push({ title: `장비 세트 ${g.setPieces} → ${GEAR_SLOTS}부위`, detail: guide.gearSet });
  const next = guide.coreBreakthroughs.find((n) => n > g.breakthrough);
  if (next !== undefined) steps.push({ title: `다음 핵심 돌파 ${next}돌`, detail: `시트의 핵심 돌파: ${guide.breakthroughNote}` });
  return steps;
}
