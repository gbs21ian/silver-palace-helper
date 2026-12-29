import { useState, type FormEvent } from "react";
import { getCharacter } from "../shared/characters.ts";
import { scoreParty, type PartyContext } from "../shared/party.ts";
import { REPORT_REASONS, type Post } from "../shared/post.ts";
import type { Account, Member } from "./account.ts";
import { CopyLink } from "./CopyLink.tsx";
import { Figure } from "./Figure.tsx";
import { isDenied } from "./firebase.ts";
import { Icon } from "./Icon.tsx";
import { PartyTabs } from "./PartyTabs.tsx";
import { ScoreDetails } from "./PartyView.tsx";
import { formatDate } from "./PostRow.tsx";
import { PickButton, type PickTarget } from "./PickButton.tsx";
import { changeLike, deletePost, readMyLike, readPost, reportPost } from "./posts.ts";
import { makeHash } from "./route.ts";
import { Status } from "./Status.tsx";
import { useLoaded } from "./useLoaded.ts";
import { useTask } from "./useTask.ts";

function LikeButton({ post, member }: { post: Post; member: Member }) {
  const { data, error, setData } = useLoaded(`${post.id} ${member.uid}`, async () => ({ isLiked: await readMyLike(post.id, member.uid), likes: post.likes }));
  const { isBusy, message, run } = useTask();
  if (!data) return <span role="status">{error}</span>;
  const toggle = () => run(async () => {
    await changeLike(post.id, member.uid, !data.isLiked);
    setData({ isLiked: !data.isLiked, likes: data.likes + (data.isLiked ? -1 : 1) });
    return "";
  });
  return <><button className="key" aria-pressed={data.isLiked} disabled={isBusy} onClick={toggle}><Icon name="like" />추천 {data.likes}</button><span role="status">{message}</span></>;
}

async function sendReport(postId: string, uid: string, reason: string): Promise<void> {
  try {
    await reportPost(postId, uid, reason);
  } catch (error) {
    throw isDenied(error) ? new Error("이미 신고했거나 지워진 글입니다.") : error;
  }
}

function ReportForm({ post, member }: { post: Post; member: Member }) {
  const { isBusy, message, run } = useTask();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reason = String(new FormData(event.currentTarget).get("reason"));
    run(async () => {
      await sendReport(post.id, member.uid, reason);
      return "신고했습니다. 운영자가 확인합니다.";
    });
  };
  return (
    <details><summary>신고</summary>
      <form onSubmit={submit}>
        {REPORT_REASONS.map((reason) => <label key={reason} className="check"><input type="radio" name="reason" value={reason} required />{reason}</label>)}
        <p className="actions"><button className="key" disabled={isBusy}>신고 보내기</button><span role="status">{message}</span></p>
      </form>
    </details>
  );
}

function DeleteButton({ post }: { post: Post }) {
  const { isBusy, message, run } = useTask();
  const remove = () => run(async () => {
    if (!confirm(`"${post.title}" 공략을 지울까요? 되돌릴 수 없습니다.`)) return "";
    await deletePost(post.id);
    location.hash = makeHash({ tab: "posts" });
    return "";
  });
  return <><button className="key" disabled={isBusy} onClick={remove}>삭제</button><span role="status">{message}</span></>;
}

function PartyStage({ members, context }: { members: string[]; context: PartyContext }) {
  return (
    <div className="builder">
      <div className="slots">{members.map((memberId) => {
        const { name, element } = getCharacter(memberId);
        return <a key={memberId} className="slot" data-element={element} href={makeHash({ tab: "character", id: memberId })}><Figure id={memberId} /><span className="tag"><Icon name={element} /><b>{name}</b><small>{context.guides[memberId]!.role}</small></span></a>;
      })}</div>
      <div><p className="hint">내 육성 상황으로 계산한 점수입니다.</p><ScoreDetails score={scoreParty(members, context)} /></div>
    </div>
  );
}

type PostViewProps = { id: string; account: Account; context: PartyContext; target: PickTarget };

export function PostView({ id, account, context, target }: PostViewProps) {
  const { data: post, error } = useLoaded(id, () => readPost(id));
  const [shown, setShown] = useState(0);
  if (!post) return <Status error={error} waiting="공략을 읽는 중입니다." />;
  const member = account.status === "member" ? account : null;
  const members = post.parties[shown]!;
  const isMine = member?.uid === post.uid;
  return (
    <section className="post">
      <h2>{post.title}</h2>
      <p className="hint">{post.nickname}, {formatDate(post.createdAt)}</p>
      {post.parties.length > 1 && <PartyTabs label="공략의 파티" parties={post.parties} selected={shown} onSelect={setShown} />}
      <PartyStage members={members} context={context} />
      <p className="body">{post.body}</p>
      <div className="actions">
        {member ? <LikeButton post={post} member={member} /> : <a className="key" href={makeHash({ tab: "account" })}><Icon name="like" />로그인하고 추천 {post.likes}</a>}
        <PickButton members={members} target={target} />
        <CopyLink label="링크 복사" route={{ tab: "post", id }} />
        {isMine && <a className="key" href={makeHash({ tab: "edit", id })}>고치기</a>}
        {(isMine || member?.isAdmin) && <DeleteButton post={post} />}
      </div>
      {member && !isMine && <ReportForm post={post} member={member} />}
    </section>
  );
}
