import type { Notice } from "../shared/news.ts";
import { fetchText } from "./fetchText.ts";

const API = "https://silverpalace.elementagames.com/server/index.php/home";
const PAGES = [1, 2, 3];
const NOTICE_COUNT = 8;

type ListedNotice = { id: string; title: string; category: string; publish_date: string };

async function fetchData<T>(path: string): Promise<T> {
  const { code, desc, data } = JSON.parse(await fetchText(`${API}/${path}`)) as { code: number; desc: string; data: T };
  if (code !== 0) throw new Error(`공식 홈페이지가 공지를 보내지 않았습니다: ${desc}`);
  return data;
}

/** "~ 2027/1/4 11:59:59 (서버 시간)"처럼 적힌 첫 종료 시각을 읽는다. 서버 시간은 아시아 서버 기준(UTC+8)이다. */
export function parseEndsAt(content: string): string | null {
  const found = content.replace(/<[^>]+>/g, "").match(/~\s*(\d{4})\/(\d{1,2})\/(\d{1,2}) (\d{2}:\d{2}:\d{2})\s*\((KST|서버 시간)\)/);
  if (!found) return null;
  const [, year, month, day, time, zone] = found;
  return `${year}-${month!.padStart(2, "0")}-${day!.padStart(2, "0")}T${time}${zone === "KST" ? "+09:00" : "+08:00"}`;
}

/** 공식 홈페이지의 이벤트 공지를 최신순으로 읽는다. */
export async function fetchNotices(): Promise<Notice[]> {
  const pages = await Promise.all(PAGES.map((page) => fetchData<{ list: ListedNotice[] }>(`news_list?lang=ko-kr&page=${page}&size=10`)));
  const events = pages.flatMap((page) => page.list).filter((notice) => notice.category === "events").slice(0, NOTICE_COUNT);
  if (events.length === 0) throw new Error("공식 홈페이지에서 이벤트 공지를 하나도 찾지 못했습니다. 분류 이름이 바뀌었는지 확인하세요.");
  return Promise.all(events.map(async ({ id, title, publish_date }) => {
    const { content } = await fetchData<{ content: string }>(`news_detail?id=${id}`);
    return { id, title, publishedAt: publish_date, endsAt: parseEndsAt(content) };
  }));
}
