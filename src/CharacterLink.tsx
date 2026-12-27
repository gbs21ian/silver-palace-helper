import type { ReactNode } from "react";
import { getCharacter } from "../shared/characters.ts";
import { Portrait } from "./Portrait.tsx";
import { makeHash } from "./route.ts";

type CharacterLinkProps = { id: string; note?: ReactNode; isOwned?: boolean; isCurrent?: boolean };

/** 누르면 그 캐릭터의 육성 화면으로 가는 초상 */
export function CharacterLink({ id, note, isOwned = true, isCurrent = false }: CharacterLinkProps) {
  return (
    <a className="tile" href={makeHash({ tab: "character", id })} data-owned={isOwned} aria-current={isCurrent ? "true" : undefined}>
      <Portrait id={id} /><b>{getCharacter(id).name}</b>{note !== undefined && <small>{note}</small>}
    </a>
  );
}
