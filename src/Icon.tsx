import type { ReactNode } from "react";
import type { Element } from "../shared/characters.ts";
import type { SKILL_NAMES } from "../shared/guide.ts";

type IconName = Element | (typeof SKILL_NAMES)[number] | "character" | "party" | "tier" | "items";

/** 같은 조각을 중심(12,12) 둘레로 돌려 문양을 만든다. */
function spin(path: string, count: number): ReactNode {
  return Array.from({ length: count }, (_, i) => <path key={i} d={path} transform={`rotate(${(360 / count) * i} 12 12)`} />);
}

/** 게임의 리액터 속성 문양과 메뉴 문양을 본떠 새로 그린 그림 */
const SHAPES: Record<IconName, ReactNode> = {
  "중력": <><path fillRule="evenodd" d="M12 0l1.8 4A8.200 8.200 0 0 1 20 10.200L24 12l-4 1.800A8.200 8.200 0 0 1 13.800 20L12 24l-1.800-4A8.200 8.200 0 0 1 4 13.800L0 12l4-1.800A8.200 8.200 0 0 1 10.200 4zM12 6a6 6 0 1 0 0 12a6 6 0 0 0 0-12z" /><circle cx="12" cy="11.200" r="2.500" /><path d="M7.500 12.500a4.600 4.600 0 0 0 9 0a5.500 5.500 0 0 1-9 0z" /></>,
  "연소": <path fillRule="evenodd" d="M13 0c.4 5 6.500 7.500 6.500 14A7.600 7.600 0 0 1 12 22a7.600 7.600 0 0 1-7.500-8c0-4 3.300-5.500 3.500-9.500 2 1.500 2.800 3.500 2.600 5.700C13 7.500 13.600 4 13 0zM12.300 12c-.8 2.200-3.300 3-3.300 5.200a3 3 0 0 0 6 .1c0-2-2-2.900-2.700-5.300z" />,
  "응결": <>{spin("M12 0l1.500 6.500L12 12l-1.500-5.500z", 4)}{spin("M12 3.500l.9 3.200-.9 1.800-.9-1.800z", 4)}<g transform="rotate(45 12 12)">{spin("M12 3l1 3.400-1 2.200-1-2.200z", 4)}</g></>,
  "전격": <path d="M21.500 0L3.500 13.200h7.200L2.500 24l18.500-13.700h-7.600z" />,
  "방사": <><circle cx="12" cy="12" r="7.600" fill="none" stroke="currentColor" strokeWidth="7" strokeDasharray="7.960 7.960" transform="rotate(-120 12 12)" /><circle cx="12" cy="12" r="2.500" /></>,
  "정화": spin("M12.500 8.500C12.500 4 16.500.5 21 2.500 17.500 2.800 16 5.500 15.500 9.500z", 6),
  "부식": <>{spin("M12 0l2.200 6 4 2.600-4.600.7L12 7.800 9.500 9.500 6.800 9z", 3)}<circle cx="12" cy="12" r="2.100" /></>,
  "평타": <><path d="M21 1.500L9.500 15l-2-2z" /><path d="M5 12.500l6.500 6.500-1.300 1.300-2.500-2-3.700 3.700-2-2 3.700-3.700-2-2.500z" /></>,
  "스킬": <><path fillRule="evenodd" d="M0 12c4-5 8-7 12-7s8 2 12 7c-4 5-8 7-12 7S4 17 0 12zM12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10z" /><path d="M12 8.500l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1zM12 0l1 3.500h-2zM12 24l1-3.500h-2z" /></>,
  "필살기": <>{spin("M12 0l2 8-2 4-2-4z", 8)}</>,
  "기습기": <><path d="M17 1.500A11 11 0 1 0 22 16 9 9 0 1 1 17 1.500z" /><path d="M22.500 6L13 12.500 12 11.500z" /></>,
  character: <><circle cx="8.500" cy="4.500" r="3" /><circle cx="15.800" cy="4.500" r="2.300" fill="none" stroke="currentColor" strokeWidth="1.400" /><path d="M2.500 9.500h5L12 18l4.500-8.500h5L13.500 23h-3z" /></>,
  party: <><path d="M6.500 1L11 5.500 6.500 10 2 5.500z" /><path d="M17.500 1L22 5.500 17.500 10 13 5.500z" fill="none" stroke="currentColor" strokeWidth="1.400" /><path d="M2 13l4.500 4.500L11 13v9H2zM13 13l4.500 4.500L22 13v9h-9z" /></>,
  tier: <path d="M12 2l3 7 7-4-2.500 12h-15L2 5l7 4zM4.500 19h15v2.500h-15z" />,
  items: <><path fillRule="evenodd" d="M6 1.500h12v21H6zM8 3.500v17h8v-17z" /><path d="M12 7l1.500 3.500L17 12l-3.500 1.500L12 17l-1.500-3.500L7 12l3.500-1.500z" /><path d="M2.500 5H4v14H2.500zM20 5h1.500v14H20z" /></>,
};

export function Icon({ name }: { name: IconName }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{SHAPES[name]}</svg>;
}
