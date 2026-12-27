import { useState } from "react";
import { CHARACTERS, getCharacter } from "../shared/characters.ts";
import { GEAR_SLOTS, MAX_BREAKTHROUGH, MAX_LEVEL, MAX_SKILL, NEW_GROWTH, calculateGrowth, listNextSteps, type Growth, type Roster } from "../shared/growth.ts";
import { ROLES, SKILL_NAMES, type Guide, type GuideBook, type SkillLevels } from "../shared/guide.ts";
import { findItems, findSignatureMotive, type ItemKind } from "../shared/items.ts";
import { ItemList } from "./ItemList.tsx";
import { Portrait } from "./Portrait.tsx";

type NumberFieldProps = { label: string; value: number; min: number; max: number; onChange: (value: number) => void };

function NumberField({ label, value, min, max, onChange }: NumberFieldProps) {
  const commit = (text: string) => {
    const next = Number(text);
    if (text !== "" && Number.isInteger(next) && next >= min && next <= max) onChange(next);
  };
  return (
    <label className="number">{label}
      <input key={value} type="number" min={min} max={max} defaultValue={value} onChange={(e) => commit(e.target.value)} onBlur={(e) => { e.target.value = String(value); }} />
      <small>/{max}</small>
    </label>
  );
}

type ItemToggleProps = { label: string; kind: ItemKind; text: string; checked: boolean; onChange: (checked: boolean) => void };

function ItemToggle({ label, kind, text, checked, onChange }: ItemToggleProps) {
  return (
    <label className="toggle" data-kind={kind}>
      {findItems(kind, text).slice(0, 1).map((item) => <img key={item.image} src={item.image} alt="" />)}
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}
    </label>
  );
}

function GrowthForm({ growth, guide, onChange }: { growth: Growth; guide: Guide; onChange: (growth: Growth) => void }) {
  const changeSkill = (index: number, level: number) => onChange({ ...growth, skills: growth.skills.map((v, i) => (i === index ? level : v)) as SkillLevels });
  return (
    <div className="growth" role="group" aria-label="현재 육성 상황">
      <NumberField label="레벨" value={growth.level} min={1} max={MAX_LEVEL} onChange={(level) => onChange({ ...growth, level })} />
      <NumberField label="돌파" value={growth.breakthrough} min={0} max={MAX_BREAKTHROUGH} onChange={(breakthrough) => onChange({ ...growth, breakthrough })} />
      <NumberField label="세트 부위" value={growth.setPieces} min={0} max={GEAR_SLOTS} onChange={(setPieces) => onChange({ ...growth, setPieces })} />
      {SKILL_NAMES.map((name, i) => <NumberField key={name} label={name} value={growth.skills[i]!} min={1} max={MAX_SKILL} onChange={(level) => changeSkill(i, level)} />)}
      <ItemToggle label="추천 동기 장착" kind="motives" text={guide.motives} checked={growth.hasMotive} onChange={(hasMotive) => onChange({ ...growth, hasMotive })} />
      <ItemToggle label="추천 깨달음 장착" kind="epiphanies" text={guide.epiphany} checked={growth.hasEpiphany} onChange={(hasEpiphany) => onChange({ ...growth, hasEpiphany })} />
    </div>
  );
}

function SignatureArt({ guide }: { guide: Guide }) {
  const motive = findSignatureMotive(guide.motives);
  return motive && <figure><img src={motive.image} alt="" /><figcaption>전용 동기<b>{motive.names[0]}</b></figcaption></figure>;
}

function RecommendedItems({ guide }: { guide: Guide }) {
  return (
    <div className="loadout">
      <section><h3>동기</h3><ItemList kind="motives" text={guide.motives} /></section>
      <section><h3>깨달음</h3><ItemList kind="epiphanies" text={guide.epiphany} /></section>
      <section><h3>장비 세트</h3><ItemList kind="gearSets" text={guide.gearSet} /></section>
    </div>
  );
}

function GuideDetails({ guide }: { guide: Guide }) {
  const rows: [string, string][] = [
    ["옵션 우선순위", guide.substats], ["리액터", guide.reactor], ["추천 파티", guide.partyNote], ["치명타 계산", guide.critNote], ["참고", guide.note],
  ];
  return <dl>{rows.filter(([, text]) => text !== "").map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>;
}

type RosterViewProps = { guides: GuideBook; roster: Roster; onChange: (roster: Roster) => void };

export function RosterView({ guides, roster, onChange }: RosterViewProps) {
  const [selected, setSelected] = useState(CHARACTERS[0]!.id);
  const guide = guides[selected]!;
  const growth = roster[selected];
  const { name, element, rarity } = getCharacter(selected);
  const removeSelected = () => onChange(Object.fromEntries(Object.entries(roster).filter(([id]) => id !== selected)));
  const steps = growth ? listNextSteps(growth, guide) : [];

  return (
    <div className="split">
      <section className="list" aria-label="캐릭터 목록">
        {ROLES.map((role) => (
          <div key={role}>
            <h2>{role}</h2>
            <div className="tiles">
              {CHARACTERS.filter((c) => guides[c.id]!.role === role).map((c) => (
                <button key={c.id} className="tile" data-owned={roster[c.id] !== undefined} aria-pressed={selected === c.id} onClick={() => setSelected(c.id)}>
                  <Portrait id={c.id} /><b>{c.name}</b><small>{roster[c.id] ? `${calculateGrowth(roster[c.id]!, guides[c.id]!)}%` : "미보유"}</small>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
      <section className="detail">
        <div className="stage" data-element={element}>
          <div className="who"><Portrait id={selected} /><div><h2>{name}</h2><p>{element} {rarity}성, {guide.style}</p></div></div>
          <SignatureArt guide={guide} />
          {growth ? <GrowthForm key={selected} growth={growth} guide={guide} onChange={(next) => onChange({ ...roster, [selected]: next })} />
            : <p className="invite">보유 캐릭터로 등록하면 육성 상황을 적고 다음에 할 일을 볼 수 있습니다.</p>}
          <div className="actions">
            {growth ? <><strong>육성도 {calculateGrowth(growth, guide)}%</strong><button onClick={removeSelected}>보유 해제</button></>
              : <button className="primary" onClick={() => onChange({ ...roster, [selected]: NEW_GROWTH })}>보유 캐릭터로 등록</button>}
          </div>
        </div>
        {growth && <>
          <h2>다음에 할 일</h2>
          {steps.length === 0 ? <p>시트 기준 목표를 모두 채웠습니다.</p>
            : <ol>{steps.map((s) => <li key={s.title}><b>{s.title}</b>{s.detail && <p>{s.detail}</p>}</li>)}</ol>}
        </>}
        <h2>추천 세팅</h2>
        <RecommendedItems guide={guide} />
        <GuideDetails guide={guide} />
      </section>
    </div>
  );
}
