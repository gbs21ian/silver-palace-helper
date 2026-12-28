/** 5성은 골동품 은화 10,000, 4성은 2,000이다. likedBy는 characters.ts의 id다. */
export type Gift = { image: string; name: string; rarity: 4 | 5; likedBy: string[] };

/** 그림은 Silver Palace Wiki, 한국어 이름과 취향은 김낑꽁 블로그의 게임 화면 정리를 위키와 대조했다(2026-12-28). */
export const GIFTS: Gift[] = [
  { image: "images/gifts/03.webp", name: "토끼 캐러멜", rarity: 4, likedBy: ["cynthia", "tinsley", "alf", "kaboom"] },
  { image: "images/gifts/13.webp", name: "자율 기계 고양이", rarity: 4, likedBy: ["cynthia", "alf", "lorin", "susan"] },
  { image: "images/gifts/07.webp", name: "가십 잡지", rarity: 4, likedBy: ["gratia", "grimm", "argos", "feys"] },
  { image: "images/gifts/14.webp", name: "레트로 레코드판", rarity: 4, likedBy: ["morgane", "bentham", "bluetongue", "argos"] },
  { image: "images/gifts/09.webp", name: "〈사이언스(합본)〉", rarity: 4, likedBy: ["cinderella", "tinsley", "firtho"] },
  { image: "images/gifts/12.webp", name: "관엽식물", rarity: 4, likedBy: ["redrose", "cordelia", "gucia"] },
  { image: "images/gifts/15.webp", name: "에나멜 회중시계", rarity: 4, likedBy: ["rex", "bentham", "firtho"] },
  { image: "images/gifts/18.webp", name: "마술 트럼프 카드", rarity: 4, likedBy: ["kaboom", "grimm", "bluetongue"] },
  { image: "images/gifts/16.webp", name: "행운의 부적", rarity: 4, likedBy: ["gratia"] },
  { image: "images/gifts/10.webp", name: "한정판 립스틱", rarity: 5, likedBy: ["redrose", "morgane", "cordelia", "feys"] },
  { image: "images/gifts/02.webp", name: "허니 스위트 진", rarity: 5, likedBy: ["redrose", "lorin", "argos"] },
  { image: "images/gifts/04.webp", name: "소형 트레이닝 세트", rarity: 5, likedBy: ["rex", "gratia", "susan"] },
  { image: "images/gifts/05.webp", name: "소형 LS 캘리퍼스", rarity: 5, likedBy: ["tinsley", "kaboom", "gucia"] },
  { image: "images/gifts/06.webp", name: "관상용 LS 생명체", rarity: 5, likedBy: ["alf", "gucia", "firtho"] },
  { image: "images/gifts/08.webp", name: "핵심 정보", rarity: 5, likedBy: ["bentham", "lorin", "bluetongue"] },
  { image: "images/gifts/11.webp", name: "화려한 이국 의상", rarity: 5, likedBy: ["cinderella", "cordelia", "grimm"] },
  { image: "images/gifts/17.webp", name: "희귀 열대 과일", rarity: 5, likedBy: ["cynthia", "susan", "feys"] },
  { image: "images/gifts/01.webp", name: "프리저브드 플라워", rarity: 5, likedBy: ["cinderella", "morgane"] },
];

/** 의뢰를 마치면 한 번 받는 선물. 한 캐릭터에게만 교감도 1,000을 준다. */
export type SpecialGift = { image: string; name: string; quest: string };

/** 그라티아의 선물은 한국어 이름을 확인하지 못해 영어 이름을 적었다. */
export const SPECIAL_GIFTS: Record<string, SpecialGift> = {
  firtho: { image: "images/gifts/quartz-instrument-set.webp", name: "쿼츠 기기 세트", quest: "되살아난 시체의 수수께끼" },
  cynthia: { image: "images/gifts/special-adviser-appointment-letter.webp", name: "특별 고문 위촉장", quest: "초승달의 비밀 친구" },
  lorin: { image: "images/gifts/barrel-of-iced-drinks.webp", name: "통에 담긴 차가운 음료", quest: "나쁜 본보기" },
  kaboom: { image: "images/gifts/milk-punch-voucher.webp", name: "밀크 펀치 교환권", quest: "덜커덩 어디 가?" },
  gratia: { image: "images/gifts/carrot-medal.webp", name: "Carrot Medal", quest: "얼뜨기 토끼와 말 선생님" },
  redrose: { image: "images/gifts/gem-set-silver-rosin-box.webp", name: "은제 보석 송진함", quest: "사랑과 낙화" },
};

/** 좋아하는 선물을 줄 때 오르는 교감도. 다른 선물은 절반이다. */
export const LIKED_TRUST = { 4: 200, 5: 400 } as const;

export function listLikedGifts(id: string): Gift[] {
  return GIFTS.filter((gift) => gift.likedBy.includes(id));
}
