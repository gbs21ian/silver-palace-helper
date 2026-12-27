import { getCharacter } from "../shared/characters.ts";
import type { PartyContext } from "../shared/party.ts";
import type { RankedEntry } from "../shared/teams.ts";
import { Lineup } from "./Lineup.tsx";

type RankedTeamsProps = { entries: RankedEntry[]; context: Pick<PartyContext, "roster" | "guides">; onPick: (members: string[]) => void };

export function RankedTeams({ entries, context, onPick }: RankedTeamsProps) {
  return (
    <div className="teams">
      {entries.map(({ dealer, rank, url, team }) => (
        <article key={team.members.join()}>
          <Lineup members={team.members} context={context} />
          <div>
            <p className="scoreline"><b>{rank}위</b><a href={url} target="_blank" rel="noreferrer">{getCharacter(dealer).name} 파티 순위</a></p>
            <p className="dps"><meter min={0} max={100} value={team.dps} aria-label="상대 DPS" /> 상대 DPS {team.dps}</p>
            <p className="hint">보유 {team.members.filter((id) => context.roster[id]).length}/{team.members.length}명</p>
          </div>
          <button className="key" onClick={() => onPick(team.members)}>직접 짜기로 가져오기</button>
        </article>
      ))}
    </div>
  );
}
