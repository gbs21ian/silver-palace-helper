import { calculateMemberGrowth, type PartyContext } from "../shared/party.ts";
import { CharacterLink } from "./CharacterLink.tsx";

type LineupProps = { members: string[]; context: Pick<PartyContext, "roster" | "guides"> };

export function Lineup({ members, context }: LineupProps) {
  return (
    <div className="lineup">
      {members.map((id) => {
        const isOwned = context.roster[id] !== undefined;
        return <CharacterLink key={id} id={id} isOwned={isOwned} note={`${context.guides[id]!.role} ${isOwned ? `${calculateMemberGrowth(id, context)}%` : "미보유"}`} />;
      })}
    </div>
  );
}
