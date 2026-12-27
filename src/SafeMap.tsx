import { useEffect, useRef, type PointerEvent } from "react";
import { MAP_BOX, SAFES, SEWERS, placeOnMap, type Safe, type Spot } from "../shared/safes.ts";

const toPercent = ({ left, top }: { left: number; top: number }) => ({ left: `${left}%`, top: `${top}%` });

function Sewer({ sewer }: { sewer: NonNullable<Spot["sewer"]> }) {
  const { image, box } = SEWERS[sewer];
  return <img className="sewer" src={image} alt="" draggable={false} style={{ ...toPercent(placeOnMap(box)), width: `${(box.width / MAP_BOX.width) * 100}%` }} />;
}

function dragMap(event: PointerEvent<HTMLDivElement>): void {
  if (event.pointerType === "mouse" && event.buttons === 1) event.currentTarget.scrollBy(-event.movementX, -event.movementY);
}

type SafeMapProps = { selected: Safe | null; opened: string[]; onSelect: (id: string | null) => void };

/** 고른 금고가 없으면 도시 전체를, 있으면 그 금고 주변을 크게 보여 준다. */
export function SafeMap({ selected, opened, onSelect }: SafeMapProps) {
  const frame = useRef<HTMLDivElement>(null);
  const spot = selected?.spot ?? null;
  useEffect(() => {
    const view = frame.current;
    if (!spot || !view) return;
    const { left, top } = placeOnMap(spot);
    view.scrollTo((view.scrollWidth * left) / 100 - view.clientWidth / 2, (view.scrollHeight * top) / 100 - view.clientHeight / 2);
  }, [spot]);
  return (
    <div className="safemap">
      <div className="window" ref={frame} onPointerMove={dragMap}>
        <div className="city" data-close={spot !== null} data-underground={spot?.sewer !== undefined}>
          <img src="images/map/city.webp" alt="실버니아 도시 지도" draggable={false} />
          {spot?.sewer && <Sewer sewer={spot.sewer} />}
          {SAFES.map((safe) => safe.spot && <button key={safe.id} className="pin" style={toPercent(placeOnMap(safe.spot))} data-sewer={safe.spot.sewer !== undefined} data-opened={opened.includes(safe.id)} aria-pressed={safe === selected} aria-label={`${safe.place} ${safe.code}`} title={safe.place} onClick={() => onSelect(safe.id)}>{spot && safe.code}</button>)}
        </div>
      </div>
      <div className="caption">
        {selected ? <><b className="code">{selected.code}</b><span className="text"><b>{selected.place}</b><small>{selected.route}</small></span><button className="key" onClick={() => onSelect(null)}>전체 지도</button></>
          : <small>점이나 목록의 금고를 누르면 그 주변을 크게 봅니다. 점선 점은 하수도에 있습니다.</small>}
      </div>
    </div>
  );
}
