import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ITEMS, findItems, findSignatureMotive, listPieceImages, type ItemKind } from "../shared/items.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { CHARACTERS, getCharacter } from "../shared/characters.ts";
import { NEW_GROWTH, calculateGrowth, listNextSteps, type Roster } from "../shared/growth.ts";
import { parseGuideRows } from "../shared/guide.ts";
import { parsePartyNote } from "../shared/partyNote.ts";
import { findNextInvestment, recommendParties, scoreParty } from "../shared/party.ts";
import { DEALERS, TEAM_COUNT, TEAM_RANKINGS, buildSynergyTable } from "../shared/teams.ts";
import { TIER_LISTS, buildTierConsensus } from "../shared/tierLists.ts";
import { parseCoupons } from "../server/coupons.ts";
import { parseEndsAt } from "../server/notices.ts";
import { SCHEDULE, describeTiming, findPhase, listCurrent, parseEnd } from "../shared/schedule.ts";
import { MAX_REPUTATION, NEW_REPUTATION, STOPS, calculateDailyExp, countDaysTo, countExpTo, describeArrival, findBlockingTrial, findReachedStory } from "../shared/reputation.ts";
import { SAFES, SEWERS, placeOnMap } from "../shared/safes.ts";
import { parseReputation } from "../src/savedReputation.ts";
import { parseSaved } from "../src/storage.ts";
import { makeHash, parseHash, type Route } from "../src/route.ts";

// 시트 1.0의 전투 스타일, 스킬 레벨, 핵심 돌파, 추천 파티 칸을 그대로 옮긴 표본
const SHEET: Record<string, [string, string, string, string]> = {
  "신데렐라": ["스킬 딜러", "10, 10, 10, 5\n\n 평타 = 스킬", "1, 2, 6", "코델리아 (틴슬리)\n신시아 2세 (붉은 장미)\n그라티아 (퍼소)"],
  "붉은 장미": ["스킬 서포터", "1, 1, 1, 1", "1, 5, 6", "연소파티 1순위 서포터\n\n(신데렐라, 알프)"],
  "알프": ["공명 딜러", "10, 10, 10, 5", "4, 6", "코델리아\n모르가네\n그라티아 (퍼소)"],
  "코델리아": ["스킬 제압", "10, 7, 7, 5", "2, 5", "연소파티 격파요원\n\n(신데렐라, 알프)"],
  "그라티아": ["생존 힐러", "1, 10, 1, 1", "2", "모든 파티 사용가능\n\n(만능 힐러, 서포터)"],
  "아르고스": ["전장 서포터", "1, 1, 1, 1", "1, 5", "벤담 파티 서포터\n\n(현시점 대체 불가)"],
  "벤담": ["공명 딜러", "10, 10, 10, 5", "1, 3", "아르고스\n틴슬리 (구시아)\n그라티아 (퍼소)"],
  "렉스": ["공명 딜러", "7, 10, 10, 5", "2, 5, 6", "틴슬리 (로른, 구시아)\n그림 (모르가네)\n그라티아 (퍼소)"],
  "로른": ["공명 제압", "10, 7, 7, 5", "5, 6", "틴슬리 없을 시\n제압의 신\n(연소팟은 코델리아)"],
  "그림": ["전장 서포터", "1, 1, 1, 1", "2, 5", "렉스 팟 서포터"],
  "탐정": ["스킬 딜러", "7 ~ 10, 10, 10, 5", "-", "틴슬리 (로른)\n수잔\n페시 (그라티아, 퍼소)"],
  "수잔": ["전장 서포터", "1, 1, 1, 1", "1", "탐정팟 대체불가 서포터"],
  "페시": ["생존 힐러", "1, 10, 1, 1", "1 (중요)", "탐정팟 힐러"],
  "퍼소": ["생존 힐러", "1, 10, 1, 1", "1, 2", "블루텅 파티 힐러\n다른 파티에서는 밀림"],
  "덜커덩 팀장": ["스킬 제압", "7, 7, 7, 5", "2, 5", "블루텅 파티 격파요원"],
  "블루텅": ["전장 서포터", "1, 1, 1, 1", "1, 5, 6", "덜커덕 팀장\n구시아\n퍼소"],
  "신시아 2세": ["전장 서포터", "1, 1, 1, 1", "1, 3, 5", "현시점 신데렐라 팟 서포터\n붉은 장미 출시 이후\n포지션 재검토"],
  "구시아": ["공명 서포터", "1, 1, 1, 1", "1, 2", "벤담, 블루텅 파티 서포터\n대부분 틴슬리와 세트로 출격"],
  "틴슬리": ["공명 제압", "10, 10, 10, 5", "2", "탐정, 렉스팟\n1순위 격파요원\n벤담, 신데렐라 사용 가능"],
  "모르가네": ["공명 서포터", "1, 1, 1, 1", "2", "현시점 알프팟에서\n유일하게 사용 중"],
};
const HEADER = ["캐릭명", "특성", "전투 스타일", "스킬 레벨"];
const makeRows = (sheet: typeof SHEET) => [HEADER, ...Object.entries(sheet).flatMap(([name, [style, skills, core, party]]) =>
  [["", "히어로", style, skills, "", "", "", "", core, party], [], [name]]), ["미출시", "가디언", "미공개"], [], ["분젠"]];

