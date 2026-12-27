import { useEffect, useState } from "react";
import { CHARACTERS } from "../shared/characters.ts";
import { buildReport, type CommunitySnapshot } from "../shared/community.ts";
import type { GuideSnapshot } from "../shared/guide.ts";
import { usePolledJson } from "./api.ts";
import { ItemsView } from "./ItemsView.tsx";
import { PartyView } from "./PartyView.tsx";
import { RosterView } from "./RosterView.tsx";
import { makeHash, useRoute, type Route } from "./route.ts";
import { StatusBar } from "./StatusBar.tsx";
import { readSaved, writeSaved } from "./storage.ts";
import { TierView } from "./TierView.tsx";

const EMPTY_REPORT = buildReport([]);
const TABS: [Route, string][] = [
  [{ tab: "character", id: CHARACTERS[0]!.id }, "내 캐릭터"], [{ tab: "party", shared: null }, "파티"], [{ tab: "tier" }, "티어표"], [{ tab: "items" }, "아이템"],
];

export function App() {
  const { route, error } = useRoute();
  const [saved, setSaved] = useState(readSaved);
  const guides = usePolledJson<GuideSnapshot>("data/guides.json");
  const community = usePolledJson<CommunitySnapshot>("data/community.json");
  const report = community.data?.report ?? EMPTY_REPORT;
  useEffect(() => writeSaved(saved), [saved]);
  const pickParty = (party: string[]) => {
    setSaved({ ...saved, party });
    location.hash = makeHash({ tab: "party", shared: null });
  };

  return (
    <>
      <header>
        <h1>실팰 수첩</h1>
        <nav>{TABS.map(([target, name]) => <a key={name} href={makeHash(target)} aria-current={route?.tab === target.tab ? "page" : undefined}>{name}</a>)}</nav>
      </header>
      <StatusBar guides={guides} community={community} />
      <main>
        {!guides.data ? <p className="empty">{guides.error ? "육성 시트를 읽지 못해 화면을 만들 수 없습니다." : "육성 시트를 읽는 중입니다."}</p>
          : route === null ? <p className="empty">링크를 열 수 없습니다. {error}</p>
          : route.tab === "character" ? <RosterView selected={route.id} guides={guides.data.guides} roster={saved.roster} onChange={(roster) => setSaved({ ...saved, roster })} onPickParty={pickParty} />
          : route.tab === "party" ? <PartyView context={{ roster: saved.roster, guides: guides.data.guides, report }} shared={route.shared} party={saved.party} onChange={(party) => setSaved({ ...saved, party })} onPickParty={pickParty} />
          : route.tab === "tier" ? <TierView guides={guides.data.guides} roster={saved.roster} />
          : <ItemsView guides={guides.data.guides} roster={saved.roster} />}
      </main>
      <footer>실버 팰리스의 비공식 팬 제작물입니다. 캐릭터, 동기, 깨달음, 장비 그림의 권리는 게임사에 있습니다.</footer>
    </>
  );
}
