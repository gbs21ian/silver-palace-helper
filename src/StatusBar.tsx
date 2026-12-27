import type { CommunitySnapshot, JudgeStatus } from "../shared/community.ts";
import type { GuideSnapshot } from "../shared/guide.ts";
import type { Loaded } from "./api.ts";

const SHEET_PAGE = "https://docs.google.com/spreadsheets/d/1obl0Z1ZGjExV_qn73PW0KU8vTSyRXz6Ts9mKuCO-45Q/htmlview";

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function JudgeLine({ judge }: { judge: JudgeStatus }) {
  const progress = `${judge.judgedCount}/${judge.targetCount}개 글`;
  return <li className={judge.error ? "bad" : ""}>AI 판정 {judge.error ?? progress}{judge.failedCount > 0 && `, 판정 불가 ${judge.failedCount}개`}</li>;
}

export function StatusBar({ guides, community }: { guides: Loaded<GuideSnapshot>; community: Loaded<CommunitySnapshot> }) {
  return (
    <ul className="status">
      <li className={guides.error ? "bad" : ""}>
        <a href={SHEET_PAGE} target="_blank" rel="noreferrer">이잘키 시트</a> {guides.error ?? (guides.data ? `${formatTime(guides.data.fetchedAt)} 확인` : "읽는 중")}
      </li>
      {community.error && <li className="bad">커뮤니티 {community.error}</li>}
      {community.data?.statuses.map((s) => (
        <li key={s.source} className={s.error ? "bad" : ""}>
          <a href={s.url} target="_blank" rel="noreferrer">{s.source}</a> {s.error ?? (s.collectedAt ? `${formatTime(s.collectedAt)} 수집, 글 ${s.postCount}개 중 본문 ${s.readCount}개` : "수집 중")}
        </li>
      ))}
      {community.data && <JudgeLine judge={community.data.judge} />}
    </ul>
  );
}
