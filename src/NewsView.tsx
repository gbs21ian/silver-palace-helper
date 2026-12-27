import type { Coupon, NewsSnapshot, Notice } from "../shared/news.ts";
import { SCHEDULE, describeRemaining, describeTiming, findPhase, formatDate, formatPeriod, listCurrent, parseEnd, placeBar, placeTime, type ScheduleItem } from "../shared/schedule.ts";
import { usePolledJson } from "./api.ts";
import { Portrait } from "./Portrait.tsx";
import { Status } from "./Status.tsx";
import { useTask } from "./useTask.ts";

const NOTICE_URL = "https://silverpalace.elementagames.com/ko-kr/newsDetail?id=";

function CouponRow({ coupon }: { coupon: Coupon }) {
  const { message, run } = useTask();
  const copy = () => run(async () => {
    await navigator.clipboard.writeText(coupon.code);
    return "복사했습니다.";
  });
  return (
    <li className="row coupon">
      <span className="text"><b>{coupon.code}</b><small>{coupon.rewards.join(", ")}</small><small>{coupon.addedAt} 추가 <span role="status">{message}</span></small></span>
      <button className="key" aria-label={`${coupon.code} 복사`} onClick={copy}>복사</button>
    </li>
  );
}

function ScheduleRow({ item, now }: { item: ScheduleItem; now: number }) {
  const { left, right } = placeBar(item);
  return (
    <li className="period" data-phase={findPhase(item, now)}>
      {item.characterId && <Portrait id={item.characterId} />}
      <span className="text"><b>{item.name}</b><small>{item.note}</small></span>
      <span className="when"><b>{describeTiming(item, now)}</b><small>{formatPeriod(item)}</small></span>
      <span className="track" aria-hidden="true"><i data-open={item.end === null || item.end === "permanent"} style={{ left: `${left}%`, width: `${right - left}%` }} /><s style={{ left: `${placeTime(now)}%` }} /></span>
    </li>
  );
}

function Schedule({ now }: { now: number }) {
  const groups = SCHEDULE.map(({ title, items }) => ({ title, items: listCurrent(items, now) })).filter((group) => group.items.length > 0);
  if (groups.length === 0) return <p className="empty">등록한 일정이 모두 끝났습니다. 아래 공식 공지에서 새 일정을 확인하세요.</p>;
  return groups.map(({ title, items }) => (
    <div key={title} className="calendar"><h3>{title}</h3><ul>{items.map((item) => <ScheduleRow key={item.name + item.start} item={item} now={now} />)}</ul></div>
  ));
}

function NoticeRow({ notice, now }: { notice: Notice; now: number }) {
  const { endsAt } = notice;
  return (
    <li><a className="row" href={NOTICE_URL + notice.id} target="_blank" rel="noreferrer">
      <span className="text"><b>{notice.title}</b><small>{formatDate(notice.publishedAt)} 공지{endsAt && `, ${formatDate(endsAt)}까지`}</small></span>
      {endsAt && <small>{now < parseEnd(endsAt) ? describeRemaining(endsAt, now) : "종료"}</small>}
    </a></li>
  );
}

export function NewsView() {
  const { data, error } = usePolledJson<NewsSnapshot>("data/news.json");
  const now = Date.now();
  if (!data) return <Status error={error} waiting="쿠폰과 일정을 읽는 중입니다." />;
  return (
    <>
      <section>
        <h2>쿠폰</h2>
        <p className="hint">게임의 설정에 있는 계정 메뉴에서 입력하고, 보상은 우편함에서 받습니다. 캐릭터마다 한 번씩 쓸 수 있습니다.</p>
        {data.coupons.length === 0 ? <p className="empty">지금 쓸 수 있는 쿠폰이 없습니다.</p> : <ul className="rows coupons">{data.coupons.map((coupon) => <CouponRow key={coupon.code} coupon={coupon} />)}</ul>}
      </section>
      <section>
        <h2>일정</h2>
        <p className="hint">공식 버전 일정표를 옮겼습니다. 시각은 아시아 서버의 한국 시간입니다. 막대의 세로선이 지금입니다.</p>
        <Schedule now={now} />
      </section>
      <section>
        <h2>공식 이벤트 공지</h2>
        <ul className="rows">{data.notices.map((notice) => <NoticeRow key={notice.id} notice={notice} now={now} />)}</ul>
        <p className="hint">쿠폰은 <a href="https://www.gacha.gg/silver-palace/codes" target="_blank" rel="noreferrer">gacha.gg</a>, 공지는 공식 홈페이지에서 {new Date(data.collectedAt).toLocaleString("ko-KR", { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}에 가져왔습니다.</p>
      </section>
    </>
  );
}
