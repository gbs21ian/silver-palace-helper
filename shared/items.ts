import { GEAR_SLOTS } from "./growth.ts";
import type { GuideBook } from "./guide.ts";

export type ItemKind = "motives" | "epiphanies" | "gearSets";
/** names의 첫 값이 화면에 쓰는 이름이고, 나머지는 시트에서 다르게 적은 표기다. */
export type Item = { image: string; names: [string, ...string[]] };

/** 그림 출처: 동기는 아카라이브 캐릭터 도감 1.0, 장비 세트는 Silver Palace Wiki, 깨달음과 "되살아난 시체", "죽은 자의 강령" 동기는 gacha.gg(2026-12-27 확인). */
export const ITEMS: Record<ItemKind, Item[]> = {
  motives: [
    { image: "images/motives/01.webp", names: ["거울 속 너와 나"] },
    { image: "images/motives/02.webp", names: ["거짓된 진심"] },
    { image: "images/motives/03.webp", names: ["기계 피조물"] },
    { image: "images/motives/04.webp", names: ["기사도"] },
    { image: "images/motives/05.webp", names: ["꼬마 어른"] },
    { image: "images/motives/06.webp", names: ["낯선 비늘"] },
    { image: "images/motives/07.webp", names: ["돌 속의 흐르는 불", "돌 속에 흐르는 불"] },
    { image: "images/motives/08.webp", names: ["들개 팸"] },
    { image: "images/motives/09.webp", names: ["몰이사냥꾼"] },
    { image: "images/motives/10.webp", names: ["백설공주"] },
    { image: "images/motives/11.webp", names: ["번성하는 빛"] },
    { image: "images/motives/12.webp", names: ["불멸의 육신"] },
    { image: "images/motives/13.webp", names: ["빈 갑옷"] },
    { image: "images/motives/14.webp", names: ["빨간 모자"] },
    { image: "images/motives/15.webp", names: ["사고의 전당"] },
    { image: "images/motives/16.webp", names: ["사랑과 죽음"] },
    { image: "images/motives/17.webp", names: ["사무실"] },
    { image: "images/motives/18.webp", names: ["사춘기"] },
    { image: "images/motives/19.webp", names: ["상아탑"] },
    { image: "images/motives/20.webp", names: ["생사 공존"] },
    { image: "images/motives/21.webp", names: ["신데렐라"] },
    { image: "images/motives/22.webp", names: ["신생 축제"] },
    { image: "images/motives/23.webp", names: ["심박수"] },
    { image: "images/motives/24.webp", names: ["옛 성인"] },
    { image: "images/motives/25.webp", names: ["은밀한 수레바퀴"] },
    { image: "images/motives/26.webp", names: ["은화 도난"] },
    { image: "images/motives/27.webp", names: ["이터널호"] },
    { image: "images/motives/28.webp", names: ["인어공주"] },
    { image: "images/motives/29.webp", names: ["잔머리"] },
    { image: "images/motives/30.webp", names: ["잠자는 숲속의 공주"] },
    { image: "images/motives/31.webp", names: ["지하 관"] },
    { image: "images/motives/32.webp", names: ["질서와 형벌", "질서와 형별"] },
    { image: "images/motives/33.webp", names: ["축제의 시원한 음료"] },
    { image: "images/motives/34.webp", names: ["침묵의 비"] },
    { image: "images/motives/35.webp", names: ["탐구"] },
    { image: "images/motives/36.webp", names: ["플래시"] },
    { image: "images/motives/37.webp", names: ["피의 세례"] },
    { image: "images/motives/38.webp", names: ["피터팬"] },
    { image: "images/motives/39.webp", names: ["한낮의 꿈"] },
    { image: "images/motives/40.webp", names: ["형식주의"] },
    { image: "images/motives/41.webp", names: ["되살아난 시체"] },
    { image: "images/motives/42.webp", names: ["죽은 자의 강령"] },
  ],
  epiphanies: [
    { image: "images/epiphanies/01.webp", names: ["다이아몬드 목걸이"] },
    { image: "images/epiphanies/02.webp", names: ["되살아난 괴물"] },
    { image: "images/epiphanies/03.webp", names: ["마견의 저주"] },
    { image: "images/epiphanies/04.webp", names: ["마지막 잎새"] },
    { image: "images/epiphanies/05.webp", names: ["말단 관리의 죽음"] },
    { image: "images/epiphanies/06.webp", names: ["메도우구의 이발사", "메도우구 이발사"] },
    { image: "images/epiphanies/07.webp", names: ["모르그 거리 참사"] },
    { image: "images/epiphanies/08.webp", names: ["무인도 생존기"] },
    { image: "images/epiphanies/09.webp", names: ["벼락의 일격"] },
    { image: "images/epiphanies/10.webp", names: ["비열한 자의 왕관"] },
    { image: "images/epiphanies/11.webp", names: ["빨간 구두"] },
    { image: "images/epiphanies/12.webp", names: ["사랑하는 이를 죽여라"] },
    { image: "images/epiphanies/13.webp", names: ["성기사의 노래"] },
    { image: "images/epiphanies/14.webp", names: ["성난 바다의 흰 그림자"] },
    { image: "images/epiphanies/15.webp", names: ["소년의 번뇌"] },
    { image: "images/epiphanies/16.webp", names: ["쇠락한 저택의 몰락"] },
    { image: "images/epiphanies/17.webp", names: ["신데렐라"] },
    { image: "images/epiphanies/18.webp", names: ["신부와 빵 도둑"] },
    { image: "images/epiphanies/19.webp", names: ["아첨과 진심"] },
    { image: "images/epiphanies/20.webp", names: ["안녕, 기사의 시대"] },
    { image: "images/epiphanies/21.webp", names: ["암굴왕의 복수"] },
    { image: "images/epiphanies/22.webp", names: ["은 속의 검"] },
    { image: "images/epiphanies/23.webp", names: ["인간 비극"] },
    { image: "images/epiphanies/24.webp", names: ["일어나 보니 벌레"] },
    { image: "images/epiphanies/25.webp", names: ["죽은 자의 귀환"] },
    { image: "images/epiphanies/26.webp", names: ["죽음을 부르는 어깨"] },
    { image: "images/epiphanies/27.webp", names: ["죽음이 우리를 갈라놓을 때까지"] },
    { image: "images/epiphanies/28.webp", names: ["통행의 대가"] },
    { image: "images/epiphanies/29.webp", names: ["피맺힌 원한"] },
  ],
  gearSets: [
    { image: "images/gear-sets/01-1.webp", names: ["거리의 진흙 연맹"] },
    { image: "images/gear-sets/02-1.webp", names: ["꽃들과 운명"] },
    { image: "images/gear-sets/03-1.webp", names: ["도시의 나사"] },
    { image: "images/gear-sets/04-1.webp", names: ["백년의 지식"] },
    { image: "images/gear-sets/05-1.webp", names: ["봉사와 보호"] },
    { image: "images/gear-sets/06-1.webp", names: ["불꽃과 재"] },
    { image: "images/gear-sets/07-1.webp", names: ["사냥과 사냥감"] },
    { image: "images/gear-sets/08-1.webp", names: ["생명 시뮬라크르"] },
    { image: "images/gear-sets/09-1.webp", names: ["시종의 규범"] },
    { image: "images/gear-sets/10-1.webp", names: ["실버스트럼 이전의 빛", "실버스트림 이전의 빛"] },
    { image: "images/gear-sets/11-1.webp", names: ["안녕, 다이아 잭"] },
    { image: "images/gear-sets/12-1.webp", names: ["엘리트주의"] },
    { image: "images/gear-sets/13-1.webp", names: ["영혼의 속삭임"] },
    { image: "images/gear-sets/14-1.webp", names: ["왕권신수설"] },
    { image: "images/gear-sets/15-1.webp", names: ["의사의 선서"] },
    { image: "images/gear-sets/16-1.webp", names: ["타고난 은수저"] },
  ],
};

