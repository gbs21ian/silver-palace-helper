export const ELEMENTS = ["연소", "응결", "전격", "중력", "방사", "정화", "부식"] as const;
export type Element = (typeof ELEMENTS)[number];

/** 시트에 없는 고정 정보만 둔다. 역할·세팅은 시트(guide.ts), 조합은 teams.ts에 있다. */
export type Character = {
  id: string;
  /** 시트의 캐릭명과 같아야 한다. */
  name: string;
  /** 글로벌판 이름 */
  englishName: string;
  /** 커뮤니티 글에서 찾을 표기 */
  aliases: string[];
  rarity: 4 | 5;
  element: Element;
};

export const CHARACTERS: Character[] = [
  { id: "cinderella", name: "신데렐라", englishName: "Cinderella", aliases: ["신데렐라", "신데"], rarity: 5, element: "연소" },
  { id: "detective", name: "탐정", englishName: "Detective", aliases: ["탐정", "무닌", "후긴"], rarity: 5, element: "중력" },
  { id: "rex", name: "렉스", englishName: "Rex", aliases: ["렉스"], rarity: 5, element: "전격" },
  { id: "alf", name: "알프", englishName: "Alf", aliases: ["알프"], rarity: 4, element: "연소" },
  { id: "bentham", name: "벤담", englishName: "Bentham", aliases: ["벤담"], rarity: 4, element: "응결" },
  { id: "tinsley", name: "틴슬리", englishName: "Tinsley", aliases: ["틴슬리"], rarity: 5, element: "정화" },
  { id: "cordelia", name: "코델리아", englishName: "Cordelia", aliases: ["코델리아", "코델"], rarity: 4, element: "연소" },
  { id: "lorin", name: "로른", englishName: "Lorin", aliases: ["로른"], rarity: 4, element: "전격" },
  { id: "kaboom", name: "덜커덩 팀장", englishName: "Captain Kaboom", aliases: ["덜커덩"], rarity: 4, element: "방사" },
  { id: "redrose", name: "붉은 장미", englishName: "Red Rose", aliases: ["붉은 장미", "붉은장미"], rarity: 5, element: "연소" },
  { id: "cynthia", name: "신시아 2세", englishName: "Cynthia II", aliases: ["신시아"], rarity: 5, element: "정화" },
  { id: "morgane", name: "모르가네", englishName: "Morgane", aliases: ["모르가네"], rarity: 5, element: "부식" },
  { id: "grimm", name: "그림", englishName: "Grimm", aliases: ["그림"], rarity: 4, element: "전격" },
  { id: "gucia", name: "구시아", englishName: "Gucia", aliases: ["구시아"], rarity: 4, element: "정화" },
  { id: "argos", name: "아르고스", englishName: "Argos", aliases: ["아르고스"], rarity: 4, element: "응결" },
  { id: "susan", name: "수잔", englishName: "Susan", aliases: ["수잔"], rarity: 4, element: "중력" },
  { id: "bluetongue", name: "블루텅", englishName: "Skink", aliases: ["블루텅"], rarity: 4, element: "방사" },
  { id: "gratia", name: "그라티아", englishName: "Gratia", aliases: ["그라티아"], rarity: 5, element: "응결" },
  { id: "firtho", name: "퍼소", englishName: "Firtho", aliases: ["퍼소"], rarity: 4, element: "방사" },
  { id: "feys", name: "페시", englishName: "Feys", aliases: ["페시"], rarity: 4, element: "중력" },
];

const BY_ID = new Map(CHARACTERS.map((c) => [c.id, c]));

export function getCharacter(id: string): Character {
  const character = BY_ID.get(id);
  if (!character) throw new Error(`등록되지 않은 캐릭터 id: ${id}`);
  return character;
}

/** 문구에 이름이나 별칭이 나온 캐릭터를 나온 순서대로 찾는다. */
export function findCharacters(text: string): Character[] {
  const locate = (c: Character) => Math.min(...[c.name, ...c.aliases].map((name) => text.indexOf(name)).filter((at) => at >= 0));
  return CHARACTERS.filter((c) => Number.isFinite(locate(c))).sort((a, b) => locate(a) - locate(b));
}
