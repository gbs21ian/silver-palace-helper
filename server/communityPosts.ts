import { setTimeout as wait } from "node:timers/promises";
import { findCharacters } from "../shared/characters.ts";
import type { CommunityPost } from "../shared/community.ts";
import { fetchText } from "./fetchText.ts";

const BOARD = "https://gall.dcinside.com/mgallery/board";
/** 개념글 중 "정보/공략" 말머리 */
const LIST = `${BOARD}/lists/?id=silverpalace&exception_mode=recommend&search_head=140`;
const POST_COUNT = 20;
const EXCERPT_LENGTH = 140;
const INTERVAL_MS = 1000;
/** 흔한 낱말과 이름이 같아, 본문에서는 찾지 않고 제목에서만 찾는 캐릭터 */
const COMMON_WORDS = ["grimm", "detective"];

export type ListedPost = Pick<CommunityPost, "id" | "title" | "likes" | "postedAt">;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };

function readText(html: string): string {
  return html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ")
    .replace(/&(?:#(\d+)|(amp|lt|gt|quot|nbsp));/g, (_, code, name) => code ? String.fromCodePoint(Number(code)) : ENTITIES[name]!).replace(/\s+/g, " ").trim();
}

function parseRow(row: string): ListedPost {
  const id = row.match(/data-no="(\d+)"/)?.[1];
  const title = row.match(/<a [^>]*href="\/mgallery\/board\/view\/[^>]*>([\s\S]*?)<\/a>/)?.[1];
  const date = row.match(/class="gall_date" title="(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})"/);
  const likes = row.match(/class="gall_recommend">(\d+)</)?.[1];
  if (!id || !title || !date || !likes) throw new Error("디시 목록에서 글의 제목, 날짜, 추천 수를 읽지 못했습니다. 페이지 형식이 바뀌었는지 확인하세요.");
  return { id, title: readText(title), likes: Number(likes), postedAt: `${date[1]}T${date[2]}+09:00` };
}

/** 공지와 설문을 뺀 글을 최신순으로 읽는다. */
export function parseList(html: string): ListedPost[] {
  const rows = [...html.matchAll(/<tr class="ub-content[\s\S]*?<\/tr>/g)].map(([row]) => row);
  const posts = rows.filter((row) => /data-type="icon_(?!notice)/.test(row)).map(parseRow);
  if (posts.length === 0) throw new Error("디시에서 공략 글을 하나도 찾지 못했습니다. 말머리 번호가 바뀌었는지 확인하세요.");
  return posts;
}

/** 본문 칸 안에도 div가 있으므로 짝이 맞는 닫는 태그까지 읽는다. */
export function parseBody(html: string): string {
  const start = html.search(/<div class="write_div"/);
  if (start < 0) throw new Error("디시 글의 본문을 찾지 못했습니다. 글이 지워졌거나 페이지 형식이 바뀌었습니다.");
  let depth = 0;
  for (const tag of html.slice(start).matchAll(/<(\/?)div\b[^>]*>/g)) {
    depth += tag[1] ? -1 : 1;
    if (depth === 0) return readText(html.slice(start, start + tag.index)).replace(/- dc official App$/, "").trim();
  }
  throw new Error("디시 글의 본문이 끝나는 곳을 찾지 못했습니다.");
}

export function findMentioned(title: string, body: string): string[] {
  const inTitle = findCharacters(title).map((c) => c.id);
  const inBody = findCharacters(body).map((c) => c.id).filter((id) => !COMMON_WORDS.includes(id));
  return [...new Set([...inTitle, ...inBody])];
}

export function cutExcerpt(body: string): string {
  const text = body.replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
  return text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH)}…` : text;
}

/** 서버에 부담을 주지 않도록 본문은 1초에 하나씩 읽는다. 글쓴이의 닉네임과 IP는 가져오지 않는다. */
export async function fetchCommunityPosts(): Promise<CommunityPost[]> {
  const posts: CommunityPost[] = [];
  for (const listed of parseList(await fetchText(LIST)).slice(0, POST_COUNT)) {
    await wait(INTERVAL_MS);
    const body = parseBody(await fetchText(`${BOARD}/view/?id=silverpalace&no=${listed.id}`));
    posts.push({ ...listed, excerpt: cutExcerpt(body), characterIds: findMentioned(listed.title, body) });
  }
  return posts;
}
