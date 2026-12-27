import { useMemo, useState } from "react";
import { CHARACTERS, ELEMENTS, getCharacter } from "../shared/characters.ts";
import { ROLES } from "../shared/guide.ts";
import { calculateMemberGrowth, findNextInvestment, recommendParties, scoreParty, type PartyContext, type PartyScore, type TeamMatch } from "../shared/party.ts";
import { DEALERS, TEAM_RANKINGS, listRankedTeams } from "../shared/teams.ts";
import { Figure } from "./Figure.tsx";
import { Icon } from "./Icon.tsx";
import { Lineup } from "./Lineup.tsx";
import { Portrait } from "./Portrait.tsx";
import { RankedTeams } from "./RankedTeams.tsx";
import { makeHash } from "./route.ts";
import { SynergyTable } from "./SynergyTable.tsx";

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
      <p className="scoreline"><b>{score.total}점</b> 육성 {score.growth}/60, 파티 순위표 {score.ranking}/40
        {!score.hasBreaker && <em> 제압 없음</em>}{!score.hasHealer && <em> 힐러 없음</em>}
      </p>
      {score.match ? <MatchLine match={score.match} /> : <p className="hint">순위표에 비슷한 조합이 없습니다.</p>}
    </>
  );
}

function PartySummary({ members, guides }: { members: string[]; guides: PartyContext["guides"] }) {
  const elements = ELEMENTS.map((element) => ({ element, count: members.filter((id) => getCharacter(id).element === element).length })).filter((e) => e.count > 0);
  return (
    <dl className="summary">
      <div><dt>역할</dt><dd>{ROLES.map((role) => <span key={role} data-empty={!members.some((id) => guides[id]!.role === role)}>{role} {members.filter((id) => guides[id]!.role === role).length}</span>)}</dd></div>
      <div><dt>속성</dt><dd>{elements.map(({ element, count }) => <span key={element} className="element" data-element={element}><Icon name={element} />{element} {count}</span>)}</dd></div>
    </dl>
  );
}

function ShareButton({ members }: { members: string[] }) {
  const [message, setMessage] = useState("");
  const copyLink = () => navigator.clipboard.writeText(new URL(makeHash({ tab: "party", shared: members }), location.href).href)
    .then(() => setMessage("링크를 복사했습니다."), (error: Error) => setMessage(`링크를 복사하지 못했습니다: ${error.message}`));
  return <p className="share"><button className="key" onClick={copyLink}>파티 링크 복사</button> <span role="status">{message}</span></p>;
}

function InvestmentHint({ members, context }: { members: string[]; context: PartyContext }) {
  const id = findNextInvestment(members, context);
  return id && <p className="hint">먼저 키울 캐릭터: <a href={makeHash({ tab: "character", id })}>{getCharacter(id).name}</a></p>;
}

type ManualPartyProps = { context: PartyContext; party: (string | null)[]; onChange: (party: (string | null)[]) => void };

function ManualParty({ context, party, onChange }: ManualPartyProps) {
  const { roster, guides } = context;
  const members = party.filter((id) => id !== null);
  const isFull = members.length === party.length;
  const removeMember = (index: number) => onChange(party.map((id, i) => (i === index ? null : id)));
  const addMember = (added: string) => onChange(party.map((id, i) => (i === party.indexOf(null) ? added : id)));
  const candidates = ROLES.flatMap((role) => CHARACTERS.filter((c) => guides[c.id]!.role === role));
  return (
    <section>
      <h2>직접 짜기</h2>
      <p className="hint">아래에서 캐릭터를 눌러 넣고, 자리의 캐릭터를 눌러 뺍니다. 미보유 캐릭터는 육성도 0%로 계산합니다.</p>
      <div className="builder">
        <div className="slots">
          {party.map((id, index) => id === null ? <span key={index} className="slot"><i aria-hidden="true" />빈 자리</span>
            : <button key={index} className="slot" data-element={getCharacter(id).element} data-owned={roster[id] !== undefined} aria-label={`${getCharacter(id).name} 빼기`} onClick={() => removeMember(index)}><Figure id={id} /><span className="tag"><Icon name={getCharacter(id).element} /><b>{getCharacter(id).name}</b><small>{guides[id]!.role} {roster[id] ? `${calculateMemberGrowth(id, context)}%` : "미보유"}</small></span></button>)}
        </div>
        <div>
          <PartySummary members={members} guides={guides} />
          {isFull ? <><ScoreDetails score={scoreParty(members, context)} /><InvestmentHint members={members} context={context} /><ShareButton members={members} /></>
            : <p className="hint">네 자리를 모두 채우면 점수와 공유 링크가 나옵니다.</p>}
        </div>
      </div>
      <div className="bench">
        {candidates.map((c) => <button key={c.id} className="tile" data-owned={roster[c.id] !== undefined} disabled={isFull || party.includes(c.id)} onClick={() => addMember(c.id)}><Portrait id={c.id} /><b>{c.name}</b><small>{guides[c.id]!.role}</small></button>)}
      </div>
    </section>
  );
}

