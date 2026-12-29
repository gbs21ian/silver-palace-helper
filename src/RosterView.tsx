import { getCharacter } from "../shared/characters.ts";
import { MAX_BREAKTHROUGH, MAX_SKILL, NEW_GROWTH, calculateGrowth, listNextSteps, type Growth, type Roster } from "../shared/growth.ts";
import { SKILL_NAMES, type Guide, type GuideBook } from "../shared/guide.ts";
import { listRankedTeams } from "../shared/teams.ts";
import { CharacterStrip } from "./CharacterStrip.tsx";
import { Figure } from "./Figure.tsx";
import { EquipPanel, LevelPanel, SkillPanel } from "./GrowthPanel.tsx";
import { Icon } from "./Icon.tsx";
import { ItemList } from "./ItemList.tsx";
import { PartyNote } from "./PartyNote.tsx";
import type { PickTarget } from "./PickButton.tsx";
import { RankedTeams } from "./RankedTeams.tsx";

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
    ["옵션 우선순위", guide.substats], ["리액터", guide.reactor], ["치명타 계산", guide.critNote], ["참고", guide.note],
  ];
  return <dl>{rows.filter(([, text]) => text !== "").map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>;
}

function SkillTargets({ guide, growth }: { guide: Guide; growth: Growth | undefined }) {
  return (
    <>
      <ul className="skills">{SKILL_NAMES.map((name, i) => (
        <li key={name}><span>{name}</span><b>{growth ? `${growth.skills[i]} / ${guide.skillTargets[i]}` : guide.skillTargets[i]}</b>
          <meter min={0} max={MAX_SKILL} value={guide.skillTargets[i]} aria-label={`${name} 목표`} /></li>
      ))}</ul>
      {guide.skillNote && <p className="note">{guide.skillNote}</p>}
    </>
  );
}

function BreakthroughPips({ guide, growth }: { guide: Guide; growth: Growth | undefined }) {
  return (
    <>
      <ol className="cores">{Array.from({ length: MAX_BREAKTHROUGH }, (_, i) => i + 1).map((n) => (
        <li key={n} data-core={guide.coreBreakthroughs.includes(n)} data-done={growth !== undefined && growth.breakthrough >= n}>{n}돌</li>
      ))}</ol>
      <p className="note">굵은 테두리가 핵심 돌파입니다.{growth && " 채워진 칸은 이미 돌파했습니다."}</p>
    </>
  );
}

function NamePlate({ id, style }: { id: string; style: string }) {
  const { name, element, rarity } = getCharacter(id);
  return (
    <div className="plate">
      <Icon name={element} />
      <div><h2>{name}</h2><p><span className="stars" role="img" aria-label={`${rarity}성`} style={{ width: `${rarity * 1.25}em` }} />{element}</p></div>
      <p className="style">{style}</p>
    </div>
  );
}

type RosterViewProps = { selected: string; guides: GuideBook; roster: Roster; onChange: (roster: Roster) => void; target: PickTarget };

export function RosterView({ selected, guides, roster, onChange, target }: RosterViewProps) {
  const guide = guides[selected]!;
  const growth = roster[selected];
  const teams = listRankedTeams().filter((entry) => entry.team.members.includes(selected));
  const changeGrowth = (next: Growth) => onChange({ ...roster, [selected]: next });
  const removeSelected = () => onChange(Object.fromEntries(Object.entries(roster).filter(([id]) => id !== selected)));
  const steps = growth ? listNextSteps(growth, guide) : [];

  return (
    <>
      <CharacterStrip guides={guides} roster={roster} selected={selected} />
      <section className="stage" data-element={getCharacter(selected).element}>
        <Figure key={selected} id={selected} />
        <div className="info">
          {growth && <LevelPanel growth={growth} guide={guide} onChange={changeGrowth} />}
          <NamePlate id={selected} style={guide.style} />
          {growth && <SkillPanel growth={growth} onChange={changeGrowth} />}
        </div>
        <div className="gearing">
          {growth ? <>
            <EquipPanel growth={growth} guide={guide} onChange={changeGrowth} />
            <p className="total"><span>육성도</span><b>{calculateGrowth(growth, guide)}<small>%</small></b></p>
            <button className="key" onClick={removeSelected}>보유 해제</button>
          </> : <>
            <p className="invite">보유 캐릭터로 등록하면 육성 상황을 적고 다음에 할 일을 볼 수 있습니다.</p>
            <button className="key primary" onClick={() => changeGrowth(NEW_GROWTH)}>보유 캐릭터로 등록</button>
          </>}
        </div>
      </section>
      <div className="detail">
        {growth && <>
          <h2>다음에 할 일</h2>
          {steps.length === 0 ? <p>시트 기준 목표를 모두 채웠습니다.</p>
            : <ol className="steps">{steps.map((s) => <li key={s.title}><b>{s.title}</b>{s.detail && <p>{s.detail}</p>}</li>)}</ol>}
        </>}
        <h2>추천 세팅</h2>
        <RecommendedItems guide={guide} />
        <div className="targets">
          <section><h3>스킬 목표 레벨</h3><SkillTargets guide={guide} growth={growth} /></section>
          <section><h3>핵심 돌파</h3><BreakthroughPips guide={guide} growth={growth} /></section>
        </div>
        <GuideDetails guide={guide} />
        <h2>추천 파티</h2>
        <PartyNote id={selected} note={guide.partyNote} roster={roster} />
        {teams.length > 0 && <><h2>순위에 든 파티</h2><RankedTeams entries={teams} context={{ guides, roster }} target={target} /></>}
      </div>
    </>
  );
}
