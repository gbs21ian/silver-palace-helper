import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fetchGuides } from "./guideSheet.ts";

/** 사이트가 읽는 파일 */
const OUTPUT = join(import.meta.dirname, "../public/data");

const guides = await fetchGuides();
mkdirSync(OUTPUT, { recursive: true });
writeFileSync(join(OUTPUT, "guides.json"), JSON.stringify(guides));
