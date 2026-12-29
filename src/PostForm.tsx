import type { FormEvent, ReactNode } from "react";
import type { Party, PartyContext } from "../shared/party.ts";
import { BODY_MAX, TITLE_MAX } from "../shared/post.ts";
import type { Account, Member } from "./account.ts";
import { isDenied } from "./firebase.ts";
import { Lineup } from "./Lineup.tsx";
import { createPost, readPost, updatePost } from "./posts.ts";
import { makeHash } from "./route.ts";
import { Status } from "./Status.tsx";
import { useLoaded } from "./useLoaded.ts";
import { useTask } from "./useTask.ts";

type PostText = { title: string; body: string };
type PostFormProps = { members: string[]; context: PartyContext; initial: PostText; submitLabel: string; onSubmit: (text: PostText) => Promise<string> };

/** onSubmit은 저장한 글의 id를 돌려주고, 저장되면 그 글로 옮겨 간다. */
function PostForm({ members, context, initial, submitLabel, onSubmit }: PostFormProps) {
  const { isBusy, message, run } = useTask();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = { title: String(form.get("title")).trim(), body: String(form.get("body")).trim() };
    run(async () => {
      if (!text.title || !text.body) throw new Error("제목과 설명을 모두 적어 주세요.");
      location.hash = makeHash({ tab: "post", id: await onSubmit(text) });
      return "";
    });
  };
  return (
    <form className="sheet" onSubmit={submit}>
      <Lineup members={members} context={context} />
      <label>제목<input name="title" required maxLength={TITLE_MAX} defaultValue={initial.title} placeholder="예: 렉스 공명 파티, 무과금 기준" /></label>
      <label>설명<textarea name="body" required rows={10} maxLength={BODY_MAX} defaultValue={initial.body} placeholder="스킬 순서, 장비, 어느 콘텐츠에서 썼는지 적어 주세요." /></label>
      <p className="actions"><button className="key primary" disabled={isBusy}>{submitLabel}</button><span role="status">{message}</span></p>
    </form>
  );
}

async function submitNewPost(author: Member, text: PostText, members: string[]): Promise<string> {
  try {
    return await createPost(author, text, members);
  } catch (error) {
    throw isDenied(error) ? new Error("서버가 글을 받지 않았습니다. 공략은 1분에 한 편만 올릴 수 있으니 잠시 뒤 다시 누르세요.") : error;
  }
}

type WriteViewProps = { account: Account; context: PartyContext; tabs: ReactNode; party: Party };

export function WriteView({ account, context, tabs, party }: WriteViewProps) {
  const members = party.filter((id) => id !== null);
  return (
    <section>
      <h2>내 파티 공유하기</h2>
      {tabs}
      {members.length < party.length ? <p className="empty">먼저 <a href={makeHash({ tab: "party", shared: null })}>파티 만들기</a>에서 네 자리를 모두 채우세요.</p>
        : account.status !== "member" ? <p className="empty">공략을 올리려면 <a href={makeHash({ tab: "account" })}>로그인</a>이 필요합니다. 짠 파티는 그대로 남아 있으며, 처음 가입하면 계정으로 옮겨집니다.</p>
        : <PostForm members={members} context={context} initial={{ title: "", body: "" }} submitLabel="공략 올리기" onSubmit={(text) => submitNewPost(account, text, members)} />}
    </section>
  );
}

export function EditView({ id, account, context }: { id: string; account: Account; context: PartyContext }) {
  const { data: post, error } = useLoaded(id, () => readPost(id));
  if (!post) return <Status error={error} waiting="공략을 읽는 중입니다." />;
  if (account.status !== "member" || account.uid !== post.uid) return <p className="empty">글쓴이만 고칠 수 있습니다.</p>;
  return (
    <section>
      <h2>공략 고치기</h2>
      <PostForm members={post.members} context={context} initial={post} submitLabel="고친 내용 저장" onSubmit={async (text) => { await updatePost(id, text); return id; }} />
    </section>
  );
}
