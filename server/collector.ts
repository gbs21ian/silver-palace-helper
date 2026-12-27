import { setTimeout as sleep } from "node:timers/promises";
import { z } from "zod";
import type { Post, SourceStatus } from "../shared/community.ts";
import type { Board, Headline } from "./boards.ts";
import { HttpError, fetchText } from "./fetchText.ts";
import { readJsonFile, writeJsonFile } from "./jsonFile.ts";

const LIST_PAGES = 2;

const HeadlineSchema = z.object({ source: z.enum(["디시", "아카"]), id: z.string(), title: z.string(), url: z.string(), votes: z.number(), postedAt: z.string() });
const StateSchema = z.object({ collectedAt: z.string(), headlines: z.array(HeadlineSchema), bodies: z.record(z.string(), z.string()) });

/** 게시판 하나를 읽는다. 지난 실행의 결과를 파일에서 이어받아 새 글의 본문만 추가로 가져온다. */
export class Collector {
  private readonly board: Board;
  private readonly statePath: string;
  private headlines: Headline[] = [];
  private bodies = new Map<string, string>();
  private collectedAt: string | null = null;
  private error: string | null = null;

  constructor(board: Board, statePath: string) {
    this.board = board;
    this.statePath = statePath;
    const state = readJsonFile(statePath, StateSchema);
    if (state === null) return;
    this.headlines = state.headlines;
    this.bodies = new Map(Object.entries(state.bodies));
    this.collectedAt = state.collectedAt;
  }

  /** 본문까지 읽은 글만 */
  listPosts(): Post[] {
    return this.headlines.flatMap((h) => (this.bodies.has(h.id) ? [{ ...h, body: this.bodies.get(h.id)! }] : []));
  }

  readStatus(): SourceStatus {
    return {
      source: this.board.source, url: this.board.url, collectedAt: this.collectedAt, error: this.error,
      postCount: this.headlines.length, readCount: this.headlines.filter((h) => this.bodies.has(h.id)).length,
    };
  }

  async collect(): Promise<void> {
    try {
      await this.collectHeadlines();
      await this.collectBodies();
    } catch (error) {
      // 한 게시판이 실패해도 사이트는 나와야 하므로 상태 줄로 보여 주고, 다음 실행에서 이어받는다.
      this.error = `수집 실패: ${(error as Error).message}`;
      console.error(this.board.source, error);
    }
    if (this.collectedAt !== null) writeJsonFile(this.statePath, { collectedAt: this.collectedAt, headlines: this.headlines, bodies: Object.fromEntries(this.bodies) });
  }

  private async collectHeadlines(): Promise<void> {
    const found = new Map<string, Headline>();
    for (let page = 1; page <= LIST_PAGES; page++) {
      for (const h of this.board.parseList(await fetchText(this.board.makeListUrl(page)))) found.set(h.id, h);
      await sleep(this.board.requestGapMs);
    }
    this.headlines = [...found.values()];
    this.collectedAt = new Date().toISOString();
    for (const id of this.bodies.keys()) if (!found.has(id)) this.bodies.delete(id);
  }

  private async collectBodies(): Promise<void> {
    for (const { id, url } of this.headlines.filter((h) => !this.bodies.has(h.id))) {
      const body = await this.fetchBody(url);
      if (body === null) this.headlines = this.headlines.filter((h) => h.id !== id);
      else this.bodies.set(id, body);
      await sleep(this.board.requestGapMs);
    }
  }

  /** 목록을 읽은 뒤 삭제된 글(404)은 null */
  private async fetchBody(url: string): Promise<string | null> {
    try {
      return this.board.parseBody(await fetchText(url));
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) return null;
      throw error;
    }
  }
}
