import type { Element } from "./characters.ts";

/** 명성 1~79에서 다음 레벨까지 필요한 명성. Silver Palace Wiki의 표를 옮긴 값이라 게임과 조금 다를 수 있다. */
const NEXT_EXP = [
  250, 275, 300, 325, 350, 375, 400, 425, 450, 475, 500, 525, 550, 575, 700, 825, 900, 975, 1050, 1250,
  1400, 1550, 1700, 1800, 1850, 1900, 1975, 2050, 2125, 2250, 2450, 2650, 2850, 3050, 3250, 3450, 3650, 3850, 4050, 4250,
  4575, 4900, 5225, 5550, 5875, 6200, 6525, 6850, 7175, 7500, 8050, 8600, 9150, 9700, 10250, 10800, 11350, 11900, 12450, 13000,
  15200, 17400, 19600, 21800, 24000, 26200, 28400, 30600, 32800, 35000, 37200, 39400, 41600, 43800, 46000, 48200, 50400, 52600, 54800,
];
export const MAX_REPUTATION = NEXT_EXP.length + 1;

/** 통과할 때까지 명성이 멈추는 진급 시험. resist는 피해를 40% 줄여 받는 속성이고, 확인하지 못했으면 null이다. */
export type Trial = { name: string; boss: string; resist: Element | null; bossLevel: number; characterCap: number };
/** 조건을 채울 때까지 메인 스토리가 멈추는 곳 */
export type StoryGate = { scene: string; conditions: string[] };
export type Stop = { level: number; trial: Trial | null; story: StoryGate | null; unlocks: string | null };

export const STOPS: Stop[] = [
  { level: 16, trial: null, story: { scene: "2막 1절 「사건 발생」", conditions: ["도시 유람", "단계별 계획", "챌린지"] }, unlocks: null },
  { level: 20, trial: { name: "자아 극복·1", boss: "포식자·글루톤", resist: "전격", bossLevel: 30, characterCap: 40 }, story: null, unlocks: null },
  { level: 26, trial: null, story: { scene: "3막 1절 「심층 수사」", conditions: ["자아 극복·1", "단계별 계획"] }, unlocks: "3막 2절까지 마치면 힐베르트 호텔이 열립니다." },
  { level: 30, trial: { name: "자아 극복·2", boss: "감독관 렉스", resist: "전격", bossLevel: 40, characterCap: 50 }, story: { scene: "4막 2절 「소굴」", conditions: ["자아 극복·2", "단계별 계획"] }, unlocks: "4막 3절까지 마치면 수배서가 열립니다." },
  { level: 34, trial: null, story: { scene: "5막 1절 「탈선」", conditions: ["자아 극복·2", "단계별 계획"] }, unlocks: null },
  { level: 40, trial: { name: "자아 극복·3", boss: "소형 금고·조개 타입", resist: null, bossLevel: 50, characterCap: 60 }, story: null, unlocks: "힐베르트 호텔 난이도 4가 열려 에픽 깨달음을 얻습니다." },
  { level: 50, trial: { name: "자아 극복·4", boss: "무혼 경", resist: "정화", bossLevel: 60, characterCap: 70 }, story: null, unlocks: "챌린지에서 금색 장비가 나옵니다. 안정제는 이때부터 쓰면 이득이 큽니다." },
  { level: 60, trial: { name: "자아 극복·5", boss: "훈장 기사", resist: "정화", bossLevel: 70, characterCap: 80 }, story: null, unlocks: null },
  { level: 70, trial: { name: "자아 극복·6", boss: "Lead와 Chief", resist: null, bossLevel: 80, characterCap: 80 }, story: null, unlocks: null },
  { level: MAX_REPUTATION, trial: null, story: null, unlocks: "명성의 마지막 레벨입니다." },
];

