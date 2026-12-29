import { useState } from "react";
import { CHARACTERS } from "../shared/characters.ts";
import type { GuideBook, GuideSnapshot } from "../shared/guide.ts";
import type { Party } from "../shared/party.ts";
import { leaveAccount, useAccount, type Account } from "./account.ts";
import { AccountView } from "./AccountView.tsx";
import { usePolledJson } from "./api.ts";
import { FeedbackView } from "./FeedbackView.tsx";
import { GiftsView } from "./GiftsView.tsx";
import { Icon } from "./Icon.tsx";
import { ItemsView } from "./ItemsView.tsx";
import { LobbyView } from "./LobbyView.tsx";
import { NewsView } from "./NewsView.tsx";
import { PartyTabs } from "./PartyTabs.tsx";
import { PartyView } from "./PartyView.tsx";
import type { PickTarget } from "./PickButton.tsx";
import { EditView, WriteView } from "./PostForm.tsx";
import { PostListView } from "./PostListView.tsx";
import { PostView } from "./PostView.tsx";
import { RosterView } from "./RosterView.tsx";
import { SafesView } from "./SafesView.tsx";
import { makeHash, useRoute, type MenuRoute, type Route } from "./route.ts";
import type { Saved } from "./storage.ts";
import { TierView } from "./TierView.tsx";
import { useSaved } from "./useSaved.ts";

/** 뒤의 이름들은 같은 메뉴에 속한 화면이다. */
const TABS: [MenuRoute, string, Route["tab"][]][] = [
  [{ tab: "lobby" }, "로비", []], [{ tab: "character", id: CHARACTERS[0]!.id }, "내 캐릭터", []], [{ tab: "party", shared: null }, "파티", []], [{ tab: "posts" }, "공략", ["post", "write", "edit"]], [{ tab: "tier" }, "티어표", []], [{ tab: "items" }, "아이템", []], [{ tab: "news" }, "일정", []], [{ tab: "safes" }, "금고", []], [{ tab: "gifts" }, "선물", []],
];

function Header({ tab, account }: { tab: Route["tab"] | undefined; account: Account }) {
  return (
    <header>
      <h1><a href={makeHash({ tab: "lobby" })}><Icon name="character" />실팰 수첩</a></h1>
      {tab !== "lobby" && <nav aria-label="메뉴">{TABS.map(([target, name, others]) => <a key={name} href={makeHash(target)} aria-current={tab && [target.tab, ...others].includes(tab) ? "page" : undefined}><span className="orb"><Icon name={target.tab} /></span>{name}</a>)}</nav>}
      <a className="me" href={makeHash({ tab: "account" })} aria-current={tab === "account" ? "page" : undefined}><Icon name="account" />{account.status === "member" ? account.nickname : "로그인"}</a>
    </header>
  );
}

type ScreenProps = { route: Route; account: Account; guides: GuideBook; saved: Saved; onSave: (saved: Saved) => void };

function Screen({ route, account, guides, saved, onSave }: ScreenProps) {
  const [selected, setSelected] = useState(0);
  const context = { roster: saved.roster, guides };
  const party = saved.parties[selected]!;
  const saveParty = (changed: Party) => onSave({ ...saved, parties: saved.parties.map((old, i) => (i === selected ? changed : old)) });
  const target: PickTarget = { number: selected + 1, pick: (members) => {
    saveParty(members);
    location.hash = makeHash({ tab: "party", shared: null });
  } };
  const tabs = <PartyTabs label="내 파티" parties={saved.parties} selected={selected} onSelect={setSelected} />;
  switch (route.tab) {
    case "lobby": return <LobbyView account={account} context={context} party={party} />;
    case "character": return <RosterView selected={route.id} guides={guides} roster={saved.roster} onChange={(roster) => onSave({ ...saved, roster })} target={target} />;
    case "party": return <PartyView context={context} shared={route.shared} tabs={tabs} party={party} onChange={saveParty} target={target} />;
    case "tier": return <TierView guides={guides} roster={saved.roster} />;
    case "items": return <ItemsView guides={guides} roster={saved.roster} />;
    case "news": return <NewsView />;
    case "safes": return <SafesView />;
    case "gifts": return <GiftsView />;
    case "feedback": return <FeedbackView account={account} />;
    case "account": return <AccountView account={account} saved={saved} />;
    case "posts": return <PostListView />;
    case "post": return <PostView key={route.id} id={route.id} account={account} context={context} target={target} />;
    case "write": return <WriteView account={account} parties={saved.parties} selected={selected} />;
    case "edit": return <EditView id={route.id} account={account} context={context} />;
  }
}

export function App() {
  const { route, error } = useRoute();
  const account = useAccount();
  const { saved, setSaved, saveError } = useSaved(account);
  const guides = usePolledJson<GuideSnapshot>("data/guides.json");
  return (
    <>
      <Header tab={route?.tab} account={account} />
      <main>
        {saveError && <p className="alert" role="alert">계정에 저장하지 못했습니다. {saveError}</p>}
        {!guides.data ? <p className="empty">{guides.error ?? "육성 자료를 읽는 중입니다."}</p>
          : route === null ? <p className="empty">링크를 열 수 없습니다. {error}</p>
          : account.status === "loading" ? <p className="empty">계정을 확인하는 중입니다.</p>
          : account.status === "error" ? <p className="empty">계정의 기록을 읽지 못했습니다. {account.message} <button className="key" onClick={leaveAccount}>로그아웃</button></p>
          : <Screen route={route} account={account} guides={guides.data.guides} saved={saved} onSave={setSaved} />}
      </main>
      <footer>실버 팰리스의 비공식 팬 제작물입니다. 캐릭터, 동기, 깨달음, 장비, 지도 그림의 권리는 게임사에 있습니다. <a href={makeHash({ tab: "feedback" })}>버그 제보와 건의</a></footer>
    </>
  );
}
