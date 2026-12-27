import { useState } from "react";
import { getCharacter } from "../shared/characters.ts";
import { MIN_JUDGED_POSTS, type CommunityReport, type Opinion, type Tier } from "../shared/community.ts";
import { ROLES, type GuideBook, type Role } from "../shared/guide.ts";
import { DEALERS, TEAM_COUNT, buildSynergyTable } from "../shared/teams.ts";
import { TIER_LISTS, buildTierConsensus } from "../shared/tierLists.ts";
import { CharacterLink } from "./CharacterLink.tsx";
import { Portrait } from "./Portrait.tsx";

const TIERS: Tier[] = ["S", "A", "B", "C"];

function Evidence({ opinion }: { opinion: Opinion }) {
  return (
    <section>
      <h3>{getCharacter(opinion.id).name} 평가 글 {opinion.evidence.length}개</h3>
      <ul className="posts">{opinion.evidence.slice(0, 20).map((p) => <li key={p.source + p.id}><a href={p.url} target="_blank" rel="noreferrer">{p.title}</a> <small>{p.source}, 추천 {p.votes}</small><p><b>{p.rating}</b> “{p.quote}”</p></li>)}</ul>
    </section>
  );
}

function ConsensusTable({ guides }: { guides: GuideBook }) {
  const [role, setRole] = useState<Role | null>(null);
  const rows = buildTierConsensus().filter(({ id }) => role === null || guides[id]!.role === role);
  return (
    <section>
      <h2>사이트별 티어 비교</h2>
      <p className="hint">공개된 1.0 티어표 {TIER_LISTS.length}개를 옮겨 적었습니다. 종합은 각 표에서의 위치를 평균 낸 값으로, 100에 가까울수록 모든 표에서 위쪽입니다. 출시 전인 붉은 장미는 뺐습니다.</p>
      <div className="filters" role="group" aria-label="역할">{ROLES.map((name) => <button key={name} aria-pressed={role === name} onClick={() => setRole(role === name ? null : name)}>{name}</button>)}</div>
      <div className="scroll">
        <table className="synergy">
          <thead><tr><th scope="col">캐릭터</th><th scope="col">종합</th>{TIER_LISTS.map(({ site, url, date }) => <th key={site} scope="col"><a href={url} target="_blank" rel="noreferrer">{site}</a><small>{date}</small></th>)}</tr></thead>
          <tbody>{rows.map(({ id, grades, score }) => (
            <tr key={id}>
              <th scope="row"><CharacterLink id={id} note={guides[id]!.role} /></th>
              <td className="heat" style={{ "--heat": `${score * 0.4}%` } as React.CSSProperties}>{score}</td>
              {grades.map((grade, i) => <td key={TIER_LISTS[i]!.site}>{grade}</td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}

function SynergyTable({ guides }: { guides: GuideBook }) {
  return (
    <section>
      <h2>딜러별 궁합</h2>
      <p className="hint">아카 도감 1.0의 파티 순위 {TEAM_COUNT}개에서, 그 딜러와 함께 들어간 가장 좋은 파티의 상대 DPS입니다. 같은 딜러의 1위 파티가 100이라서 세로로만 비교할 수 있습니다. 채용은 순위에 든 파티 수입니다.</p>
      <div className="scroll">
        <table className="synergy">
          <thead><tr><th scope="col">캐릭터</th><th scope="col">채용</th>{DEALERS.map((id) => <th key={id} scope="col"><CharacterLink id={id} /></th>)}</tr></thead>
          <tbody>
            {buildSynergyTable().map(({ id, count, best }) => (
              <tr key={id}>
                <th scope="row"><CharacterLink id={id} note={guides[id]!.role} /></th><td><b>{count}</b></td>
                {best.map((dps, i) => dps === null ? <td key={DEALERS[i]} className="none">없음</td> : <td key={DEALERS[i]} className="heat" style={{ "--heat": `${dps * 0.4}%` } as React.CSSProperties}>{dps}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function OpinionTiers({ guides, report }: { guides: GuideBook; report: CommunityReport }) {
  const [selected, setSelected] = useState<string | null>(null);
  const judged = Object.values(report.opinions).filter((o) => o.tier !== null).sort((a, b) => b.score - a.score);
  return (
    <section>
      <h2>커뮤니티 여론 티어</h2>
      <p className="hint">디시 개념글과 아카 정보/공략 글을 AI가 읽고 뽑은 성능 평가를 추천 수로 가중해 평균 낸 값입니다. 평가 글이 {MIN_JUDGED_POSTS}개 이상인 캐릭터만 나옵니다.</p>
      {judged.length === 0 ? <p className="empty">아직 평가 글이 {MIN_JUDGED_POSTS}개 이상 모인 캐릭터가 없습니다.</p> : (
        <div className="scroll">
          <table className="tiers">
            <thead><tr><th scope="col">티어</th>{ROLES.map((role) => <th key={role} scope="col">{role}</th>)}</tr></thead>
            <tbody>{TIERS.map((tier) => (
              <tr key={tier}><th scope="row">{tier}</th>{ROLES.map((role) => <td key={role}>{judged.filter((o) => o.tier === tier && guides[o.id]!.role === role).map((o) => (
                <button key={o.id} className="tile" aria-pressed={selected === o.id} onClick={() => setSelected(o.id)}><Portrait id={o.id} /><b>{getCharacter(o.id).name}</b><small>평가 {o.evidence.length}</small></button>
              ))}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {selected && <Evidence opinion={report.opinions[selected]!} />}
    </section>
  );
}

export function TierView({ guides, report }: { guides: GuideBook; report: CommunityReport }) {
  return <><ConsensusTable guides={guides} /><SynergyTable guides={guides} /><OpinionTiers guides={guides} report={report} /></>;
}
