import { getCharacter } from "../shared/characters.ts";
import { Portrait } from "./Portrait.tsx";

export function Badge({ id }: { id: string }) {
  const { name, element, rarity } = getCharacter(id);
  return <span className="badge"><Portrait id={id} /><span><b>{name}</b><small>{element} {rarity}성</small></span></span>;
}
