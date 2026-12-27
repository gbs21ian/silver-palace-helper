import { useEffect, useState } from "react";
import { buildReport, type CommunitySnapshot } from "../shared/community.ts";
import type { GuideSnapshot } from "../shared/guide.ts";
import { usePolledJson } from "./api.ts";
import { PartyView } from "./PartyView.tsx";
import { RosterView } from "./RosterView.tsx";
import { StatusBar } from "./StatusBar.tsx";
import { readSaved, writeSaved } from "./storage.ts";
import { TierView } from "./TierView.tsx";

const EMPTY_REPORT = buildReport([]);
const TABS = ["내 캐릭터", "파티", "티어표"] as const;

export function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("내 캐릭터");
  const [saved, setSaved] = useState(readSaved);
  const guides = usePolledJson<GuideSnapshot>("data/guides.json");
  const community = usePolledJson<CommunitySnapshot>("data/community.json");
  const report = community.data?.report ?? EMPTY_REPORT;
  useEffect(() => writeSaved(saved), [saved]);

  return (
    <>
      <header>
        <h1>실팰 수첩</h1>
        <nav>{TABS.map((name) => <button key={name} aria-current={tab === name ? "page" : undefined} onClick={() => setTab(name)}>{name}</button>)}</nav>
      </header>
      <StatusBar guides={guides} community={community} />
      <main>
        {!guides.data ? <p className="empty">{guides.error ? "육성 시트를 읽지 못해 화면을 만들 수 없습니다." : "육성 시트를 읽는 중입니다."}</p>
          : tab === "내 캐릭터" ? <RosterView guides={guides.data.guides} roster={saved.roster} onChange={(roster) => setSaved({ roster, party: saved.party.map((id) => (id && roster[id] ? id : null)) })} />
          : tab === "파티" ? <PartyView context={{ roster: saved.roster, guides: guides.data.guides, report }} party={saved.party} onChange={(party) => setSaved({ ...saved, party })} />
          : <TierView guides={guides.data.guides} report={report} />}
      </main>
      <footer>실버 팰리스의 비공식 팬 제작물입니다. 캐릭터, 동기, 깨달음, 장비 그림의 권리는 게임사에 있습니다.</footer>
    </>
  );
}
