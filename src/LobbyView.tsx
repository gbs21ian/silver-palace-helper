import type { ReactNode } from "react";
import { CHARACTERS, getCharacter } from "../shared/characters.ts";
import { calculateMemberGrowth, type PartyContext } from "../shared/party.ts";
import type { Account } from "./account.ts";
import { Figure } from "./Figure.tsx";
import { Icon } from "./Icon.tsx";
import { Portrait } from "./Portrait.tsx";
import { PostRow } from "./PostRow.tsx";
import { listPosts } from "./posts.ts";
import { makeHash, type MenuRoute } from "./route.ts";
import { Status } from "./Status.tsx";
import { useLoaded } from "./useLoaded.ts";

const RECENT_COUNT = 4;

function MenuRow({ route, title, children }: { route: MenuRoute; title: string; children: ReactNode }) {
  return <li><a className="row" href={makeHash(route)}><span className="emblem"><Icon name={route.tab} /></span><span className="text"><b>{title}</b><small>{children}</small></span></a></li>;
}

/** 가장 많이 키운 캐릭터. 아무도 등록하지 않았으면 첫 캐릭터가 선다. */
function chooseHost(context: PartyContext): string {
  const growth = (id: string) => calculateMemberGrowth(id, context);
  return CHARACTERS.map((c) => c.id).reduce((best, id) => (growth(id) > growth(best) ? id : best));
}

function PlayerPlate({ account, context }: { account: Account; context: PartyContext }) {
  const owned = Object.keys(context.roster);
  const average = owned.length === 0 ? 0 : Math.round(owned.reduce((sum, id) => sum + calculateMemberGrowth(id, context), 0) / owned.length);
  return (
    <div className="player">
      <h2>{account.status === "member" ? account.nickname : "실팰 수첩"}</h2>
      <dl><div><dt>보유 캐릭터</dt><dd>{owned.length}<small>/{CHARACTERS.length}</small></dd></div><div><dt>평균 육성도</dt><dd>{average}<small>%</small></dd></div></dl>
      {account.status === "member" ? <a className="key" href={makeHash({ tab: "account" })}>내 계정</a>
        : <a className="key primary" href={makeHash({ tab: "account" })}>{account.status === "new" ? "닉네임 정하기" : "로그인 / 회원가입"}</a>}
    </div>
  );
}

function RecentPosts() {
  const { data, error } = useLoaded("recent", () => listPosts({ sort: "createdAt", member: null }, RECENT_COUNT, null));
  if (!data) return <Status error={error} waiting="공략을 읽는 중입니다." />;
  if (data.posts.length === 0) return <p className="empty">아직 올라온 공략이 없습니다. <a href={makeHash({ tab: "write" })}>첫 공략을 올려 보세요.</a></p>;
  return <ul className="rows">{data.posts.map((post) => <PostRow key={post.id} post={post} />)}</ul>;
}

type LobbyViewProps = { account: Account; context: PartyContext; party: (string | null)[] };

export function LobbyView({ account, context, party }: LobbyViewProps) {
  const host = chooseHost(context);
  const members = party.filter((id) => id !== null);
  return (
    <>
      <section className="stage lobby" data-element={getCharacter(host).element}>
        <Figure id={host} />
        <PlayerPlate account={account} context={context} />
        <nav aria-label="로비"><ul className="rows">
          <MenuRow route={{ tab: "party", shared: null }} title="파티 만들기">{members.length === 0 ? "직접 짜거나 자동으로 추천받습니다" : <span className="faces">{members.map((id) => <Portrait key={id} id={id} />)}</span>}</MenuRow>
          <MenuRow route={{ tab: "posts" }} title="파티 공략 보기">다른 사람이 올린 파티를 봅니다</MenuRow>
          <MenuRow route={{ tab: "write" }} title="내 파티 공유하기">지금 짠 파티에 설명을 붙여 올립니다</MenuRow>
          <MenuRow route={{ tab: "character", id: host }} title="내 캐릭터">육성 상황을 적고 다음에 할 일을 봅니다</MenuRow>
          <MenuRow route={{ tab: "tier" }} title="티어표">공개된 티어표 5개를 하나로 합쳤습니다</MenuRow>
          <MenuRow route={{ tab: "items" }} title="아이템">가진 아이템을 누구에게 줄지 찾습니다</MenuRow>
          <MenuRow route={{ tab: "news" }} title="쿠폰과 일정">쓸 수 있는 쿠폰과 픽업, 이벤트 기간을 봅니다</MenuRow>
          <MenuRow route={{ tab: "safes" }} title="금고 비밀번호">도시 금고의 번호와 위치를 지도에서 봅니다</MenuRow>
          <MenuRow route={{ tab: "reputation" }} title="명성 막힘 해결">왜 막혔는지, 다음에 어디서 막히는지 봅니다</MenuRow>
        </ul></nav>
      </section>
      <section>
        <h2>최근 올라온 공략</h2>
        <RecentPosts />
      </section>
    </>
  );
}
