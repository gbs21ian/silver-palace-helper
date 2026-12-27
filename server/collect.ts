import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { NewsSnapshot } from "../shared/news.ts";
import { fetchCoupons } from "./coupons.ts";
import { fetchGuides } from "./guideSheet.ts";
import { fetchNotices } from "./notices.ts";

/** 사이트가 읽는 파일 */
const OUTPUT = join(import.meta.dirname, "../public/data");

const [guides, coupons, notices] = await Promise.all([fetchGuides(), fetchCoupons(), fetchNotices()]);
const news: NewsSnapshot = { coupons, notices, collectedAt: new Date().toISOString() };
mkdirSync(OUTPUT, { recursive: true });
writeFileSync(join(OUTPUT, "guides.json"), JSON.stringify(guides));
writeFileSync(join(OUTPUT, "news.json"), JSON.stringify(news));