const { guides, unknownNames } = parseGuideRows(makeRows(SHEET));
const makeRoster = (ids: string[]): Roster => Object.fromEntries(ids.map((id) => [id, { ...NEW_GROWTH, level: 60 }]));

test("시트 표본에서 역할, 스킬 목표, 핵심 돌파를 읽는다", () => {
  assert.equal(guides.alf!.role, "딜러");
  assert.deepEqual(guides.detective!.skillTargets, [10, 10, 10, 5]);
  assert.deepEqual(guides.detective!.coreBreakthroughs, []);
  assert.deepEqual(unknownNames, ["분젠"]);
});

test("시트에 캐릭터가 빠지거나 형식이 바뀌면 이름을 밝히고 중단한다", () => {
  const { "렉스": _rex, ...rest } = SHEET;
  assert.throws(() => parseGuideRows(makeRows(rest)), /렉스/);
  assert.throws(() => parseGuideRows(makeRows({ ...SHEET, "알프": ["공명 딜러", "만렙", "", ""] })), /알프 스킬 레벨/);
});

test("서포터는 스킬 1레벨이 목표라서 스킬 단계를 띄우지 않는다", () => {
  const steps = listNextSteps(NEW_GROWTH, guides.cynthia!);
  assert.equal(steps.some((s) => s.title.startsWith("스킬")), false);
  assert.equal(steps.at(-1)!.title, "다음 핵심 돌파 1돌");
  assert.equal(calculateGrowth({ level: 80, skills: [1, 1, 1, 1], breakthrough: 0, hasMotive: true, hasEpiphany: true, gearPieces: [true, true, true, true] }, guides.cynthia!), 100);
});

const contextOf = (roster: Roster) => ({ roster, guides });

test("순위표 파티는 딜러 1명을 포함한 서로 다른 4명이고 DPS 내림차순이다", () => {
  for (const [dealer, { teams }] of Object.entries(TEAM_RANKINGS)) {
    for (const { members } of teams) {
      members.forEach(getCharacter);
      assert.equal(new Set(members).size, 4);
      assert.deepEqual(members.filter((id) => guides[id]!.role === "딜러"), [dealer]);
    }
    assert.deepEqual(teams.map((t) => t.dps), teams.map((t) => t.dps).sort((a, b) => b - a));
  }
});

test("육성도가 같으면 모든 딜러에게 순위표 1위 파티를 추천한다", () => {
  const parties = recommendParties(contextOf(makeRoster(Object.keys(guides))), false);
  assert.equal(parties.length, 5);
  for (const p of parties) assert.deepEqual([p.match!.rank, p.match!.isExact, p.ranking], [1, true, 40], p.members.join());
});

test("힐러 조건을 켜면 힐러가 있는 최상위 파티를 추천한다", () => {
  const [rex] = recommendParties(contextOf(makeRoster(["rex", "tinsley", "cynthia", "morgane", "grimm", "gratia"])), true);
  assert.deepEqual(new Set(rex!.members), new Set(["rex", "tinsley", "grimm", "gratia"]));
});

