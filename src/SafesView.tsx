import { useEffect, useState } from "react";
import { SAFES, SAFE_GROUPS, getSafe, type Safe } from "../shared/safes.ts";
import { readOpenedSafes, writeOpenedSafes } from "./openedSafes.ts";
import { SafeMap } from "./SafeMap.tsx";

type SafeRowProps = { safe: Safe; isSelected: boolean; isOpened: boolean; onSelect: () => void; onToggle: () => void };

function SafeRow({ safe, isSelected, isOpened, onSelect, onToggle }: SafeRowProps) {
  return (
    <li className="safe" data-opened={isOpened}>
      <button className="pick" aria-pressed={isSelected} disabled={safe.spot === null} onClick={onSelect}>
        <b className="code">{safe.code}</b>
        <span className="text"><b>{safe.place}</b><small>{safe.route}</small>{safe.hint && <small>풀이: {safe.hint}</small>}</span>
      </button>
      <label className="check"><input type="checkbox" checked={isOpened} onChange={onToggle} aria-label={`${safe.place} ${safe.code} 열었음`} />열었음</label>
    </li>
  );
}

export function SafesView() {
  const [opened, setOpened] = useState(readOpenedSafes);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isHidingOpened, setHidingOpened] = useState(false);
  useEffect(() => writeOpenedSafes(opened), [opened]);
  const toggle = (id: string) => setOpened(opened.includes(id) ? opened.filter((o) => o !== id) : [...opened, id]);
  const groups = SAFE_GROUPS.map(({ title, safes }) => ({ title, safes: safes.filter((s) => !isHidingOpened || !opened.includes(s.id)) })).filter((group) => group.safes.length > 0);
  return (
    <section>
      <h2>금고 비밀번호</h2>
      <p className="hint">0으로 시작하는 번호도 네 자리를 모두 맞춥니다. 탐문 금고는 하나에 리액터 결정 20개를 줍니다. 열었음 표시는 이 브라우저에만 저장됩니다.</p>
      <div className="safes">
        <SafeMap selected={selectedId === null ? null : getSafe(selectedId)} opened={opened} onSelect={setSelectedId} />
        <div>
          <div className="progress"><span>연 금고 <b>{opened.length}</b>/{SAFES.length}</span><label className="check"><input type="checkbox" checked={isHidingOpened} onChange={() => setHidingOpened(!isHidingOpened)} />안 연 것만</label></div>
          {groups.length === 0 && <p className="empty">금고를 모두 열었습니다.</p>}
          {groups.map(({ title, safes }) => (
            <div key={title} className="district"><h3>{title}</h3><ul>{safes.map((safe) => <SafeRow key={safe.id} safe={safe} isSelected={safe.id === selectedId} isOpened={opened.includes(safe.id)} onSelect={() => setSelectedId(safe.id)} onToggle={() => toggle(safe.id)} />)}</ul></div>
          ))}
        </div>
      </div>
    </section>
  );
}
