import type { ReactNode } from "react";
import type { Element } from "../shared/characters.ts";
import type { SKILL_NAMES } from "../shared/guide.ts";
import type { MenuRoute } from "./route.ts";

type IconName = Element | (typeof SKILL_NAMES)[number] | MenuRoute["tab"] | "like";

/** 같은 조각을 중심(12,12) 둘레로 돌려 문양을 만든다. */
function spin(path: string, count: number): ReactNode {
  return Array.from({ length: count }, (_, i) => <path key={i} d={path} transform={`rotate(${(360 / count) * i} 12 12)`} />);
}

/** 게임의 리액터 속성 문양과 메뉴 문양을 본떠 새로 그린 그림 */
const SHAPES: Record<IconName, ReactNode> = {
  "중력": <><path fillRule="evenodd" d="M12 0l1.8 4A8.2 8.2 0 0 1 20 10.200L24 12l-4 1.800A8.2 8.2 0 0 1 13.8 20L12 24l-1.8-4A8.2 8.2 0 0 1 4 13.800L0 12l4-1.800A8.2 8.2 0 0 1 10.2 4zM12 6a6 6 0 1 0 0 12a6 6 0 0 0 0-12z" /><circle cx="12" cy="11.2" r="2.5" /><path d="M7.5 12.500a4.6 4.6 0 0 0 9 0a5.5 5.5 0 0 1-9 0z" /></>,
  "연소": <path fillRule="evenodd" d="M13 0c.4 5 6.5 7.5 6.5 14A7.6 7.6 0 0 1 12 22a7.6 7.6 0 0 1-7.5-8c0-4 3.3-5.5 3.5-9.5 2 1.5 2.8 3.5 2.6 5.700C13 7.5 13.6 4 13 0zM12.3 12c-.8 2.2-3.3 3-3.3 5.200a3 3 0 0 0 6 .1c0-2-2-2.9-2.7-5.300z" />,
  "응결": <>{spin("M12 0l1.5 6.500L12 12l-1.5-5.500z", 4)}{spin("M12 3.500l.9 3.2-.9 1.8-.9-1.800z", 4)}<g transform="rotate(45 12 12)">{spin("M12 3l1 3.4-1 2.2-1-2.200z", 4)}</g></>,
  "전격": <path d="M21.5 0L3.5 13.200h7.200L2.5 24l18.5-13.700h-7.600z" />,
  "방사": <><circle cx="12" cy="12" r="7.6" fill="none" stroke="currentColor" strokeWidth="7" strokeDasharray="7.960 7.960" transform="rotate(-120 12 12)" /><circle cx="12" cy="12" r="2.5" /></>,
  "정화": spin("M12.5 8.500C12.5 4 16.5.5 21 2.5 17.5 2.8 16 5.5 15.5 9.500z", 6),
  "부식": <>{spin("M12 0l2.2 6 4 2.6-4.6.7L12 7.8 9.5 9.5 6.8 9z", 3)}<circle cx="12" cy="12" r="2.1" /></>,
  "평타": <><path d="M21 1.500L9.5 15l-2-2z" /><path d="M5 12.500l6.5 6.5-1.3 1.3-2.5-2-3.7 3.7-2-2 3.7-3.7-2-2.500z" /></>,
  "스킬": <><path fillRule="evenodd" d="M0 12c4-5 8-7 12-7s8 2 12 7c-4 5-8 7-12 7S4 17 0 12zM12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10z" /><path d="M12 8.500l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1zM12 0l1 3.500h-2zM12 24l1-3.500h-2z" /></>,
  "필살기": <>{spin("M12 0l2 8-2 4-2-4z", 8)}</>,
  "기습기": <><path d="M17 1.500A11 11 0 1 0 22 16 9 9 0 1 1 17 1.500z" /><path d="M22.5 6L13 12.5 12 11.500z" /></>,
  character: <><circle cx="8.5" cy="4.5" r="3" /><circle cx="15.8" cy="4.5" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M2.5 9.500h5L12 18l4.5-8.500h5L13.5 23h-3z" /></>,
  party: <><path d="M6.5 1L11 5.5 6.5 10 2 5.500z" /><path d="M17.5 1L22 5.5 17.5 10 13 5.500z" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M2 13l4.5 4.500L11 13v9H2zM13 13l4.5 4.500L22 13v9h-9z" /></>,
  tier: <path d="M12 2l3 7 7-4-2.5 12h-15L2 5l7 4zM4.5 19h15v2.500h-15z" />,
  lobby: <path fillRule="evenodd" d="M12 1l11 9.500-1.500 1.700L20 11v11h-6v-6.500a2 2 0 0 0-4 0V22H4V11l-1.500 1.200L1 10.500zM12 6.500l1.800 2.200L12 11l-1.800-2.300z" />,
  posts: <><path fillRule="evenodd" d="M3 3c3.5-1.5 6.5-1 9 1 2.5-2 5.5-2.5 9-1v16c-3.5-1.3-6.5-.8-9 1.200C9.5 18.2 6.5 17.7 3 19zM5 4.700v11.700c2.2-.5 4.2-.2 6 .8V5.700C9.2 4.5 7.2 4.2 5 4.700z" /></>,
  write: <><path d="M21.5 1C13 2 7.5 7 5 15l2.2 2.200C15 14.8 20.5 9.5 21.5 1zM4.2 16.500L6 18.3 2.5 20z" /><path d="M9 20h13v2H6z" /></>,
  account: <><path d="M12 1l4.5 5.500L12 12 7.5 6.500z" /><path d="M2.5 23c.5-6 4-9.5 9.5-9.500s9 3.5 9.5 9.500z" /></>,
  like: <path d="M12 1l2.6 7.700L22.5 9l-6.3 4.9 2.2 7.800L12 17.200l-6.4 4.5 2.2-7.800L1.5 9l7.9-.3z" />,
  news: <><path fillRule="evenodd" d="M2 4h20v18H2zM4 9.500v10.500h16V9.500z" /><path d="M6 1h2.500v5H6zM15.5 1H18v5h-2.500zM12 10.500l1.200 3 3 1.200-3 1.200-1.200 3-1.200-3-3-1.200 3-1.200z" /></>,
  safes: <><path fillRule="evenodd" d="M2 2h20v18H2zM4.500 4.500v13h15v-13z" /><path d="M4 21h4v2H4zM16 21h4v2h-4z" /><path fillRule="evenodd" d="M12 6a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM12 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" /><path d="M11.300 5h1.400v3h-1.400zM11.300 14h1.400v3h-1.400zM6 10.300h3v1.400H6zM15 10.300h3v1.400h-3z" /></>,
  reputation: <><path d="M12 1l3 5.500h-6z" /><path d="M12 5l8 6.500v3L12 8l-8 6.500v-3z" /><path d="M12 11l8 6.500v3L12 14l-8 6.500v-3z" /><path d="M12 17l3 3-3 3-3-3z" /></>,
  items: <><path fillRule="evenodd" d="M6 1.500h12v21H6zM8 3.500v17h8v-17z" /><path d="M12 7l1.5 3.500L17 12l-3.5 1.500L12 17l-1.5-3.500L7 12l3.5-1.500z" /><path d="M2.5 5H4v14H2.500zM20 5h1.500v14H20z" /></>,
};

export function Icon({ name }: { name: IconName }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{SHAPES[name]}</svg>;
}
