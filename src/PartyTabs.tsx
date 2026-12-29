import type { Party } from "../shared/party.ts";

type PartyTabsProps = { parties: Party[]; selected: number; onSelect: (index: number) => void };

export function PartyTabs({ parties, selected, onSelect }: PartyTabsProps) {
  return (
    <div className="tabs parties" role="group" aria-label="내 파티">{parties.map((party, index) => (
      <button key={index} aria-pressed={selected === index} onClick={() => onSelect(index)}>파티 {index + 1} <small>{party.filter((id) => id !== null).length}/{party.length}</small></button>
    ))}</div>
  );
}
