import { ROLES, type GuideBook } from "../shared/guide.ts";
import type { Roster } from "../shared/growth.ts";
import { TIERS, TIER_LISTS, buildTierConsensus } from "../shared/tierLists.ts";
import { CharacterLink } from "./CharacterLink.tsx";

export function TierView({ guides, roster }: { guides: GuideBook; roster: Roster }) {
  const consensus = buildTierConsensus();
  return (
    <section>
      <h2>1.0 티어표</h2>
      <p className="hint">공개된 티어표 {TIER_LISTS.length}개에서의 위치를 평균 내 하나로 합쳤습니다. 숫자가 100에 가까울수록 모든 표에서 위쪽입니다. 출시 전인 붉은 장미는 뺐습니다.</p>
      <div className="scroll">
        <table className="tiers">
          <thead><tr><th scope="col">티어</th>{ROLES.map((role) => <th key={role} scope="col">{role}</th>)}</tr></thead>
          <tbody>{TIERS.map((tier) => (
            <tr key={tier}><th scope="row">{tier}</th>{ROLES.map((role) => <td key={role} data-role={role}>{consensus.filter((c) => c.tier === tier && guides[c.id]!.role === role).map(({ id, score }) => (
              <CharacterLink key={id} id={id} isOwned={roster[id] !== undefined} note={score} />
            ))}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
      <p className="hint">출처: {TIER_LISTS.map(({ site, url, date }, i) => <span key={site}>{i > 0 && ", "}<a href={url} target="_blank" rel="noreferrer">{site}</a> ({date})</span>)}</p>
    </section>
  );
}
