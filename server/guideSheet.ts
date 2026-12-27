import { parse } from "csv-parse/sync";
import { parseGuideRows, type GuideSnapshot } from "../shared/guide.ts";
import { fetchText } from "./fetchText.ts";

const SHEET_CSV = "https://docs.google.com/spreadsheets/d/1obl0Z1ZGjExV_qn73PW0KU8vTSyRXz6Ts9mKuCO-45Q/gviz/tq?tqx=out:csv&headers=0&gid=2007866856";

export async function fetchGuides(): Promise<GuideSnapshot> {
  const rows: string[][] = parse(await fetchText(SHEET_CSV), { relax_column_count: true });
  return { ...parseGuideRows(rows), fetchedAt: new Date().toISOString() };
}
