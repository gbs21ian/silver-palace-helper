import { getCharacter } from "./characters.ts";

/** 등급은 그 사이트가 쓴 글자 그대로, 높은 등급부터 적는다. */
export type TierList = { site: string; url: string; date: string; tiers: [grade: string, ids: string[]][] };

/** 직접 읽고 옮긴 1.0 티어표. 출시 전인 붉은 장미는 모든 표에서 뺐다. */
export const TIER_LISTS: TierList[] = [
  { site: "게임와이", url: "https://www.gamey.kr/news/articleView.html?idxno=3020407", date: "2026-12-15", tiers: [
    ["S", ["cinderella", "tinsley", "cynthia"]],
    ["A", ["detective", "rex", "gratia", "cordelia"]],
    ["B", ["alf", "firtho", "morgane", "bentham", "kaboom", "susan", "grimm", "argos", "feys"]],
    ["C", ["lorin", "bluetongue", "gucia"]],
  ] },
  { site: "kimkkong", url: "https://kimkkong.com/games/silver-palace/tier-list/", date: "2026-12-20", tiers: [
    ["SS", ["cinderella", "tinsley"]],
    ["S", ["cynthia", "gratia", "rex", "detective"]],
    ["A", ["firtho", "grimm", "kaboom"]],
    ["B", ["morgane", "susan", "cordelia", "lorin", "gucia", "alf", "feys", "bentham"]],
    ["C", ["argos", "bluetongue"]],
  ] },
  { site: "Tooltip.GG", url: "https://tooltip.gg/ko/silver-palace/tier-list/", date: "2026-12-20", tiers: [
    ["SS", ["cinderella"]],
    ["S", ["tinsley", "detective", "cynthia", "gratia", "morgane", "rex"]],
    ["A", ["feys", "firtho", "argos", "susan", "lorin", "bentham", "kaboom"]],
    ["B", ["grimm", "alf", "gucia", "cordelia"]],
    ["C", ["bluetongue"]],
  ] },
  { site: "Pocket Gamer", url: "https://www.pocketgamer.com/silver-palace/tier-list/", date: "2026-12-16", tiers: [
    ["S+", ["cinderella", "tinsley"]],
    ["S", ["gratia", "rex", "cynthia"]],
    ["A", ["detective", "morgane", "feys", "cordelia", "grimm", "firtho", "lorin"]],
    ["B", ["gucia", "susan", "alf", "bentham", "argos"]],
    ["C", ["kaboom", "bluetongue"]],
  ] },
  { site: "Beebom", url: "https://beebom.com/silver-palace-tier-list/", date: "2026-12-15", tiers: [
    ["SS", ["cinderella", "tinsley"]],
    ["S", ["gratia", "rex", "cynthia", "detective", "firtho"]],
    ["A", ["kaboom", "grimm", "lorin", "cordelia"]],
    ["B", ["alf", "argos", "bentham", "susan", "gucia", "morgane", "feys"]],
    ["C", ["bluetongue"]],
  ] },
  { site: "gacha.gg", url: "https://www.gacha.gg/silver-palace/tier-list", date: "2026-12-25", tiers: [
    ["S", ["cinderella", "gratia", "tinsley"]],
    ["A", ["cynthia", "detective", "firtho", "rex"]],
    ["B", ["kaboom", "grimm", "susan"]],
    ["C", ["alf", "cordelia", "feys", "gucia", "lorin", "morgane"]],
    ["D", ["argos", "bentham", "bluetongue"]],
  ] },
];

type Placement = { grade: string; /** 0이면 단독 1위, 1이면 단독 꼴찌 */ position: number };

/** 사이트마다 등급 수가 달라서, 등급 글자 대신 그 표 안에서의 위치로 바꾼다. 같은 등급은 모두 가운데 순위로 본다. */
function locatePlacements(list: TierList): Map<string, Placement> {
  const last = list.tiers.flatMap(([, ids]) => ids).length - 1;
  const placements = new Map<string, Placement>();
  for (const [grade, ids] of list.tiers) {
    const position = (placements.size + (ids.length - 1) / 2) / last;
    ids.forEach((id) => placements.set(getCharacter(id).id, { grade, position }));
  }
  return placements;
}

export type TierConsensus = { id: string; /** TIER_LISTS와 같은 순서 */ grades: string[]; /** 100에 가까울수록 모든 표에서 위쪽 */ score: number };

export function buildTierConsensus(): TierConsensus[] {
  const lists = TIER_LISTS.map(locatePlacements);
  return [...lists[0]!.keys()].map((id) => {
    const placements = lists.map((list) => list.get(id)!);
    const average = placements.reduce((sum, p) => sum + p.position, 0) / placements.length;
    return { id, grades: placements.map((p) => p.grade), score: Math.round((1 - average) * 100) };
  }).sort((a, b) => b.score - a.score);
}
