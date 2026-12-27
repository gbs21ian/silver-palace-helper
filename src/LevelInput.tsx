import { MAX_LEVEL } from "../shared/growth.ts";

/** 캐릭터 레벨과 명성은 모두 80이 끝이라 같은 입력을 쓴다. */
export function LevelInput({ level, onChange }: { level: number; onChange: (level: number) => void }) {
  const commitText = (input: HTMLInputElement) => {
    const next = Number(input.value);
    if (Number.isInteger(next) && next >= 1 && next <= MAX_LEVEL) onChange(next);
    else input.value = String(level);
  };
  return (
    <>
      <div className="level"><span>LEVEL</span>
        <input key={level} inputMode="numeric" maxLength={2} defaultValue={level} aria-label="레벨 숫자로 입력" onFocus={(e) => e.target.select()} onBlur={(e) => commitText(e.target)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
        <span>/{MAX_LEVEL}</span>
      </div>
      <input type="range" min={1} max={MAX_LEVEL} value={level} aria-label="레벨" style={{ "--fill": `${((level - 1) / (MAX_LEVEL - 1)) * 100}%` } as React.CSSProperties} onChange={(e) => onChange(Number(e.target.value))} />
    </>
  );
}
