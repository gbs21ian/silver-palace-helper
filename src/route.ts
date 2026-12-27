import { useEffect, useState } from "react";
import { CHARACTERS, getCharacter } from "../shared/characters.ts";
import { PARTY_SIZE } from "../shared/party.ts";

export type Route = { tab: "character"; id: string } | { tab: "party"; shared: string[] | null } | { tab: "tier" } | { tab: "items" };

export function makeHash(route: Route): string {
  if (route.tab === "character") return `#/character/${route.id}`;
  if (route.tab === "party" && route.shared) return `#/party/${route.shared.join(".")}`;
  return `#/${route.tab}`;
}

function parseSharedParty(text: string): string[] {
  const members = text.split(".");
  members.forEach(getCharacter);
  if (members.length !== PARTY_SIZE || new Set(members).size !== PARTY_SIZE) throw new Error("파티 링크에는 서로 다른 캐릭터 4명이 있어야 합니다.");
  return members;
}

export function parseHash(hash: string): Route {
  const [, tab, value] = hash.split("/");
  if (!tab) return { tab: "character", id: CHARACTERS[0]!.id };
  if (tab === "character" && value) return { tab, id: getCharacter(value).id };
  if (tab === "party") return { tab, shared: value ? parseSharedParty(value) : null };
  if (tab === "tier" || tab === "items") return { tab };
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
