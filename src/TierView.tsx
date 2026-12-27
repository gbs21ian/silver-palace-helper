import { useState } from "react";
import { getCharacter } from "../shared/characters.ts";
import { MIN_JUDGED_POSTS, type CommunityReport, type Opinion, type Tier } from "../shared/community.ts";
import type { GuideBook } from "../shared/guide.ts";
import { TEAM_COUNT, countTeamUsage } from "../shared/teams.ts";
import { Badge } from "./Badge.tsx";
import { Portrait } from "./Portrait.tsx";

const TIERS: (Tier | null)[] = ["S", "A", "B", "C", null];

function Evidence({ opinion }: { opinion: Opinion }) {
  return (
    <section>
      <h2>{getCharacter(opinion.id).name} 평가 글 {opinion.evidence.length}개</h2>
      <ul className="posts">{opinion.evidence.slice(0, 20).map((p) => <li key={p.source + p.id}><a href={p.url} target="_blank" rel="noreferrer">{p.title}</a> <small>{p.source}, 추천 {p.votes}</small><p><b>{p.rating}</b> “{p.quote}”</p></li>)}</ul>
    </section>
  );
}

function UsageTable() {
  return (
    <section>
      <h2>파티 채용 횟수</h2>
      <p className="hint">아카 도감 1.0의 딜러별 파티 순위 {TEAM_COUNT}개 조합에 몇 번 들어갔는지 센 값입니다. 딜러는 자기 순위표에만 나오므로 제외했습니다.</p>
      <ul className="usage">{countTeamUsage().map(({ id, count }) => <li key={id}><Badge id={id} /><meter min={0} max={TEAM_COUNT} value={count} aria-label="채용 횟수" /><b>{count}</b></li>)}</ul>
    </section>
  );
}

export function TierView({ guides, report }: { guides: GuideBook; report: CommunityReport }) {
  const [selected, setSelected] = useState<string | null>(null);
  const opinions = Object.values(report.opinions).sort((a, b) => b.score - a.score);
  return (
    <>
      <h2>커뮤니티 여론 티어</h2>
      <p className="hint">디시 개념글과 아카 정보/공략 글을 AI가 읽고 뽑은 성능 평가를 추천 수로 가중해 평균 낸 값입니다. 캐릭터를 누르면 근거 문장이 나옵니다. 평가 글이 {MIN_JUDGED_POSTS}개보다 적으면 보류합니다.</p>
      <div className="tiers">
        {TIERS.map((tier) => (
          <div key={tier} className="tier" data-tier={tier ?? "보류"}><h2>{tier ?? "보류"}</h2>
            <div className="members">{opinions.filter((o) => o.tier === tier).map((o) => (
              <button key={o.id} className="tile" data-owned aria-pressed={selected === o.id} onClick={() => setSelected(o.id)}><Portrait id={o.id} /><b>{getCharacter(o.id).name}</b><small>{guides[o.id]!.role}</small><small>언급 {o.mentionCount}</small></button>
            ))}</div>
          </div>
        ))}
      </div>
      {selected && <Evidence opinion={report.opinions[selected]!} />}
      <UsageTable />
    </>
  );
}
