import { getCharacter } from "../shared/characters.ts";

/** 이름을 옆에 함께 적는 자리에서만 쓰므로 대체 문구는 비워 둔다. */
export function Portrait({ id }: { id: string }) {
  return <span className="portrait" data-element={getCharacter(id).element}><img src={`images/characters/${id}.webp`} alt="" width="140" height="140" /></span>;
}
