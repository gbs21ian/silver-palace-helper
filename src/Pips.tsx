import { useId } from "react";

type PipsProps = { label: string; shape: "diamond" | "tick" | "slot"; min: number; max: number; value: number; cores?: number[]; images?: string[]; onChange: (value: number) => void };

/** 누른 칸까지 채운다. 이미 채워진 마지막 칸을 누르면 한 칸 줄인다. */
export function Pips({ label, shape, min, max, value, cores = [], images = [], onChange }: PipsProps) {
  const name = useId();
  return (
    <span className="pips" data-shape={shape} role="radiogroup" aria-label={label}>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <label key={n} data-on={n <= value} data-core={cores.includes(n)}>
          <input type="radio" name={name} checked={n === value} aria-label={`${label} ${n}`} onChange={() => onChange(n)} onClick={() => n === value && n > min && onChange(n - 1)} />
          <span className="pip">{images[n - 1] && <img src={images[n - 1]} alt="" />}</span>
        </label>
      ))}
    </span>
  );
}
