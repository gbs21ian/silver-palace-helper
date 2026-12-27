import { MAX_REFILLS, MAX_REPUTATION, NEW_REPUTATION, getNextExp, type Reputation } from "../shared/reputation.ts";

const KEY = "silver-palace-helper-reputation";

const isWithin = (value: number, min: number, max: number) => Number.isInteger(value) && value >= min && value <= max;

export function parseReputation(value: unknown): Reputation {
  const { level, exp, hasPassed, doesRoaming, doesVitality, refills } = value as Reputation;
  const isValid = isWithin(level, 1, MAX_REPUTATION) && isWithin(exp, 0, level === MAX_REPUTATION ? 0 : getNextExp(level) - 1) && isWithin(refills, 0, MAX_REFILLS)
    && [hasPassed, doesRoaming, doesVitality].every((flag) => typeof flag === "boolean");
  if (!isValid) throw new Error("저장된 명성 기록의 형식이 잘못되었습니다.");
  return { level, exp, hasPassed, doesRoaming, doesVitality, refills };
}

/** 명성 기록을 이 브라우저에서 읽는다. */
export function readReputation(): Reputation {
  const text = localStorage.getItem(KEY);
  return text === null ? NEW_REPUTATION : parseReputation(JSON.parse(text));
}

export function writeReputation(reputation: Reputation): void {
  localStorage.setItem(KEY, JSON.stringify(reputation));
}
