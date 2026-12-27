import { parse, type HTMLElement } from "node-html-parser";
import type { Post, SourceName } from "../shared/community.ts";

export type Headline = Omit<Post, "body">;
export type Board = {
  source: SourceName;
  url: string;
  /** 요청 사이 간격. 두 사이트 모두 빠른 요청을 제한한다(아카 429, 디시 빈 응답). */
  requestGapMs: number;
  makeListUrl: (page: number) => string;
  parseList: (html: string) => Headline[];
  parseBody: (html: string) => string;
};

function selectOne(root: HTMLElement, selector: string, where: string): HTMLElement {
  const found = root.querySelector(selector);
  if (!found) throw new Error(`${where}: 페이지 구조가 바뀌어 ${selector}를 찾을 수 없습니다.`);
  return found;
}

function readNumber(element: HTMLElement, where: string): number {
  const value = Number(element.text.trim());
  if (!Number.isInteger(value)) throw new Error(`${where}: 숫자가 아닙니다 "${element.text.trim()}"`);
  return value;
}

function requireRows(rows: HTMLElement[], where: string): HTMLElement[] {
  if (rows.length === 0) throw new Error(`${where}: 목록에서 글을 찾을 수 없습니다.`);
  return rows;
}

function readArticle(html: string, selector: string, where: string): string {
  const article = selectOne(parse(html, { comment: false }), selector, where);
  article.querySelectorAll("script, style, .dc_series").forEach((e) => e.remove());
  return article.structuredText;
}

const DC_BOARD = "https://gall.dcinside.com/mgallery/board/lists/?id=silverpalace&exception_mode=recommend";
const ARCA_BOARD = "https://arca.live/b/silverpalace?category=info";

function parseDcRow(row: HTMLElement): Headline {
  const id = row.getAttribute("data-no")!;
  return {
    source: "디시", id,
    title: selectOne(row, ".gall_tit a", "디시 목록").text.trim(),
    url: `https://gall.dcinside.com/mgallery/board/view/?id=silverpalace&no=${id}`,
    votes: readNumber(selectOne(row, ".gall_recommend", "디시 목록"), "디시 추천 수"),
    postedAt: `${selectOne(row, ".gall_date", "디시 목록").getAttribute("title")!.replace(" ", "T")}+09:00`,
  };
}

function parseArcaRow(row: HTMLElement): Headline {
  const path = row.getAttribute("href")!.split("?")[0]!;
  return {
    source: "아카", id: path.split("/").at(-1)!,
    title: selectOne(row, ".title", "아카 목록").text.replace(/\s+/g, " ").trim(),
    url: `https://arca.live${path}`,
    votes: readNumber(selectOne(row, ".col-rate", "아카 목록"), "아카 추천 수"),
    postedAt: selectOne(row, "time", "아카 목록").getAttribute("datetime")!,
  };
}

export const BOARDS: Board[] = [
  {
    source: "디시", url: DC_BOARD, requestGapMs: 20_000,
    makeListUrl: (page) => `${DC_BOARD}&page=${page}`,
    parseList: (html) => requireRows(parse(html).querySelectorAll("tr.ub-content[data-no]").filter((r) => r.getAttribute("data-type") !== "icon_notice"), "디시").map(parseDcRow),
    parseBody: (html) => readArticle(html, ".write_div", "디시 본문"),
  },
  {
    source: "아카", url: ARCA_BOARD, requestGapMs: 6_000,
    makeListUrl: (page) => `${ARCA_BOARD}&p=${page}`,
    parseList: (html) => requireRows(parse(html).querySelectorAll("a.vrow.column").filter((r) => !r.classList.contains("notice")), "아카").map(parseArcaRow),
    parseBody: (html) => readArticle(html, ".article-content", "아카 본문"),
  },
];