function SharedParty({ members, context, onPick }: { members: string[]; context: PartyContext; onPick: (members: string[]) => void }) {
  return (
    <section>
      <h2>공유받은 파티</h2>
      <p className="hint">점수는 내 육성 상황으로 계산합니다.</p>
      <article><Lineup members={members} context={context} /><div><ScoreDetails score={scoreParty(members, context)} /></div><button className="key" onClick={() => onPick(members)}>직접 짜기로 가져오기</button></article>
    </section>
  );
}

function RankingSection({ context, onPick }: { context: PartyContext; onPick: (members: string[]) => void }) {
  const [dealer, setDealer] = useState(DEALERS[0]!);
  return (
    <section>
      <h2>딜러별 파티 순위</h2>
      <p className="hint">아카 도감 1.0의 순위입니다. 상대 DPS는 작성자의 추정값이며, 같은 딜러의 1위 파티를 100으로 둔 값입니다.</p>
      <div className="bench" role="group" aria-label="딜러">{DEALERS.map((id) => <button key={id} className="tile" aria-pressed={dealer === id} onClick={() => setDealer(id)}><Portrait id={id} /><b>{getCharacter(id).name}</b></button>)}</div>
      <RankedTeams entries={listRankedTeams().filter((entry) => entry.dealer === dealer)} context={context} onPick={onPick} />
    </section>
  );
}

type PartyViewProps = ManualPartyProps & { shared: string[] | null; onPickParty: (members: string[]) => void };

export function PartyView({ context, shared, party, onChange, onPickParty }: PartyViewProps) {
  const { roster, guides } = context;
  const [requireHealer, setRequireHealer] = useState(false);
  const recommended = useMemo(() => recommendParties({ roster, guides }, requireHealer), [roster, guides, requireHealer]);
  return (
    <>
      {shared && <SharedParty members={shared} context={context} onPick={onPickParty} />}
      <ManualParty context={context} party={party} onChange={onChange} />
      <section>
        <h2>자동 추천</h2>
        <p className="hint">보유한 딜러마다 가장 점수가 높은 파티입니다.</p>
        <label className="check"><input type="checkbox" checked={requireHealer} onChange={(e) => setRequireHealer(e.target.checked)} />힐러가 있는 파티만 보기</label>
        {recommended.length === 0 && <p className="empty">추천하려면 딜러 1명과 다른 역할 3명이 필요합니다. '내 캐릭터'에서 보유 캐릭터를 등록하세요.</p>}
        <div className="teams">{recommended.map((score) => (
          <article key={score.members.join()}>
            <Lineup members={score.members} context={context} />
            <div><ScoreDetails score={score} /><InvestmentHint members={score.members} context={context} /></div>
            <button className="key" onClick={() => onPickParty(score.members)}>직접 짜기로 가져오기</button>
          </article>
        ))}</div>
      </section>
      <RankingSection context={context} onPick={onPickParty} />
      <SynergyTable guides={guides} />
    </>
  );
}
