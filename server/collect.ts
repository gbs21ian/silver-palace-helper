import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CommunitySnapshot } from "../shared/community.ts";
import type { NewsSnapshot } from "../shared/news.ts";
import { fetchCommunityPosts } from "./communityPosts.ts";
import { fetchCoupons } from "./coupons.ts";
import { fetchGuides } from "./guideSheet.ts";
import { fetchNotices } from "./notices.ts";

/** 사이트가 읽는 파일 */
const OUTPUT = join(import.meta.dirname, "../public/data");

const [guides, coupons, notices, posts] = await Promise.all([fetchGuides(), fetchCoupons(), fetchNotices(), fetchCommunityPosts()]);
const collectedAt = new Date().toISOString();
const news: NewsSnapshot = { coupons, notices, collectedAt };
const community: CommunitySnapshot = { posts, collectedAt };
mkdirSync(OUTPUT, { recursive: true });
writeFileSync(join(OUTPUT, "guides.json"), JSON.stringify(guides));
writeFileSync(join(OUTPUT, "news.json"), JSON.stringify(news));
writeFileSync(join(OUTPUT, "community.json"), JSON.stringify(community));
