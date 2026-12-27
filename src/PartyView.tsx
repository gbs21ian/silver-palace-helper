import { useMemo, useState } from "react";
import { CHARACTERS, getCharacter } from "../shared/characters.ts";
import { recommendParties, scoreParty, type PartyContext, type PartyScore, type TeamMatch } from "../shared/party.ts";
import { TEAM_RANKINGS } from "../shared/teams.ts";
import { Portrait } from "./Portrait.tsx";

function MatchLine({ match }: { match: TeamMatch }) {
  return (
    <p className="hint">
      <a href={TEAM_RANKINGS[match.dealer]!.url} target="_blank" rel="noreferrer">{getCharacter(match.dealer).name} 파티 순위 {match.rank}위</a>
      {match.isExact ? `와 같은 조합 (상대 DPS ${match.team.dps})` : `에서 한 명이 다른 조합 (원래 조합: ${match.team.members.map((id) => getCharacter(id).name).join(", ")})`}
    </p>
  );
}

function ScoreDetails({ score }: { score: PartyScore }) {
  return (
    <>
      <p className="scoreline"><b>{score.total}점</b> 육성 {score.growth}/50, 파티 순위표 {score.ranking}/30, 커뮤니티 {score.community}/20
        {!score.hasBreaker && <em> 제압 없음</em>}{!score.hasHealer && <em> 힐러 없음</em>}
      </p>
      {score.match ? <MatchLine match={score.match} /> : <p className="hint">순위표에 비슷한 조합이 없습니다.</p>}
    </>
  );
}

type PartyViewProps = { context: PartyContext; party: (string | null)[]; onChange: (party: (string | null)[]) => void };

function ManualParty({ context, party, onChange }: PartyViewProps) {
  const owned = CHARACTERS.filter((c) => context.roster[c.id]);
  const members = party.filter((id) => id !== null);
  const isFull = members.length === party.length;
  const removeMember = (index: number) => onChange(party.map((id, i) => (i === index ? null : id)));
  const addMember = (added: string) => onChange(party.map((id, i) => (i === party.indexOf(null) ? added : id)));
  return (
    <section>
      <h2>직접 짜기</h2>
      <p className="hint">아래에서 캐릭터를 눌러 넣고, 자리의 캐릭터를 눌러 뺍니다.</p>
      <div className="slots">
        {party.map((id, index) => id === null ? <span key={index} className="slot">빈 자리</span>
          : <button key={index} className="slot" aria-label={`${getCharacter(id).name} 빼기`} onClick={() => removeMember(index)}><Portrait id={id} /><b>{getCharacter(id).name}</b><small>{context.guides[id]!.role}</small></button>)}
      </div>
      {isFull ? <ScoreDetails score={scoreParty(members, context)} /> : <p className="hint">네 자리를 모두 채우면 점수가 나옵니다.</p>}
      <div className="bench">
        {owned.map((c) => <button key={c.id} className="tile" data-owned disabled={isFull || party.includes(c.id)} onClick={() => addMember(c.id)}><Portrait id={c.id} /><b>{c.name}</b><small>{context.guides[c.id]!.role}</small></button>)}
      </div>
    </section>
  );
}

export function PartyView({ context, party, onChange }: PartyViewProps) {
  const { roster, guides, report } = context;
  const [requireHealer, setRequireHealer] = useState(false);
  const recommended = useMemo(() => recommendParties({ roster, guides, report }, requireHealer), [roster, guides, report, requireHealer]);
  return (
    <>
      <section>
        <h2>자동 추천</h2>
        <p className="hint">보유한 딜러마다 가장 점수가 높은 파티입니다. 순위표의 DPS는 작성자의 추정값이며, 같은 딜러의 1위 파티를 100으로 둔 값입니다.</p>
        <label className="check"><input type="checkbox" checked={requireHealer} onChange={(e) => setRequireHealer(e.target.checked)} />힐러가 있는 파티만 보기</label>
        {recommended.length === 0 && <p className="empty">추천하려면 딜러 1명과 다른 역할 3명이 필요합니다. '내 캐릭터'에서 보유 캐릭터를 등록하세요.</p>}
        {recommended.map((score) => (
          <article key={score.members.join()}>
            <div className="lineup">{score.members.map((id) => <span key={id}><Portrait id={id} /><b>{getCharacter(id).name}</b><small>{guides[id]!.role}</small></span>)}</div>
            <ScoreDetails score={score} />
            <button onClick={() => onChange(score.members)}>직접 짜기로 가져오기</button>
          </article>
        ))}
      </section>
      <ManualParty context={context} party={party} onChange={onChange} />
    </>
  );
}
