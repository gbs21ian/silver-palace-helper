import { CHARACTERS } from "./characters.ts";
import { makePairKey, type CommunityReport } from "./community.ts";
import type { GuideBook, Role } from "./guide.ts";
import { calculateGrowth, type Roster } from "./growth.ts";
import { TEAM_RANKINGS, type RankedTeam } from "./teams.ts";

export const PARTY_SIZE = 4;

/** 이잘키 시트의 투자 순서(메인딜러 > 제압 > 힐러 > 서포터)를 비중으로 옮긴 값 */
const GROWTH_WEIGHT: Record<Role, number> = { "딜러": 4, "제압": 3, "힐러": 2, "서포터": 1 };

export type TeamMatch = { team: RankedTeam; dealer: string; rank: number; isExact: boolean };
export type PartyScore = { members: string[]; total: number; growth: number; ranking: number; community: number; match: TeamMatch | null; hasHealer: boolean; hasBreaker: boolean };
export type PartyContext = { roster: Roster; guides: GuideBook; report: CommunityReport };

/** 미보유 캐릭터는 육성도 0으로 본다. */
export function calculateMemberGrowth(id: string, { roster, guides }: Pick<PartyContext, "roster" | "guides">): number {
  const growth = roster[id];
  return growth ? calculateGrowth(growth, guides[id]!) : 0;
}

function scoreGrowth(members: string[], { roster, guides }: PartyContext): number {
  const weights = members.map((id) => GROWTH_WEIGHT[guides[id]!.role]);
  const sum = members.reduce((total, id, i) => total + calculateMemberGrowth(id, { roster, guides }) * weights[i]!, 0);
  return Math.round((sum / weights.reduce((a, b) => a + b, 0)) * 0.5);
}

/** 딜러가 같고 3명 이상 겹치는 순위표 파티 중 점수가 가장 높은 것을 찾는다. */
function findTeamMatch(members: string[]): TeamMatch | null {
  const matches = members.flatMap((dealer) => (TEAM_RANKINGS[dealer]?.teams ?? []).flatMap((team, i) => {
    const overlap = team.members.filter((id) => members.includes(id)).length;
    return overlap >= 3 ? [{ team, dealer, rank: i + 1, isExact: overlap === PARTY_SIZE }] : [];
  }));
  return matches.sort((a, b) => scoreMatch(b) - scoreMatch(a))[0] ?? null;
}

/** 순위표와 같으면 상대 DPS만큼 최대 30점, 한 명이 다르면 그 절반 */
function scoreMatch(match: TeamMatch): number {
  return Math.round(match.team.dps * (match.isExact ? 0.3 : 0.15));
}

/** 여론 점수(-10~10)와 함께 언급된 글 수(0~10)를 더한다. */
function scoreCommunity(members: string[], report: CommunityReport): number {
  const opinion = members.reduce((sum, id) => sum + report.opinions[id]!.score, 0) / members.length;
  let together = 0;
  members.forEach((a, i) => members.slice(i + 1).forEach((b) => { together += report.pairs[makePairKey(a, b)] ?? 0; }));
  return Math.round(opinion * 10 + Math.min(10, together));
}

export function scoreParty(members: string[], context: PartyContext): PartyScore {
  if (members.length !== PARTY_SIZE) throw new Error(`파티는 ${PARTY_SIZE}명이어야 합니다: ${members.length}명`);
  const hasRole = (role: Role) => members.some((id) => context.guides[id]!.role === role);
  const match = findTeamMatch(members);
  const growth = scoreGrowth(members, context);
  const ranking = match ? scoreMatch(match) : 0;
  const community = scoreCommunity(members, context.report);
  return { members, growth, ranking, community, match, hasHealer: hasRole("힐러"), hasBreaker: hasRole("제압"), total: growth + ranking + community };
}

/** 육성을 끝냈을 때 파티 점수가 가장 많이 오르는 캐릭터. 모두 끝냈으면 null */
export function findNextInvestment(members: string[], context: PartyContext): string | null {
  const gain = (id: string) => (100 - calculateMemberGrowth(id, context)) * GROWTH_WEIGHT[context.guides[id]!.role];
  const best = members.reduce((a, b) => (gain(b) > gain(a) ? b : a));
  return gain(best) > 0 ? best : null;
}

function chooseThree(ids: string[]): string[][] {
  return ids.flatMap((a, i) => ids.slice(i + 1).flatMap((b, j) => ids.slice(i + j + 2).map((c) => [a, b, c])));
}

/** 보유한 딜러 한 명에 딜러가 아닌 세 명을 붙인 모든 조합을 채점해, 딜러마다 가장 좋은 파티를 돌려준다. */
export function recommendParties(context: PartyContext, requireHealer: boolean): PartyScore[] {
  const owned = CHARACTERS.map((c) => c.id).filter((id) => context.roster[id] !== undefined);
  const isDealer = (id: string) => context.guides[id]!.role === "딜러";
  const trios = chooseThree(owned.filter((id) => !isDealer(id)));
  return owned.filter(isDealer).flatMap((dealer) => {
    const scores = trios.map((trio) => scoreParty([dealer, ...trio], context)).filter((s) => s.hasHealer || !requireHealer);
    return scores.sort((a, b) => b.total - a.total).slice(0, 1);
  }).sort((a, b) => b.total - a.total);
}
