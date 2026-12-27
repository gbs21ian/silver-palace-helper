import type { Coupon } from "../shared/news.ts";
import { fetchText } from "./fetchText.ts";

const URL = "https://www.gacha.gg/silver-palace/codes";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** 공식 한국어 공지에서 확인한 이름만 옮긴다. 확인하지 못한 이름은 원문 그대로 보여 준다. */
const REWARD_NAMES: [RegExp, string][] = [
  [/^Ounces$/, "온스"], [/Science of All Things.*III$/, "<만물 연구> 확장편"], [/^Reactor Crystal$/, "리액터 결정"],
  [/^Gold Bookmark of Simulation/, "Gold Bookmark of Simulation"]];

function translateReward(name: string): string {
  return REWARD_NAMES.find(([pattern]) => pattern.test(name))?.[1] ?? name;
}

function parseRewards(card: string): string[] {
  return [...card.matchAll(/>([\d,]+)<!-- --> <\/span><span[^>]*>([^<]+)</g)].map(([, count, name]) => `${translateReward(name!)} ×${count}`);
}

function parseAddedAt(card: string): string {
  const [, day, month] = card.match(/>Added (\d+) (\w{3})</) ?? [];
  if (!day || !MONTHS.includes(month!)) throw new Error("gacha.gg 쿠폰의 추가 날짜를 읽지 못했습니다. 페이지 형식이 바뀌었는지 확인하세요.");
  return `${MONTHS.indexOf(month!) + 1}월 ${day}일`;
}

/** 쓸 수 있는 쿠폰만 읽는다. 제목에 적힌 개수와 다르면 페이지 형식이 바뀐 것이다. */
export function parseCoupons(html: string): Coupon[] {
  const stated = html.match(/<title>[^<]*: (\d+) working/)?.[1];
  const coupons = html.split("<li ").filter((card) => /aria-label="Copy [^"]+"/.test(card)).map((card) => (
    { code: card.match(/aria-label="Copy ([^"]+)"/)![1]!, rewards: parseRewards(card), addedAt: parseAddedAt(card) }));
  if (Number(stated) !== coupons.length) throw new Error(`gacha.gg 쿠폰이 제목에는 ${stated}개인데 ${coupons.length}개만 읽혔습니다.`);
  return coupons;
}

export async function fetchCoupons(): Promise<Coupon[]> {
  return parseCoupons(await fetchText(URL));
}
