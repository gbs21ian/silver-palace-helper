import { findItems, type ItemKind } from "../shared/items.ts";

/** 시트 문구를 줄 단위로 그대로 보여 주고, 이름이 나온 줄에는 그 그림을 붙인다. */
export function ItemList({ kind, text }: { kind: ItemKind; text: string }) {
  const lines = text.split("\n").filter((line) => line.trim() !== "");
  return (
    <ul className="items" data-kind={kind}>
      {lines.map((line, i) => <li key={i}>{findItems(kind, line).map((item) => <img key={item.image} src={item.image} alt="" />)}<span>{line}</span></li>)}
    </ul>
  );
}
