export type RankedTeam = { members: [string, string, string, string]; dps: number };
export type TeamRanking = { url: string; teams: RankedTeam[] };

/**
 * 아카라이브 "실버 팰리스 캐릭터 도감 1.0"의 파티 순위 이미지를 옮긴 값(2026-12-27 확인).
 * dps는 같은 딜러의 1위 파티를 100으로 둔 추정값이라 딜러끼리는 비교할 수 없다.
 * 원문이 이미지라서 자동으로 갱신되지 않는다. 원문이 바뀌면 이 파일을 고친다.
 */
export const TEAM_RANKINGS: Record<string, TeamRanking> = {
  cinderella: { url: "https://arca.live/b/silverpalace/192431393", teams: [
    { members: ["cinderella", "tinsley", "cynthia", "gratia"], dps: 100 },
    { members: ["cinderella", "tinsley", "cynthia", "feys"], dps: 92 },
    { members: ["cinderella", "tinsley", "gucia", "gratia"], dps: 90 },
    { members: ["cinderella", "cordelia", "cynthia", "gratia"], dps: 86 },
    { members: ["cinderella", "cordelia", "cynthia", "feys"], dps: 79 },
  ] },
  detective: { url: "https://arca.live/b/silverpalace/192745617", teams: [
    { members: ["detective", "tinsley", "cynthia", "susan"], dps: 100 },
    { members: ["detective", "cordelia", "cynthia", "susan"], dps: 83 },
    { members: ["detective", "tinsley", "susan", "feys"], dps: 78 },
    { members: ["detective", "cordelia", "cynthia", "firtho"], dps: 76 },
    { members: ["detective", "cordelia", "susan", "feys"], dps: 67 },
  ] },
  rex: { url: "https://arca.live/b/silverpalace/192120267", teams: [
    { members: ["rex", "tinsley", "cynthia", "morgane"], dps: 100 },
    { members: ["rex", "tinsley", "grimm", "gratia"], dps: 67 },
    { members: ["rex", "grimm", "cynthia", "gratia"], dps: 60 },
    { members: ["rex", "lorin", "grimm", "gratia"], dps: 55 },
    { members: ["rex", "lorin", "grimm", "gucia"], dps: 52 },
  ] },
  alf: { url: "https://arca.live/b/silverpalace/192121951", teams: [
    { members: ["alf", "tinsley", "cynthia", "morgane"], dps: 100 },
    { members: ["alf", "tinsley", "morgane", "gratia"], dps: 86 },
    { members: ["alf", "tinsley", "cynthia", "gratia"], dps: 81 },
    { members: ["alf", "cordelia", "morgane", "cynthia"], dps: 78 },
    { members: ["alf", "kaboom", "morgane", "gratia"], dps: 69 },
  ] },
  bentham: { url: "https://arca.live/b/silverpalace/192122202", teams: [
    { members: ["bentham", "tinsley", "cynthia", "argos"], dps: 100 },
    { members: ["bentham", "tinsley", "argos", "gratia"], dps: 88 },
    { members: ["bentham", "lorin", "argos", "gratia"], dps: 67 },
    { members: ["bentham", "lorin", "cynthia", "argos"], dps: 65 },
  ] },
};

export type RankedEntry = { dealer: string; rank: number; url: string; team: RankedTeam };

export function listRankedTeams(): RankedEntry[] {
  return Object.entries(TEAM_RANKINGS).flatMap(([dealer, { url, teams }]) => teams.map((team, i) => ({ dealer, rank: i + 1, url, team })));
}

export const DEALERS = Object.keys(TEAM_RANKINGS);
export const TEAM_COUNT = listRankedTeams().length;

/** best는 DEALERS 순서이며, 그 딜러와 함께 들어간 파티 중 가장 높은 상대 DPS다. 함께 들어간 파티가 없으면 null */
export type Synergy = { id: string; count: number; best: (number | null)[] };

/** 딜러가 아닌 캐릭터마다 딜러별 궁합을 모은다. 딜러는 자기 순위표에만 나오므로 뺀다. */
export function buildSynergyTable(): Synergy[] {
  const entries = listRankedTeams();
  const partners = [...new Set(entries.flatMap((e) => e.team.members))].filter((id) => !DEALERS.includes(id));
  return partners.map((id) => {
    const joined = entries.filter((e) => e.team.members.includes(id));
    // 순위표는 DPS가 높은 순서라 처음 나온 파티가 가장 높다.
    return { id, count: joined.length, best: DEALERS.map((dealer) => joined.find((e) => e.dealer === dealer)?.team.dps ?? null) };
  }).sort((a, b) => b.count - a.count);
}
