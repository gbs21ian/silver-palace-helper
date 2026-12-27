import { GEAR_SLOT_NAMES, MAX_BREAKTHROUGH, MAX_SKILL, countPieces, type GearPieces, type Growth } from "../shared/growth.ts";
import { SKILL_NAMES, type Guide, type SkillLevels } from "../shared/guide.ts";
import { findItems, listPieceImages, type ItemKind } from "../shared/items.ts";
import { Icon } from "./Icon.tsx";
import { LevelInput } from "./LevelInput.tsx";
import { Pips } from "./Pips.tsx";

type GrowthPanelProps = { growth: Growth; guide: Guide; onChange: (growth: Growth) => void };

export function LevelPanel({ growth, guide, onChange }: GrowthPanelProps) {
  return (
    <div className="levels">
      <Pips label="돌파" shape="diamond" min={0} max={MAX_BREAKTHROUGH} value={growth.breakthrough} cores={guide.coreBreakthroughs} onChange={(breakthrough) => onChange({ ...growth, breakthrough })} />
      <LevelInput level={growth.level} onChange={(level) => onChange({ ...growth, level })} />
    </div>
  );
}

export function SkillPanel({ growth, onChange }: Omit<GrowthPanelProps, "guide">) {
  const changeSkill = (index: number, level: number) => onChange({ ...growth, skills: growth.skills.map((v, i) => (i === index ? level : v)) as SkillLevels });
  return (
    <ul className="methods">
      {SKILL_NAMES.map((name, i) => (
        <li key={name}>
          <span className="orb"><Icon name={name} /></span><span>{name}</span><b>{growth.skills[i]}<small>/{MAX_SKILL}</small></b>
          <Pips label={name} shape="tick" min={1} max={MAX_SKILL} value={growth.skills[i]!} onChange={(level) => changeSkill(i, level)} />
        </li>
      ))}
    </ul>
  );
}

type EquipCardProps = { title: string; kind: ItemKind; text: string; isEquipped: boolean; onChange: (isEquipped: boolean) => void };

function EquipCard({ title, kind, text, isEquipped, onChange }: EquipCardProps) {
  const item = findItems(kind, text)[0];
  return (
    <label className="equip" data-kind={kind} data-on={isEquipped}>
      <input type="checkbox" checked={isEquipped} aria-label={`추천 ${title} 장착`} onChange={(e) => onChange(e.target.checked)} />
      <span className="frame">{item && <img src={item.image} alt="" />}</span>
      <small>{title}, {isEquipped ? "장착" : "미장착"}</small><b>{item ? item.names[0] : "시트 추천"}</b>
    </label>
  );
}

type PieceTogglesProps = { pieces: GearPieces; images: string[]; onChange: (pieces: GearPieces) => void };

function PieceToggles({ pieces, images, onChange }: PieceTogglesProps) {
  const togglePiece = (index: number) => onChange(pieces.map((isOn, i) => (i === index ? !isOn : isOn)) as GearPieces);
  return (
    <div className="pieces">
      {GEAR_SLOT_NAMES.map((name, i) => (
        <button key={name} aria-pressed={pieces[i]} aria-label={name} title={name} onClick={() => togglePiece(i)}>{images[i] && <img src={images[i]} alt="" />}</button>
      ))}
    </div>
  );
}

export function EquipPanel({ growth, guide, onChange }: GrowthPanelProps) {
  const gear = findItems("gearSets", guide.gearSet)[0];
  return (
    <>
      <div className="equips">
        <EquipCard title="동기" kind="motives" text={guide.motives} isEquipped={growth.hasMotive} onChange={(hasMotive) => onChange({ ...growth, hasMotive })} />
        <EquipCard title="깨달음" kind="epiphanies" text={guide.epiphany} isEquipped={growth.hasEpiphany} onChange={(hasEpiphany) => onChange({ ...growth, hasEpiphany })} />
      </div>
      <div className="gear">
        <p><small>장비 세트 {countPieces(growth)}/{GEAR_SLOT_NAMES.length}</small><b>{gear ? gear.names[0] : "시트 추천"}</b></p>
        <PieceToggles pieces={growth.gearPieces} images={gear ? listPieceImages(gear) : []} onChange={(gearPieces) => onChange({ ...growth, gearPieces })} />
      </div>
    </>
  );
}
