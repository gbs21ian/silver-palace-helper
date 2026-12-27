import Anthropic from "@anthropic-ai/sdk";
import { join } from "node:path";
import { buildReport, type CommunitySnapshot } from "../shared/community.ts";
import { BOARDS } from "./boards.ts";
import { Collector } from "./collector.ts";
import { fetchGuides } from "./guideSheet.ts";
import { Judge } from "./judge.ts";
import { writeJsonFile } from "./jsonFile.ts";

/** 실행 사이에 이어받는 파일. 글 본문이 들어 있어 사이트에는 올리지 않는다. */
const STATE = join(import.meta.dirname, "../data");
/** 사이트가 읽는 파일 */
const OUTPUT = join(import.meta.dirname, "../public/data");

async function collectCommunity(): Promise<CommunitySnapshot> {
  const collectors = BOARDS.map((board, i) => new Collector(board, join(STATE, `board-${i}.json`)));
  await Promise.all(collectors.map((c) => c.collect()));
  const judge = new Judge(new Anthropic(), join(STATE, "verdicts.json"), () => collectors.flatMap((c) => c.listPosts()));
  await judge.run();
  return { statuses: collectors.map((c) => c.readStatus()), judge: judge.readStatus(), report: buildReport(judge.listJudged()) };
}

writeJsonFile(join(OUTPUT, "guides.json"), await fetchGuides());
writeJsonFile(join(OUTPUT, "community.json"), await collectCommunity());
