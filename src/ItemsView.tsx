import { useState } from "react";
import type { GuideBook } from "../shared/guide.ts";
import { listItemUsage, type ItemKind } from "../shared/items.ts";
import type { Roster } from "../shared/growth.ts";
import { CharacterLink } from "./CharacterLink.tsx";

const KINDS: [ItemKind, string][] = [["motives", "동기"], ["epiphanies", "깨달음"], ["gearSets", "장비 세트"]];

export function ItemsView({ guides, roster }: { guides: GuideBook; roster: Roster }) {
  const [kind, setKind] = useState<ItemKind>("motives");
  const usage = listItemUsage(kind, guides);
  const unused = usage.filter((u) => u.users.length === 0);
  return (
    <>
      <h2>아이템으로 찾기</h2>
      <p className="hint">가진 동기, 깨달음, 장비를 누구에게 주면 되는지 찾습니다. 이잘키 시트에서 추천한 캐릭터만 나옵니다.</p>
      <div className="filters" role="group" aria-label="아이템 종류">{KINDS.map(([key, label]) => <button key={key} aria-pressed={kind === key} onClick={() => setKind(key)}>{label}</button>)}</div>
      <ul className="catalog" data-kind={kind}>
        {usage.filter((u) => u.users.length > 0).map(({ item, users }) => (
          <li key={item.image}>
            <img src={item.image} alt="" loading="lazy" />
            <div><h3>{item.names[0]}</h3><div className="users">{users.map(({ id, isSignature }) => <CharacterLink key={id} id={id} isOwned={roster[id] !== undefined} note={isSignature ? "전용" : undefined} />)}</div></div>
          </li>
        ))}
      </ul>
      {unused.length > 0 && <p className="hint">추천하는 캐릭터가 없는 아이템: {unused.map((u) => u.item.names[0]).join(", ")}</p>}
    </>
  );
}