test("육성 차이가 크면 순위가 낮아도 키운 캐릭터를 쓴다", () => {
  const roster = makeRoster(["rex", "tinsley", "lorin", "grimm", "gratia"]);
  roster.tinsley = NEW_GROWTH;
  roster.lorin = { level: 80, skills: [10, 7, 7, 5], breakthrough: 0, hasMotive: true, hasEpiphany: true, gearPieces: [true, true, true, true] };
  const [best] = recommendParties(contextOf(roster), false);
  assert.ok(best!.members.includes("lorin") && !best!.members.includes("tinsley"));
});

test("딜러가 없거나 인원이 모자라면 추천이 없다", () => {
  assert.deepEqual(recommendParties(contextOf(makeRoster(["lorin", "grimm", "gratia", "feys"])), false), []);
  assert.deepEqual(recommendParties(contextOf(makeRoster(["rex", "grimm", "gratia"])), false), []);
});

test("아이템은 등록 순서가 아니라 시트에 적힌 순서로 찾는다", () => {
  assert.deepEqual(findItems("motives", "질서와 형벌의 수수께끼 (전용 동기)\n거울 속 너와 나 수수께끼").map((i) => i.names[0]), ["질서와 형벌", "거울 속 너와 나"]);
});

test("채용 횟수의 합은 파티마다 딜러를 뺀 3명씩이고, 궁합은 가장 높은 파티의 값이다", () => {
  const table = buildSynergyTable();
  assert.equal(table.reduce((sum, u) => sum + u.count, 0), TEAM_COUNT * 3);
  assert.deepEqual(DEALERS, ["cinderella", "detective", "rex", "alf", "bentham"]);
  assert.deepEqual(table.find((u) => u.id === "gratia")!.best, [100, null, 67, 86, 88]);
});

test("추천 파티 문구에서 추천, 대체, 설명 줄을 구분한다", () => {
  const read = (note: string) => parsePartyNote(note).map((l) => (l.kind === "slot" ? [l.picks.map((c) => c.id), l.alternates.map((c) => c.id)] : [l.text, l.mentioned.map((c) => c.id)]));
  assert.deepEqual(read("신시아 2세 (붉은 장미)\n\n틴슬리 (로른, 구시아)\n수잔"), [[["cynthia"], ["redrose"]], [["tinsley"], ["lorin", "gucia"]], [["susan"], []]]);
  assert.deepEqual(read("(연소팟은 코델리아)\n벤담, 블루텅 파티 서포터\n제압의 신"), [["(연소팟은 코델리아)", ["cordelia"]], ["벤담, 블루텅 파티 서포터", ["bentham", "bluetongue"]], ["제압의 신", []]]);
});

test("파티 링크는 만들고 읽을 수 있고, 잘못된 링크는 거부한다", () => {
  const route: Route = { tab: "party", shared: ["rex", "tinsley", "cynthia", "morgane"] };
  assert.deepEqual(parseHash(makeHash(route)), route);
  assert.throws(() => parseHash("#/party/rex.rex.alf.susan"), /서로 다른/);
  assert.throws(() => parseHash("#/character/nobody"), /nobody/);
  assert.throws(() => parseHash("#/nowhere"), /없는 화면/);
});

test("미보유 캐릭터가 있어도 점수를 내고, 점수가 가장 많이 오를 캐릭터를 고른다", () => {
  const context = contextOf(makeRoster(["rex", "gratia"]));
  assert.ok(scoreParty(["rex", "tinsley", "grimm", "gratia"], context).growth > 0);
  assert.equal(findNextInvestment(["rex", "tinsley", "grimm", "gratia"], context), "tinsley");
});

test("티어표마다 붉은 장미를 뺀 19명이 한 번씩 있고, 모두 1위로 둔 캐릭터가 종합 1위다", () => {
  const expected = CHARACTERS.map((c) => c.id).filter((id) => id !== "redrose").sort();
  for (const list of TIER_LISTS) assert.deepEqual(list.tiers.flatMap(([, ids]) => ids).sort(), expected, list.site);
  const consensus = buildTierConsensus();
  assert.equal(consensus[0]!.id, "cinderella");
  assert.equal(consensus.at(-1)!.id, "bluetongue");
  assert.deepEqual(consensus.filter((c) => c.tier === "S").map((c) => c.id).sort(), ["cinderella", "cynthia", "detective", "gratia", "rex", "tinsley"]);
});

