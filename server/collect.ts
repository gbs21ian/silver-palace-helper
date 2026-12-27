import { join } from "node:path";
import { buildReport, type CommunityReport } from "../shared/community.ts";
import { BOARDS } from "./boards.ts";
import { Collector } from "./collector.ts";
import { fetchGuides } from "./guideSheet.ts";
import { writeJsonFile } from "./jsonFile.ts";

/** 실행 사이에 이어받는 파일. 글 본문이 들어 있어 사이트에는 올리지 않는다. */
const STATE = join(import.meta.dirname, "../data");
/** 사이트가 읽는 파일 */
const OUTPUT = join(import.meta.dirname, "../public/data");

async function collectCommunity(): Promise<CommunityReport> {
  const collectors = BOARDS.map((board, i) => new Collector(board, join(STATE, `board-${i}.json`)));
  await Promise.all(collectors.map((c) => c.collect()));
  return buildReport(collectors.flatMap((c) => c.listPosts()));
}

writeJsonFile(join(OUTPUT, "guides.json"), await fetchGuides());
writeJsonFile(join(OUTPUT, "community.json"), await collectCommunity());
