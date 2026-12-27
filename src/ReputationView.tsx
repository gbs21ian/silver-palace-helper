import { useEffect, useState } from "react";
import type { Roster } from "../shared/growth.ts";
import { DAILY_INCOMES, MAX_REFILLS, MAX_REPUTATION, ONCE_INCOMES, STOPS, calculateDailyExp, countDaysTo, countExpTo, describeArrival, findBlockingTrial, findReachedStory, findTrial, getNextExp, type Income, type Reputation, type Stop, type Trial } from "../shared/reputation.ts";
import { CharacterLink } from "./CharacterLink.tsx";
import { LevelInput } from "./LevelInput.tsx";
import { readReputation, writeReputation } from "./savedReputation.ts";

type InputProps = { reputation: Reputation; onChange: (reputation: Reputation) => void };

function ExpInput({ reputation, onChange }: InputProps) {
  const next = getNextExp(reputation.level);
  const commitText = (input: HTMLInputElement) => {
    const exp = Number(input.value);
    if (Number.isInteger(exp) && exp >= 0 && exp < next) onChange({ ...reputation, exp });
    else input.value = String(reputation.exp);
  };
  return (
    <label className="exp">이번 레벨에서 모은 명성
      <span><input key={`${reputation.level}-${reputation.exp}`} inputMode="numeric" maxLength={5} defaultValue={reputation.exp} onFocus={(e) => e.target.select()} onBlur={(e) => commitText(e.target)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />/{next.toLocaleString()}</span>
    </label>
  );
}

function ReputationInput({ reputation, onChange }: InputProps) {
  const { level, hasPassed, doesRoaming, doesVitality, refills } = reputation;
  const trial = findTrial(level);
  return (
    <div className="myfame">
      <h3>내 명성</h3>
      <LevelInput level={level} onChange={(next) => onChange({ ...reputation, level: next, exp: 0, hasPassed: false })} />
      {trial && <label className="check"><input type="checkbox" checked={hasPassed} onChange={() => onChange({ ...reputation, exp: 0, hasPassed: !hasPassed })} />「{trial.name}」을 통과했습니다</label>}
      {level < MAX_REPUTATION && !findBlockingTrial(reputation) && <ExpInput reputation={reputation} onChange={onChange} />}
      <h3>매일 하는 것</h3>
      <label className="check"><input type="checkbox" checked={doesRoaming} onChange={() => onChange({ ...reputation, doesRoaming: !doesRoaming })} />도시 유람 100까지</label>
      <label className="check"><input type="checkbox" checked={doesVitality} onChange={() => onChange({ ...reputation, doesVitality: !doesVitality })} />기력 240 모두 쓰기</label>
      <label className="exp">결정으로 기력 채우기<select value={refills} onChange={(e) => onChange({ ...reputation, refills: Number(e.target.value) })}>{Array.from({ length: MAX_REFILLS + 1 }, (_, count) => <option key={count} value={count}>{count}회</option>)}</select></label>
      <p className="daily">하루 <b>{calculateDailyExp(reputation).toLocaleString()}</b></p>
    </div>
  );
}

/** 시험 보스의 레벨까지 키운 보유 캐릭터를 보여 준다. */
function TrialReadiness({ trial, roster }: { trial: Trial; roster: Roster }) {
  const owned = Object.entries(roster).sort(([, a], [, b]) => b.level - a.level);
  const ready = owned.filter(([, growth]) => growth.level >= trial.bossLevel);
  return (
    <>
      <p>상대는 {trial.boss}이고 권장 레벨은 {trial.bossLevel}입니다.{trial.resist && ` ${trial.resist} 피해를 40% 줄여 받으니 다른 속성으로 가세요.`}</p>
      {owned.length > 0 && <p>보유 캐릭터 {owned.length}명 중 {trial.bossLevel}레벨 이상은 {ready.length}명입니다.{ready.length < 4 && " 가장 많이 키운 캐릭터부터 올리세요."}</p>}
      <div className="users">{owned.slice(0, 4).map(([id, growth]) => <CharacterLink key={id} id={id} note={`${growth.level}레벨`} />)}</div>
    </>
  );
}

function BlockedAdvice({ trial, roster }: { trial: Trial; roster: Roster }) {
  return (
    <>
      <h3>명성이 멈췄습니다. 「{trial.name}」을 통과하세요</h3>
      <p>탐정 사무소 다락방의 거울에서 도전합니다. 기력은 들지 않습니다.</p>
      <TrialReadiness trial={trial} roster={roster} />
      <p className="warn">통과하기 전에는 명성을 받지 못합니다. 의뢰 보고와 단계별 계획의 보상 받기는 통과한 뒤로 미루세요.</p>
    </>
  );
}

function NextAdvice({ reputation, roster, now }: { reputation: Reputation; roster: Roster; now: number }) {
  const next = STOPS.find((stop) => stop.level > reputation.level);
  if (!next) return <h3>명성을 끝까지 올렸습니다</h3>;
  const days = countDaysTo(next.level, reputation);
  return (
    <>
      <h3>다음 관문은 명성 {next.level}, {countExpTo(next.level, reputation).toLocaleString()} 남았습니다</h3>
      <p>{days === null ? "매일 하는 것을 하나 이상 고르면 걸리는 날을 계산합니다." : `매일 하는 것만으로 ${describeArrival(days, now)} 도착합니다. 스토리와 의뢰를 하면 더 빠릅니다.`}</p>
      {next.story && <p>{next.story.scene}에서 스토리가 멈춥니다. {next.story.conditions.join(", ")}도 미리 끝내 두세요.</p>}
      {next.trial && <TrialReadiness trial={next.trial} roster={roster} />}
    </>
  );
}

function StoryAdvice({ level }: { level: number }) {
  const stop = findReachedStory(level);
  if (!stop) return null;
  return <p className="note">명성 {stop.level}을 채웠는데 {stop.story.scene}이 열리지 않으면 {stop.story.conditions.join(", ")} 중 끝내지 않은 것이 있는지 확인하세요.</p>;
}

type StopRowProps = { stop: Stop; reputation: Reputation; now: number };

function StopRow({ stop, reputation, now }: StopRowProps) {
  const { level, trial, story, unlocks } = stop;
  const isBlocking = level === reputation.level && findBlockingTrial(reputation) !== null;
  const isPassed = level <= reputation.level && !isBlocking;
  const days = isPassed || isBlocking ? null : countDaysTo(level, reputation);
  return (
    <li className="stop" data-state={isBlocking ? "blocked" : isPassed ? "passed" : "ahead"}>
      <b className="code">{level}</b>
      <span className="text">
        {trial && <><b>「{trial.name}」 시험</b><small>{trial.boss}, 권장 레벨 {trial.bossLevel}. 통과하면 캐릭터를 {trial.characterCap}레벨까지 키웁니다.</small></>}
        {story && <><b>{story.scene}</b><small>조건: {story.conditions.join(", ")}</small></>}
        {unlocks && <small>{unlocks}</small>}
      </span>
      <span className="when"><b>{isBlocking ? "여기서 멈춤" : isPassed ? "지남" : `${countExpTo(level, reputation).toLocaleString()} 남음`}</b>{days !== null && <small>{describeArrival(days, now)}</small>}</span>
    </li>
  );
}

function IncomeList({ title, incomes }: { title: string; incomes: Income[] }) {
  return <div className="district"><h3>{title}</h3><ul>{incomes.map(({ name, amount, note }) => <li key={name} className="income"><span className="text"><b>{name}</b><small>{note}</small></span><b className="code">{amount}</b></li>)}</ul></div>;
}

export function ReputationView({ roster }: { roster: Roster }) {
  const [reputation, setReputation] = useState(readReputation);
  useEffect(() => writeReputation(reputation), [reputation]);
  const now = Date.now();
  const trial = findBlockingTrial(reputation);
  return (
    <>
      <section>
        <h2>명성 막힘 해결</h2>
        <p className="hint">지금 명성을 고르면 왜 막혔는지, 다음에 어디서 막히는지 알려 줍니다. 이 브라우저에만 저장됩니다.</p>
        <div className="fame">
          <ReputationInput reputation={reputation} onChange={setReputation} />
          <div className="advice" data-blocked={trial !== null}>
            {trial ? <BlockedAdvice trial={trial} roster={roster} /> : <NextAdvice reputation={reputation} roster={roster} now={now} />}
            <StoryAdvice level={reputation.level} />
          </div>
        </div>
      </section>
      <section>
        <h2>막히는 곳</h2>
        <p className="hint">20부터 10레벨마다 시험을 통과해야 명성이 다시 오르고, 16, 26, 30, 34에서는 메인 스토리가 멈춥니다. 날짜는 매일 하는 것만 계산했고, 시험은 도착한 날 바로 통과한다고 봤습니다.</p>
        <ul className="stops">{STOPS.map((stop) => <StopRow key={stop.level} stop={stop} reputation={reputation} now={now} />)}</ul>
      </section>
      <section>
        <h2>명성을 얻는 곳</h2>
        <div className="incomes"><IncomeList title="반복" incomes={DAILY_INCOMES} /><IncomeList title="한 번만" incomes={ONCE_INCOMES} /></div>
        <p className="hint">필요한 명성과 획득량은 Silver Palace Wiki와 silverpalacebuild.com, 관문의 한국어 이름과 조건은 게임와이와 공략 사이트의 자료입니다. 보스의 저항 속성은 비공개 테스트 때의 값입니다.</p>
      </section>
    </>
  );
}