test("시트 표기가 조금 달라도 아이템 그림을 찾고, 한 줄에 둘이면 둘 다 찾는다", () => {
  const findNames = (kind: ItemKind, text: string) => findItems(kind, text).map((item) => item.names[0]);
  assert.deepEqual(findNames("motives", "질서와 형별의 수수께끼 (고효율 동기, 5성)"), ["질서와 형벌"]);
  assert.deepEqual(findNames("gearSets", "백년의 지식, 도시의 나사 "), ["백년의 지식", "도시의 나사"]);
  assert.deepEqual(findNames("epiphanies", "ㄴ정화 딜러와 사용 시"), []);
  assert.equal(findSignatureMotive("형식주의 수수께끼 (전 동기)\n생사공존의 수수께끼 (전용 동기)")?.names[0], "생사 공존");
});

test("등록한 모든 캐릭터와 아이템의 그림 파일이 있다", () => {
  const paths = [...CHARACTERS.flatMap((c) => [`images/characters/${c.id}.webp`, `images/figures/${c.id}.webp`]), ...Object.values(ITEMS).flat().map((item) => item.image), ...ITEMS.gearSets.flatMap(listPieceImages)];
  assert.deepEqual(paths.filter((path) => !existsSync(join(import.meta.dirname, "../public", path))), []);
});

