import { useEffect, useState } from "react";
import { getCharacter } from "../shared/characters.ts";
import { assertParty } from "../shared/post.ts";

export type Route = { tab: "lobby" } | { tab: "character"; id: string } | { tab: "party"; shared: string[] | null } | { tab: "tier" } | { tab: "items" } | { tab: "news" } | { tab: "safes" } | { tab: "gifts" } | { tab: "feedback" } | { tab: "account" }
  | { tab: "posts" } | { tab: "post"; id: string } | { tab: "write" } | { tab: "edit"; id: string };

/** 메뉴에 문양과 함께 나오는 화면 */
export type MenuRoute = Exclude<Route, { tab: "post" | "edit" | "feedback" }>;

export function makeHash(route: Route): string {
  if (route.tab === "lobby") return "#/";
  if ("id" in route) return `#/${route.tab}/${route.id}`;
  if (route.tab === "party" && route.shared) return `#/party/${route.shared.join(".")}`;
  return `#/${route.tab}`;
}

export function parseHash(hash: string): Route {
  const [, tab, value] = hash.split("/");
  if (!tab) return { tab: "lobby" };
  if (tab === "character" && value) return { tab, id: getCharacter(value).id };
  if (tab === "party") return { tab, shared: value ? assertParty(value.split(".")) : null };
  if ((tab === "post" || tab === "edit") && value) return { tab, id: value };
  if (tab === "tier" || tab === "items" || tab === "news" || tab === "safes" || tab === "gifts" || tab === "feedback" || tab === "account" || tab === "posts" || tab === "write") return { tab };
  throw new Error(`없는 화면입니다: ${hash}`);
}

type RouteState = { route: Route; error: null } | { route: null; error: string };

/** 주소는 다른 사람이 보낸 링크일 수 있으므로, 잘못된 주소는 화면에 원인을 보여 준다. */
function readRoute(): RouteState {
  try {
    return { route: parseHash(location.hash), error: null };
  } catch (error) {
    return { route: null, error: (error as Error).message };
  }
}

export function useRoute(): RouteState {
  const [state, setState] = useState(readRoute);
  useEffect(() => {
    const update = () => setState(readRoute());
    addEventListener("hashchange", update);
    return () => removeEventListener("hashchange", update);
  }, []);
  useEffect(() => { scrollTo(0, 0); }, [state.route?.tab]);
  return state;
}
