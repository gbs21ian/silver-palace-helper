import { SKILL_NAMES, type Guide, type SkillLevels } from "./guide.ts";
import type { SkillRank } from "./skillOrder.ts";

export const MAX_LEVEL = 80;
export const MAX_SKILL = 10;
export const MAX_BREAKTHROUGH = 6;
export const GEAR_SLOT_NAMES = ["머리", "목걸이", "보조 무기", "장신구"] as const;

/** GEAR_SLOT_NAMES 순서로 추천 세트를 장착한 부위를 표시한다. */
export type GearPieces = [boolean, boolean, boolean, boolean];
export type Growth = { level: number; skills: SkillLevels; breakthrough: number; hasMotive: boolean; hasEpiphany: boolean; gearPieces: GearPieces };
export type Roster = Record<string, Growth>;

export const NEW_GROWTH: Growth = { level: 1, skills: [1, 1, 1, 1], breakthrough: 0, hasMotive: false, hasEpiphany: false, gearPieces: [false, false, false, false] };

export function countPieces(g: Growth): number {
  return g.gearPieces.filter(Boolean).length;
}

function calculateSkillRatio(skills: SkillLevels, targets: SkillLevels): number {
  const done = targets.reduce((sum, target, i) => sum + Math.min(target, skills[i]!), 0);
  return done / targets.reduce((sum, target) => sum + target, 0);
}

/** 육성도 0~100. 레벨 40, 스킬 20, 세트 20, 동기 10, 깨달음 10 비중은 이 앱이 정한 값이다. */
export function calculateGrowth(g: Growth, guide: Guide): number {
  return Math.round(
    (g.level / MAX_LEVEL) * 40 + calculateSkillRatio(g.skills, guide.skillTargets) * 20 + (countPieces(g) / GEAR_SLOT_NAMES.length) * 20
    + (g.hasMotive ? 10 : 0) + (g.hasEpiphany ? 10 : 0));
}

export type Step = { title: string; detail: string };

/** 우선순위가 높은 스킬부터 적는다. */
function listSkillGaps(g: Growth, guide: Guide, order: SkillRank[]): string[] {
  const ranked = order.flatMap((rank) => rank.skills);
  return SKILL_NAMES.map((name, i) => ({ name, now: g.skills[i]!, target: guide.skillTargets[i]! })).filter(({ now, target }) => now < target)
    .sort((a, b) => ranked.indexOf(a.name) - ranked.indexOf(b.name)).map(({ name, now, target }) => `${name} ${now}→${target}`);
}

export function listNextSteps(g: Growth, guide: Guide, order: SkillRank[]): Step[] {
  const steps: Step[] = [];
  if (g.level < MAX_LEVEL) steps.push({ title: `레벨 ${g.level} → ${MAX_LEVEL}`, detail: "" });
  const gaps = listSkillGaps(g, guide, order);
  if (gaps.length > 0) steps.push({ title: `스킬 ${gaps.join(", ")}`, detail: guide.skillNote });
  if (!g.hasMotive) steps.push({ title: "추천 동기 장착", detail: guide.motives });
  if (!g.hasEpiphany) steps.push({ title: "추천 깨달음 장착", detail: guide.epiphany });
  if (g.gearPieces.includes(false)) steps.push({ title: `장비 세트 ${countPieces(g)} → ${GEAR_SLOT_NAMES.length}부위`, detail: guide.gearSet });
  const next = guide.coreBreakthroughs.find((n) => n > g.breakthrough);
  if (next !== undefined) steps.push({ title: `다음 핵심 돌파 ${next}돌`, detail: `시트의 핵심 돌파: ${guide.breakthroughNote}` });
  return steps;
}