test("서버 규칙의 캐릭터 목록이 등록된 캐릭터와 같다", () => {
  const rules = readFileSync("firestore.rules", "utf8");
  const ids = rules.slice(rules.indexOf("members.hasOnly(["), rules.indexOf("]);")).match(/[a-z]+(?=')/g);
  assert.deepEqual(ids, CHARACTERS.map((c) => c.id));
});

test("개수로 적은 예전 장비 기록은 앞쪽 부위부터 켠 기록으로 옮긴다", () => {
  const { gearPieces: _, ...rest } = NEW_GROWTH;
  const party = [null, null, null, null];
  assert.deepEqual(parseSaved({ roster: { rex: { ...rest, setPieces: 3 } }, party }).roster.rex, { ...rest, gearPieces: [true, true, true, false] });
  const saved = { roster: { rex: { ...rest, gearPieces: [true, false, false, true] } }, party };
  assert.deepEqual(parseSaved(saved), saved);
  assert.throws(() => parseSaved({ roster: { rex: { ...rest, gearPieces: [true] } }, party }), /rex/);
});

const card = (code: string) => `<li class="card"><b>${code}</b><span>20,000<!-- --> </span><span class="x">Ounces</span><span>2<!-- --> </span><span>Science of All Things Vol. III</span><span>Added 26 Dec</span><button aria-label="Copy ${code}"></button></li>`;

test("쿠폰 페이지에서 코드와 보상을 읽고, 제목의 개수와 다르면 중단한다", () => {
  assert.deepEqual(parseCoupons(`<title>codes (December 2026): 1 working</title><ul>${card("SHIBUYA")}</ul>`), [{ code: "SHIBUYA", rewards: ["온스 ×20,000", "<만물 연구> 확장편 ×2"], addedAt: "12월 26일" }]);
  assert.throws(() => parseCoupons(`<title>codes: 2 working</title>${card("SHIBUYA")}`), /2개인데 1개/);
});

test("공지의 서버 시간과 한국 시간을 구분해 종료 시각을 읽는다", () => {
  assert.equal(parseEndsAt("<p>◆ 서버 오픈 후 ~ 2027/1/4 11:59:59 (서버 시간)</p>"), "2027-01-04T11:59:59+08:00");
  assert.equal(parseEndsAt("업데이트 이후 ~ <b>2027/1/25</b> 06:59:59 (KST)"), "2027-01-25T06:59:59+09:00");
  assert.equal(parseEndsAt("버전 일정표를 확인해 주세요."), null);
});

test("일정은 먼저 끝나는 순서로 놓이고, 끝난 것은 빠진다", () => {
  const [pickups] = SCHEDULE;
  const names = (time: string) => listCurrent(pickups!.items, Date.parse(time)).map((item) => item.name);
  assert.equal(names("2027-01-04T12:59:00+09:00")[0], "개미의 복수");
  assert.equal(names("2027-01-04T13:00:00+09:00")[0], "핏빛 성상에 피어난 장미");
  assert.equal(describeTiming(pickups!.items[0]!, Date.parse("2026-12-28T12:00:00+09:00")), "7일 남음");
  assert.equal(describeTiming(pickups!.items[2]!, Date.parse("2026-12-28T23:00:00+09:00")), "7일 뒤 시작");
  for (const item of SCHEDULE.flatMap((group) => group.items)) {
    if (item.characterId) getCharacter(item.characterId);
    if (item.end !== null && item.end !== "permanent") assert.ok(parseEnd(item.end) > Date.parse(item.start), item.name);
    assert.equal(findPhase(item, Date.parse("2026-12-01")), "upcoming");
  }
});

test("금고는 번호가 네 자리이고, 지도 안에 있으며, 하수도 금고는 그 하수도 그림 안에 있다", () => {
  assert.equal(SAFES.length, 36);
  assert.equal(new Set(SAFES.map((s) => s.id)).size, SAFES.length);
  assert.deepEqual(SAFES.filter((s) => !/^\d{4}$/.test(s.code) || !s.id.endsWith(s.code)), []);
  for (const { id, spot } of SAFES) {
    if (!spot) continue;
    const { left, top } = placeOnMap(spot);
    assert.ok(left > 2 && left < 98 && top > 2 && top < 98, id);
    if (!spot.sewer) continue;
    const { x, y, width, height } = SEWERS[spot.sewer].box;
    assert.ok(spot.x > x && spot.x < x + width && spot.y > y && spot.y < y + height, id);
  }
  assert.deepEqual(["images/map/city.webp", ...Object.values(SEWERS).map((s) => s.image)].filter((path) => !existsSync(join(import.meta.dirname, "../public", path))), []);
});

test("명성 표의 구간 합이 출처와 같고, 모은 명성을 뺀다", () => {
  assert.equal(MAX_REPUTATION, 80);
  const totals = [[20, 10_225], [30, 27_825], [40, 59_325], [50, 116_450], [60, 216_200], [70, 445_200], [80, 894_200]] as const;
  for (const [level, total] of totals) assert.equal(countExpTo(level, NEW_REPUTATION), total);
  assert.equal(countExpTo(28, { ...NEW_REPUTATION, level: 26, exp: 900 }), 1900 + 1975 - 900);
});

test("시험 레벨에서는 통과할 때까지 멈추고, 지나온 스토리 조건을 찾는다", () => {
  assert.equal(findBlockingTrial({ ...NEW_REPUTATION, level: 20 })?.name, "자아 극복·1");
  assert.equal(findBlockingTrial({ ...NEW_REPUTATION, level: 20, hasPassed: true }), null);
  assert.equal(findBlockingTrial({ ...NEW_REPUTATION, level: 26 }), null);
  assert.deepEqual([15, 16, 29, 30, 80].map((level) => findReachedStory(level)?.level), [undefined, 16, 26, 30, 34]);
  assert.deepEqual(STOPS.filter((s) => s.trial).map((s) => s.trial!.bossLevel - s.level), Array(6).fill(10));
});

test("걸리는 날은 매일 버는 명성으로 올림하고, 버는 것이 없으면 계산하지 않는다", () => {
  assert.equal(calculateDailyExp({ ...NEW_REPUTATION, refills: 6 }), 4500);
  assert.equal(countDaysTo(20, NEW_REPUTATION), 4);
  assert.equal(countDaysTo(20, { ...NEW_REPUTATION, doesRoaming: false, doesVitality: false }), null);
  assert.equal(describeArrival(4, Date.parse("2026-12-28T16:00:00Z")), "4일 뒤, 2027년 1월 2일쯤");
});

test("저장된 명성 기록은 그대로 읽고, 범위를 벗어나면 거부한다", () => {
  assert.deepEqual(parseReputation({ ...NEW_REPUTATION, level: 26, exp: 1899 }), { ...NEW_REPUTATION, level: 26, exp: 1899 });
  for (const wrong of [{ level: 81 }, { level: 26, exp: 1900 }, { refills: 7 }, { hasPassed: "yes" }]) assert.throws(() => parseReputation({ ...NEW_REPUTATION, ...wrong }), /명성 기록/);
});