/** 장비 세트의 image는 머리 그림이다. 머리, 목걸이, 보조 무기, 장신구 순서로 네 부위의 그림을 돌려준다. */
export function listPieceImages(gearSet: Item): string[] {
  return Array.from({ length: GEAR_SLOTS }, (_, i) => gearSet.image.replace("-1.webp", `-${i + 1}.webp`));
}

function normalizeName(text: string): string {
  return text.replace(/[\s,]/g, "");
}

/** 시트 문구에 이름이 나온 아이템을 나온 순서대로 찾는다. 첫 번째가 시트의 1순위 추천이다. */
export function findItems(kind: ItemKind, text: string): Item[] {
  const target = normalizeName(text);
  const locate = (item: Item) => Math.min(...item.names.map((name) => target.indexOf(normalizeName(name))).filter((at) => at >= 0));
  return ITEMS[kind].filter((item) => Number.isFinite(locate(item))).sort((a, b) => locate(a) - locate(b));
}

export function findSignatureMotive(motives: string): Item | undefined {
  const line = motives.split("\n").find((text) => text.includes("전용 동기"));
  return line === undefined ? undefined : findItems("motives", line)[0];
}

const GUIDE_FIELD = { motives: "motives", epiphanies: "epiphany", gearSets: "gearSet" } as const;

export type ItemUsage = { item: Item; users: { id: string; isSignature: boolean }[] };

/** 아이템마다 시트에서 추천하는 캐릭터를 모아, 쓰는 캐릭터가 많은 순서로 돌려준다. */
export function listItemUsage(kind: ItemKind, guides: GuideBook): ItemUsage[] {
  return ITEMS[kind].map((item) => ({
    item,
    users: Object.entries(guides).filter(([, guide]) => findItems(kind, guide[GUIDE_FIELD[kind]]).includes(item))
      .map(([id, guide]) => ({ id, isSignature: kind === "motives" && findSignatureMotive(guide.motives) === item })),
  })).sort((a, b) => b.users.length - a.users.length);
}
