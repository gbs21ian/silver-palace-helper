import { CHARACTERS } from "./characters.ts";

export type SourceName = "디시" | "아카";
export type Post = { source: SourceName; id: string; title: string; body: string; url: string; votes: number; postedAt: string };

/** 두 캐릭터가 함께 언급된 글 수. 키는 makePairKey로 만든다. */
export type CommunityReport = { pairs: Record<string, number> };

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

function countPairs(ids: string[], pairs: Record<string, number>): void {
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => { pairs[makePairKey(a, b)] = (pairs[makePairKey(a, b)] ?? 0) + 1; }));
}

export function buildReport(posts: Post[]): CommunityReport {
  const pairs: Record<string, number> = {};
  // 5명 이상 언급한 글은 파티가 아니라 전체 목록일 가능성이 높아 조합 집계에서 뺀다.
  posts.map(findMentions).filter((ids) => ids.length <= 4).forEach((ids) => countPairs(ids, pairs));
  return { pairs };
}
