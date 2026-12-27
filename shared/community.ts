import { CHARACTERS } from "./characters.ts";

export type SourceName = "디시" | "아카";
export type Post = { source: SourceName; id: string; title: string; body: string; url: string; votes: number; postedAt: string };
export type SourceStatus = { source: SourceName; url: string; collectedAt: string | null; postCount: number; readCount: number; error: string | null };

export type Tier = "S" | "A" | "B" | "C";
export const RATINGS = ["매우 강함", "강함", "보통", "약함", "매우 약함"] as const;
export type Rating = (typeof RATINGS)[number];
/** AI가 글 하나에서 뽑은 캐릭터 한 명의 성능 평가. quote는 글에 실제로 있는 문장이다. */
export type Verdict = { id: string; rating: Rating; quote: string };
export type JudgedPost = { post: Post; verdicts: Verdict[] };
export type JudgeStatus = { judgedCount: number; targetCount: number; failedCount: number; error: string | null };

export type Evidence = Omit<Post, "body"> & Omit<Verdict, "id">;
export type Opinion = { id: string; score: number; tier: Tier | null; evidence: Evidence[]; mentionCount: number };
export type CommunityReport = { opinions: Record<string, Opinion>; pairs: Record<string, number> };
export type CommunitySnapshot = { statuses: SourceStatus[]; judge: JudgeStatus; report: CommunityReport };

/** 평가 글이 이보다 적은 캐릭터에는 티어를 매기지 않는다. */
export const MIN_JUDGED_POSTS = 3;

const RATING_VALUE: Record<Rating, number> = { "매우 강함": 1, "강함": 0.5, "보통": 0, "약함": -0.5, "매우 약함": -1 };

export function makePairKey(a: string, b: string): string {
  return [a, b].sort().join("+");
}

/** "그림"은 일반 단어이므로 게임 문맥 단어가 붙은 글에서만 캐릭터로 센다. */
function mentionsCharacter(text: string, id: string, aliases: string[]): boolean {
  if (id === "grimm") return /그림/.test(text) && /렉스|로른|서포터|전격|파티|조합/.test(text);
  return aliases.some((alias) => text.includes(alias));
}

export function findMentions(post: Post): string[] {
  const text = `${post.title}\n${post.body}`;
  return CHARACTERS.filter((c) => mentionsCharacter(text, c.id, c.aliases)).map((c) => c.id);
}

function assignTier(score: number, judged: number): Tier | null {
  if (judged < MIN_JUDGED_POSTS) return null;
  if (score >= 0.5) return "S";
  if (score >= 0.15) return "A";
  if (score >= -0.2) return "B";
  return "C";
}

function createOpinion(id: string): Opinion {
  return { id, score: 0, tier: null, evidence: [], mentionCount: 0 };
}

function countPairs(ids: string[], pairs: Record<string, number>): void {
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => { pairs[makePairKey(a, b)] = (pairs[makePairKey(a, b)] ?? 0) + 1; }));
}

/** 추천 수가 많은 글일수록 무겁게 본다. */
function weighVotes(votes: number): number {
  return 1 + Math.log2(1 + Math.max(0, votes));
}

/** 추천 수로 가중한 평균. 표본이 적으면 분모의 2 때문에 0(보통) 쪽으로 당겨진다. */
function finishOpinion(opinion: Opinion): void {
  const weights = opinion.evidence.map((e) => weighVotes(e.votes));
  const sum = opinion.evidence.reduce((total, e, i) => total + RATING_VALUE[e.rating] * weights[i]!, 0);
  opinion.score = sum / (weights.reduce((a, b) => a + b, 0) + 2);
  opinion.tier = assignTier(opinion.score, opinion.evidence.length);
  opinion.evidence.sort((a, b) => b.votes - a.votes);
}

export function buildReport(judgedPosts: JudgedPost[]): CommunityReport {
  const opinions = Object.fromEntries(CHARACTERS.map((c) => [c.id, createOpinion(c.id)]));
  const pairs: Record<string, number> = {};
  for (const { post, verdicts } of judgedPosts) {
    const { body: _body, ...headline } = post;
    const mentioned = findMentions(post);
    for (const id of mentioned) opinions[id]!.mentionCount += 1;
    // 5명 이상 언급한 글은 파티가 아니라 전체 목록일 가능성이 높아 조합 집계에서 뺀다.
    if (mentioned.length <= 4) countPairs(mentioned, pairs);
    for (const { id, rating, quote } of verdicts) opinions[id]!.evidence.push({ ...headline, rating, quote });
  }
  Object.values(opinions).forEach(finishOpinion);
  return { opinions, pairs };
}
