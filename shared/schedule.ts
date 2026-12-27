/** start는 한국 날짜다. end는 공지에 시각이 있으면 시각까지, 없으면 날짜만 적는다. null은 종료일 미공지, permanent는 열린 뒤 계속 남는 콘텐츠다. */
export type ScheduleItem = { name: string; note: string; characterId?: string; start: string; end: string | "permanent" | null };

const VERSION_1_0_END = "2027-01-25T06:59:59+09:00";
const FIRST_BANNER_END = "2027-01-04T11:59:59+08:00";

/** 출처: 공식 홈페이지 "버전 일정표"(2026-12-12)와 각 이벤트 안내. 서버 시간은 한국이 속한 아시아 서버 기준(UTC+8)이다. */
export const SCHEDULE: { title: string; items: ScheduleItem[] }[] = [
  { title: "픽업", items: [
    { name: "개미의 복수", note: "신데렐라 캐릭터 픽업", characterId: "cinderella", start: "2026-12-14", end: FIRST_BANNER_END },
    { name: "그녀의 마음, 용광로", note: "신데렐라 전용 동기 픽업", characterId: "cinderella", start: "2026-12-14", end: FIRST_BANNER_END },
    { name: "핏빛 성상에 피어난 장미", note: "붉은 장미 캐릭터 픽업", characterId: "redrose", start: "2027-01-04", end: VERSION_1_0_END },
    { name: "장미 전쟁", note: "붉은 장미 전용 동기 픽업", characterId: "redrose", start: "2027-01-04", end: VERSION_1_0_END },
    { name: "황혼의 샛별", note: "분젠 캐릭터 픽업", start: "2027-01-25", end: null },
    { name: "소망 없는 귀로", note: "동기 픽업", start: "2027-01-25", end: null },
  ] },
  { title: "이벤트", items: [
    { name: "개막 출석", note: "출석하면 판별 탄환 10개", start: "2026-12-14", end: VERSION_1_0_END },
    { name: "별을 줍는 밤", note: "한정 말과 의상 뽑기", start: "2026-12-14", end: VERSION_1_0_END },
    { name: "탐정의 지령", note: "시즌 패스. 구매는 한 시간 먼저 끝납니다", start: "2026-12-14", end: "2027-02-17T03:59:59+08:00" },
    { name: "가벼운 여행 가이드", note: "기간 한정 이벤트", start: "2026-12-31", end: null },
    { name: "일상 조달", note: "기간 한정 이벤트", start: "2027-01-17", end: null },
    { name: "마음꽃 피는 밤", note: "기간 한정 이벤트", start: "2027-01-25", end: null },
    { name: "종이 속 애니팝 모험", note: "기간 한정 이벤트", start: "2027-01-30", end: null },
    { name: "일상 조달", note: "기간 한정 이벤트, 두 번째", start: "2027-02-10", end: null },
  ] },
  { title: "콘텐츠", items: [
    { name: "브레인스토밍·제1회", note: "다음 회차가 열리면 바뀝니다", start: "2026-12-14", end: "2027-01-11" },
    { name: "브레인스토밍·제2회", note: "다음 회차가 열리면 바뀝니다", start: "2027-01-11", end: "2027-01-25" },
    { name: "브레인스토밍·인지 청소", note: "다음 회차가 열리면 바뀝니다", start: "2027-01-25", end: "2027-02-08" },
    { name: "브레인스토밍·조수 효과", note: "다음 회차가 열리면 바뀝니다", start: "2027-02-08", end: null },
    { name: "사랑과 낙화", note: "붉은 장미 스토리 퀘스트", characterId: "redrose", start: "2027-01-04", end: "permanent" },
    { name: "강령술 수수께끼", note: "스토리 퀘스트", start: "2027-01-25", end: "permanent" },
    { name: "뫼비우스 회랑", note: "새 상시 콘텐츠", start: "2027-01-25", end: "permanent" },
  ] },
];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const startOf = (date: string) => Date.parse(`${date}T00:00:00+09:00`);
const dayOf = (time: number) => Math.floor((time + 9 * HOUR) / DAY);

/** 날짜만 적힌 종료일은 그날이 끝날 때까지로 본다. */
export function parseEnd(end: string): number {
  return end.includes("T") ? Date.parse(end) : startOf(end) + DAY;
}

export type Phase = "upcoming" | "running" | "ended";

export function findPhase({ start, end }: ScheduleItem, now: number): Phase {
  if (now < startOf(start)) return "upcoming";
  if (end === "permanent") return now < startOf(start) + DAY ? "running" : "ended";
  return end === null || now < parseEnd(end) ? "running" : "ended";
}

export function describeRemaining(end: string, now: number): string {
  const left = parseEnd(end) - now;
  return left < 2 * DAY ? `${Math.max(1, Math.floor(left / HOUR))}시간 남음` : `${Math.floor(left / DAY)}일 남음`;
}

export function describeTiming(item: ScheduleItem, now: number): string {
  if (findPhase(item, now) === "upcoming") return `${dayOf(startOf(item.start)) - dayOf(now)}일 뒤 시작`;
  if (item.end === "permanent") return "오늘 열림";
  return item.end === null ? "진행 중" : describeRemaining(item.end, now);
}

/** 끝난 일정은 빼고, 진행 중인 것을 먼저 끝나는 순서로, 그다음 예정된 것을 먼저 시작하는 순서로 놓는다. */
export function listCurrent(items: ScheduleItem[], now: number): ScheduleItem[] {
  const rank = (item: ScheduleItem) => findPhase(item, now) === "upcoming" ? startOf(item.start) + 1e14 : item.end === null || item.end === "permanent" ? 1e14 : parseEnd(item.end);
  return items.filter((item) => findPhase(item, now) !== "ended").sort((a, b) => rank(a) - rank(b));
}

export function formatDate(date: string): string {
  const options: Intl.DateTimeFormatOptions = { timeZone: "Asia/Seoul", month: "long", day: "numeric", ...(date.includes("T") ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" } : {}) };
  return new Intl.DateTimeFormat("ko-KR", options).format(date.includes("T") ? Date.parse(date) : startOf(date));
}

export function formatPeriod({ start, end }: ScheduleItem): string {
  if (end === "permanent") return `${formatDate(start)}부터`;
  return `${formatDate(start)} ~ ${end === null ? "종료일 미공지" : formatDate(end)}`;
}

const ITEMS = SCHEDULE.flatMap((group) => group.items);
const FROM = Math.min(...ITEMS.map((item) => startOf(item.start)));
const TO = Math.max(...ITEMS.map((item) => item.end === null || item.end === "permanent" ? startOf(item.start) + 7 * DAY : parseEnd(item.end)));

/** 전체 일정에서 그 시각이 놓이는 자리(0~100) */
export function placeTime(time: number): number {
  return ((time - FROM) / (TO - FROM)) * 100;
}

/** 끝을 모르면 오른쪽 끝까지 그린다. */
export function placeBar({ start, end }: ScheduleItem): { left: number; right: number } {
  return { left: placeTime(startOf(start)), right: end === null || end === "permanent" ? 100 : placeTime(parseEnd(end)) };
}
