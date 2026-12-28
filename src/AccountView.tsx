import type { FormEvent } from "react";
import { NICKNAME_MAX, NICKNAME_MIN } from "../shared/post.ts";
import { createMember, deleteAccount, leaveAccount, signIn, type Account, type Member } from "./account.ts";
import { deleteFeedback, listFeedback } from "./feedback.ts";
import { PostRow } from "./PostRow.tsx";
import { deleteReport, listMyPosts, listReports } from "./posts.ts";
import { makeHash } from "./route.ts";
import { Status } from "./Status.tsx";
import type { Saved } from "./storage.ts";
import { useLoaded } from "./useLoaded.ts";
import { useTask } from "./useTask.ts";

function SignInPanel() {
  const { isBusy, message, run } = useTask();
  return (
    <section className="gate">
      <h2>로그인 / 회원가입</h2>
      <p>로그인하면 육성 기록과 파티가 계정에 저장되어 다른 기기에서도 이어집니다. 공략을 올리고 추천할 수도 있습니다.</p>
      <p className="actions"><button className="key primary" disabled={isBusy} onClick={() => run(async () => { await signIn(); return ""; })}>Google로 계속하기</button></p>
      <p role="status">{message}</p>
      <p className="hint">처음이면 닉네임을 정하고 가입합니다. 다른 사람에게는 닉네임과 올린 공략만 보이고, 이메일과 육성 기록은 보이지 않습니다.</p>
    </section>
  );
}

function NicknamePanel({ uid, saved }: { uid: string; saved: Saved }) {
  const { isBusy, message, run } = useTask();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nickname = String(new FormData(event.currentTarget).get("nickname")).trim();
    run(async () => {
      if (nickname.length < NICKNAME_MIN) throw new Error(`닉네임은 ${NICKNAME_MIN}자 이상이어야 합니다.`);
      await createMember(uid, nickname, saved);
      location.hash = makeHash({ tab: "lobby" });
      return "";
    });
  };
  return (
    <section className="gate">
      <h2>닉네임 정하기</h2>
      <p>공략에 표시되는 이름이며, 나중에 바꿀 수 없습니다. 이 브라우저에 적어 둔 육성 기록과 파티도 계정으로 복사합니다.</p>
      <form onSubmit={submit}>
        <label>닉네임<input name="nickname" required minLength={NICKNAME_MIN} maxLength={NICKNAME_MAX} autoComplete="off" placeholder={`${NICKNAME_MIN}~${NICKNAME_MAX}자`} /></label>
        <p className="actions"><button className="key primary" disabled={isBusy}>가입하기</button><button type="button" className="key" onClick={leaveAccount}>그만두기</button></p>
      </form>
      <p role="status">{message}</p>
    </section>
  );
}

function MyPosts({ uid }: { uid: string }) {
  const { data, error } = useLoaded(uid, () => listMyPosts(uid));
  if (!data) return <Status error={error} waiting="공략을 읽는 중입니다." />;
  return data.length === 0 ? <p className="empty">아직 올린 공략이 없습니다.</p> : <ul className="rows">{data.map((post) => <PostRow key={post.id} post={post} />)}</ul>;
}

/** 글을 지우는 버튼은 글 화면에 있다. 여기서는 신고를 읽고 닫는다. */
function ReportList() {
  const { data, error, setData } = useLoaded("reports", listReports);
  const { message, run } = useTask();
  if (!data) return <Status error={error} waiting="신고를 읽는 중입니다." />;
  if (data.length === 0) return <p className="empty">처리할 신고가 없습니다.</p>;
  const close = (id: string) => run(async () => {
    await deleteReport(id);
    setData(data.filter((report) => report.id !== id));
    return "신고를 닫았습니다.";
  });
  return (
    <>
      <ul className="rows">{data.map(({ id, postId, reason }) => <li key={id} className="row"><span className="text"><b>{reason}</b><a href={makeHash({ tab: "post", id: postId })}>신고된 글 보기</a></span><button className="key" onClick={() => close(id)}>신고 닫기</button></li>)}</ul>
      <p role="status">{message}</p>
    </>
  );
}

function FeedbackList() {
  const { data, error, setData } = useLoaded("feedback", listFeedback);
  const { message, run } = useTask();
  if (!data) return <Status error={error} waiting="건의를 읽는 중입니다." />;
  if (data.length === 0) return <p className="empty">읽을 건의가 없습니다.</p>;
  const close = (id: string) => run(async () => {
    await deleteFeedback(id);
    setData(data.filter((feedback) => feedback.id !== id));
    return "건의를 지웠습니다.";
  });
  return (
    <>
      <ul className="rows">{data.map(({ id, kind, body, createdAt }) => <li key={id} className="row"><span className="text"><b>{kind}</b><span className="note">{body}</span><small>{createdAt.toLocaleString("ko-KR")}</small></span><button className="key" onClick={() => close(id)}>지우기</button></li>)}</ul>
      <p role="status">{message}</p>
    </>
  );
}

function MemberPanel({ member }: { member: Member }) {
  const { isBusy, message, run } = useTask();
  const removeAccount = () => run(async () => {
    if (!confirm("탈퇴하면 계정의 육성 기록과 올린 공략, 추천이 모두 지워지고 되돌릴 수 없습니다. 본인 확인을 위해 Google 로그인 창이 다시 열립니다. 탈퇴할까요?")) return "";
    await deleteAccount();
    return "";
  });
  return (
    <>
      <section className="gate">
        <h2>{member.nickname}</h2>
        <p>육성 기록과 파티가 이 계정에 저장됩니다. 로그아웃하면 이 브라우저에 따로 저장된 기록이 보입니다.</p>
        <p className="actions"><button className="key" onClick={leaveAccount}>로그아웃</button><button className="key" disabled={isBusy} onClick={removeAccount}>회원 탈퇴</button></p>
        <p role="status">{message}</p>
      </section>
      <section><h2>내가 올린 공략</h2><MyPosts uid={member.uid} /></section>
      {member.isAdmin && <section><h2>들어온 신고</h2><ReportList /></section>}
      {member.isAdmin && <section><h2>버그 제보와 건의</h2><FeedbackList /></section>}
    </>
  );
}

export function AccountView({ account, saved }: { account: Account; saved: Saved }) {
  if (account.status === "member") return <MemberPanel member={account} />;
  if (account.status === "new") return <NicknamePanel uid={account.uid} saved={saved} />;
  return <SignInPanel />;
}
