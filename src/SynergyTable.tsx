import type { GuideBook } from "../shared/guide.ts";
import { DEALERS, TEAM_COUNT, buildSynergyTable } from "../shared/teams.ts";
import { CharacterLink } from "./CharacterLink.tsx";

export function SynergyTable({ guides }: { guides: GuideBook }) {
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
