import { useState } from "react";
import { CHARACTERS, ELEMENTS, type Character, type Element } from "../shared/characters.ts";
import { calculateGrowth, type Roster } from "../shared/growth.ts";
import { ROLES, type GuideBook } from "../shared/guide.ts";
import { CharacterLink } from "./CharacterLink.tsx";
import { Icon } from "./Icon.tsx";

type Filter = { text: string; element: Element | null; ownedOnly: boolean };

function FilterBar({ filter, onChange }: { filter: Filter; onChange: (filter: Filter) => void }) {
  return (
    <div className="filters">
      <input type="search" placeholder="이름 찾기" aria-label="이름 찾기" value={filter.text} onChange={(e) => onChange({ ...filter, text: e.target.value })} />
      <div className="elements" role="group" aria-label="속성">{ELEMENTS.map((element) => (
        <button key={element} data-element={element} aria-pressed={filter.element === element} onClick={() => onChange({ ...filter, element: filter.element === element ? null : element })}><Icon name={element} />{element}</button>
      ))}</div>
      <label className="check"><input type="checkbox" checked={filter.ownedOnly} onChange={(e) => onChange({ ...filter, ownedOnly: e.target.checked })} />보유만</label>
    </div>
  );
}

function matchFilter(character: Character, filter: Filter, roster: Roster): boolean {
  return [character.name, ...character.aliases].some((name) => name.includes(filter.text.trim()))
    && (filter.element === null || character.element === filter.element) && (!filter.ownedOnly || roster[character.id] !== undefined);
}

/** 게임 캐릭터 화면 위쪽의 초상 줄 */
export function CharacterStrip({ guides, roster, selected }: { guides: GuideBook; roster: Roster; selected: string }) {
  const [filter, setFilter] = useState<Filter>({ text: "", element: null, ownedOnly: false });
  const found = CHARACTERS.filter((c) => matchFilter(c, filter, roster));
  return (
    <>
      <FilterBar filter={filter} onChange={setFilter} />
      <section className="list" aria-label="캐릭터 목록">
        {found.length === 0 && <p className="hint">조건에 맞는 캐릭터가 없습니다.</p>}
        {ROLES.map((role) => ({ role, members: found.filter((c) => guides[c.id]!.role === role) })).filter((g) => g.members.length > 0).map(({ role, members }) => (
          <div key={role}>
            <h2>{role}</h2>
            <div className="tiles">{members.map((c) => (
              <CharacterLink key={c.id} id={c.id} isOwned={roster[c.id] !== undefined} isCurrent={selected === c.id} note={roster[c.id] ? `${calculateGrowth(roster[c.id]!, guides[c.id]!)}%` : "미보유"} />
            ))}</div>
          </div>
        ))}
      </section>
    </>
  );
}
