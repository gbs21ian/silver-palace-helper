import { parsePartyNote } from "../shared/partyNote.ts";
import type { PartyContext } from "../shared/party.ts";
import { CharacterLink } from "./CharacterLink.tsx";

/** 시트의 추천 파티 문구를 초상으로 바꾼다. 이름이 아닌 설명은 문구 그대로 남긴다. */
export function PartyNote({ id, note, roster }: { id: string; note: string; roster: PartyContext["roster"] }) {
  const lines = parsePartyNote(note);
  const slots = lines.filter((line) => line.kind === "slot");
  return (
    <>
      {slots.length > 0 && (
        <div className="partners">
          <div><CharacterLink id={id} isOwned={roster[id] !== undefined} /></div>
          {slots.map(({ picks, alternates }) => (
            <div key={picks[0]!.id}>
              {picks.map((c) => <CharacterLink key={c.id} id={c.id} isOwned={roster[c.id] !== undefined} />)}
              {alternates.length > 0 && <div className="alternates"><small>대체</small>{alternates.map((c) => <CharacterLink key={c.id} id={c.id} isOwned={roster[c.id] !== undefined} />)}</div>}
            </div>
          ))}
        </div>
      )}
      {lines.map((line, i) => line.kind === "text" && (
        <div key={i} className="mention"><p>{line.text}</p>{line.mentioned.map((c) => <CharacterLink key={c.id} id={c.id} isOwned={roster[c.id] !== undefined} />)}</div>
      ))}
    </>
  );
}
