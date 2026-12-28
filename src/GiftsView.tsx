import { useState } from "react";
import { CHARACTERS } from "../shared/characters.ts";
import { GIFTS, LIKED_TRUST, SPECIAL_GIFTS, listLikedGifts } from "../shared/gifts.ts";
import { CharacterLink } from "./CharacterLink.tsx";

type GiftCellProps = { image: string; name: string; note: string; tone: "4" | "5" | "special" };

function GiftCell({ image, name, note, tone }: GiftCellProps) {
  return <li className="gift" data-tone={tone}><img src={image} alt="" loading="lazy" /><span><b>{name}</b><small>{note}</small></span></li>;
}

/** 탐정은 플레이어 자신이라 선물을 받지 않는다. */
function TasteList() {
  const takers = CHARACTERS.filter(({ id }) => listLikedGifts(id).length > 0);
  return (
    <ul className="tastes">
      {takers.map(({ id }) => {
        const special = SPECIAL_GIFTS[id];
        return (
          <li key={id}>
            <CharacterLink id={id} />
            <ul>
              {listLikedGifts(id).map(({ image, name, rarity }) => <GiftCell key={name} image={image} name={name} tone={`${rarity}`} note={`교감도 ${LIKED_TRUST[rarity]}`} />)}
              {special && <GiftCell image={special.image} name={special.name} tone="special" note={`교감도 1,000, 「${special.quest}」 보상`} />}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

function GiftCatalog() {
  return (
    <ul className="catalog">
      {GIFTS.map(({ image, name, rarity, likedBy }) => (
        <li key={name}><img src={image} alt="" loading="lazy" /><div><h3>{name}</h3><small>{rarity}성, 교감도 {LIKED_TRUST[rarity]}</small><div className="users">{likedBy.map((id) => <CharacterLink key={id} id={id} />)}</div></div></li>
      ))}
    </ul>
  );
}

const MODES = [["character", "캐릭터로 찾기"], ["gift", "선물로 찾기"]] as const;

export function GiftsView() {
  const [mode, setMode] = useState<(typeof MODES)[number][0]>("character");
  return (
    <>
      <h2>선물 취향표</h2>
      <p className="hint">좋아하는 선물은 교감도가 두 배로 오릅니다. 은화를 아끼려면 2,000짜리 4성, 하루 횟수가 아까우면 10,000짜리 5성을 사세요. 한 명에게 하루 3번, 모두 합쳐 12번 줄 수 있고 도시 동향의 내부 정보 교환에서 팝니다.</p>
      <div className="tabs" role="group" aria-label="찾는 방법">{MODES.map(([key, label]) => <button key={key} aria-pressed={mode === key} onClick={() => setMode(key)}>{label}</button>)}</div>
      {mode === "character" ? <TasteList /> : <GiftCatalog />}
    </>
  );
}
