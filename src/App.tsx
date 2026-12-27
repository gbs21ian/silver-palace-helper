import { useEffect, useState } from "react";
import { CHARACTERS } from "../shared/characters.ts";
import type { CommunityReport } from "../shared/community.ts";
import type { GuideSnapshot } from "../shared/guide.ts";
import { usePolledJson } from "./api.ts";
import { ItemsView } from "./ItemsView.tsx";
import { PartyView } from "./PartyView.tsx";
import { RosterView } from "./RosterView.tsx";
import { makeHash, useRoute, type Route } from "./route.ts";
import { readSaved, writeSaved } from "./storage.ts";
import { TierView } from "./TierView.tsx";

const TABS: [Route, string][] = [
  [{ tab: "character", id: CHARACTERS[0]!.id }, "내 캐릭터"], [{ tab: "party", shared: null }, "파티"], [{ tab: "tier" }, "티어표"], [{ tab: "items" }, "아이템"],
];

export function App() {
  const { route, error } = useRoute();
  const [saved, setSaved] = useState(readSaved);
  const guides = usePolledJson<GuideSnapshot>("data/guides.json");
  const community = usePolledJson<CommunityReport>("data/community.json");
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
      <main>
        {!guides.data || !community.data ? <p className="empty">{guides.error ?? community.error ?? "육성 자료를 읽는 중입니다."}</p>
          : route === null ? <p className="empty">링크를 열 수 없습니다. {error}</p>
          : route.tab === "character" ? <RosterView selected={route.id} guides={guides.data.guides} roster={saved.roster} onChange={(roster) => setSaved({ ...saved, roster })} onPickParty={pickParty} />
          : route.tab === "party" ? <PartyView context={{ roster: saved.roster, guides: guides.data.guides, report: community.data }} shared={route.shared} party={saved.party} onChange={(party) => setSaved({ ...saved, party })} onPickParty={pickParty} />
          : route.tab === "tier" ? <TierView guides={guides.data.guides} roster={saved.roster} />
          : <ItemsView guides={guides.data.guides} roster={saved.roster} />}
      </main>
      <footer>실버 팰리스의 비공식 팬 제작물입니다. 캐릭터, 동기, 깨달음, 장비 그림의 권리는 게임사에 있습니다.</footer>
    </>
  );
}