/** hasPassed는 level이 시험이 있는 레벨일 때만 뜻이 있다. refills는 하루에 리액터 결정으로 기력을 채우는 횟수다. */
export type Reputation = { level: number; exp: number; hasPassed: boolean; doesRoaming: boolean; doesVitality: boolean; refills: number };
export const NEW_REPUTATION: Reputation = { level: 1, exp: 0, hasPassed: false, doesRoaming: true, doesVitality: true, refills: 0 };
export const MAX_REFILLS = 6;

export type Income = { name: string; amount: string; note: string };
export const DAILY_INCOMES: Income[] = [
  { name: "도시 유람", amount: "1,500", note: "20, 40, 60, 80, 100 지점마다 300씩 받습니다. 어젠다 메뉴에 있고 매일 초기화됩니다." },
  { name: "기력 240", amount: "1,200", note: "챌린지에서 기력 30을 쓸 때마다 150입니다. 난이도를 올려도 명성은 같습니다." },
  { name: "결정으로 기력 60 채우기", amount: "300", note: "리액터 결정이 하루 2번째까지 60개, 3~6번째는 120개 듭니다." },
  { name: "안정제 1개", amount: "300", note: "기력 60을 채워 줍니다. 급하지 않으면 명성 50까지 아끼는 편이 낫습니다." },
];
export const ONCE_INCOMES: Income[] = [
  { name: "중대 사건", amount: "38,250", note: "메인 스토리 전체의 합입니다." },
  { name: "기이 사건", amount: "18,000", note: "15개, 하나에 1,200입니다." },
  { name: "단계별 계획", amount: "17,000", note: "8단계 중 1단계에서만 7,200을 받습니다. 끝낸 과제는 받기를 눌러야 들어옵니다." },
  { name: "개인 의뢰", amount: "7,650", note: "9개, 대부분 하나에 800입니다." },
  { name: "시민 의뢰", amount: "7,200", note: "30개, 하나에 200 안팎입니다." },
  { name: "도시 탐색", amount: "20~40", note: "지도의 파란 물음표 하나마다 받습니다. 상자와 금고, 퍼즐도 명성을 줍니다." },
];

const ROAMING_EXP = 1500;
const VITALITY_EXP = 1200;
const REFILL_EXP = 300;
const DAY = 86_400_000;

export function getNextExp(level: number): number {
  const exp = NEXT_EXP[level - 1];
  if (exp === undefined) throw new Error(`명성 ${level}의 다음 레벨은 없습니다.`);
  return exp;
}

export function findTrial(level: number): Trial | null {
  return STOPS.find((stop) => stop.level === level)?.trial ?? null;
}

/** 시험을 통과하지 않아 명성이 멈춰 있으면 그 시험을 돌려준다. */
export function findBlockingTrial({ level, hasPassed }: Reputation): Trial | null {
  return hasPassed ? null : findTrial(level);
}

/** 이미 지나온 스토리 조건 중 가장 최근 것 */
export function findReachedStory(level: number): Stop & { story: StoryGate } | null {
  return STOPS.filter((stop): stop is Stop & { story: StoryGate } => stop.story !== null && stop.level <= level).at(-1) ?? null;
}

export function countExpTo(target: number, { level, exp }: Reputation): number {
  return NEXT_EXP.slice(level - 1, target - 1).reduce((sum, next) => sum + next, 0) - exp;
}

export function calculateDailyExp({ doesRoaming, doesVitality, refills }: Reputation): number {
  return (doesRoaming ? ROAMING_EXP : 0) + (doesVitality ? VITALITY_EXP : 0) + refills * REFILL_EXP;
}

/** 하루에 버는 명성만으로 걸리는 날. 하루에 버는 것이 없으면 null이다. */
export function countDaysTo(target: number, reputation: Reputation): number | null {
  const daily = calculateDailyExp(reputation);
  return daily === 0 ? null : Math.ceil(countExpTo(target, reputation) / daily);
}

export function describeArrival(days: number, now: number): string {
  const date = new Date(now + days * DAY).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "long" });
  return `${days}일 뒤, ${date}쯤`;
}
