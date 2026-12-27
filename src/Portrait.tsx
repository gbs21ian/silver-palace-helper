import { getCharacter } from "../shared/characters.ts";
import { Icon } from "./Icon.tsx";

/** 이름을 옆에 함께 적는 자리에서만 쓰므로 대체 문구는 비워 둔다. 테두리는 등급, 오른쪽 아래 문양은 속성이다. */
export function Portrait({ id }: { id: string }) {
  const { element, rarity } = getCharacter(id);
  return (
    <span className="portrait" data-element={element} data-rarity={rarity}>
      <img src={`images/characters/${id}.webp`} alt="" width="230" height="230" /><span className="badge"><Icon name={element} /></span>
    </span>
  );
}
