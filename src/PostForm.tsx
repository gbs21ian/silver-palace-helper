import { useState, type FormEvent, type ReactNode } from "react";
import type { Party, PartyContext } from "../shared/party.ts";
import { BODY_MAX, TITLE_MAX } from "../shared/post.ts";
import type { Account, Member } from "./account.ts";
import { isDenied } from "./firebase.ts";
import { Lineup } from "./Lineup.tsx";
import { Portrait } from "./Portrait.tsx";
import { createPost, readPost, updatePost } from "./posts.ts";
import { makeHash } from "./route.ts";
import { Status } from "./Status.tsx";
import { useLoaded } from "./useLoaded.ts";
import { useTask } from "./useTask.ts";

type PostText = { title: string; body: string };
type PostFormProps = { children: ReactNode; initial: PostText; submitLabel: string; onSubmit: (text: PostText) => Promise<string> };

/** onSubmit은 저장한 글의 id를 돌려주고, 저장되면 그 글로 옮겨 간다. */
function PostForm({ children, initial, submitLabel, onSubmit }: PostFormProps) {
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
      {children}
      <label>제목<input name="title" required maxLength={TITLE_MAX} defaultValue={initial.title} placeholder="예: 렉스 공명 파티, 무과금 기준" /></label>
      <label>설명<textarea name="body" required rows={10} maxLength={BODY_MAX} defaultValue={initial.body} placeholder="스킬 순서, 장비, 어느 콘텐츠에서 썼는지 적어 주세요." /></label>
      <p className="actions"><button className="key primary" disabled={isBusy}>{submitLabel}</button><span role="status">{message}</span></p>
    </form>
  );
}

async function submitNewPost(author: Member, text: PostText, parties: string[][]): Promise<string> {
  if (parties.length === 0) throw new Error("올릴 파티를 하나 이상 고르세요.");
  try {
    return await createPost(author, text, parties);
  } catch (error) {
    throw isDenied(error) ? new Error("서버가 글을 받지 않았습니다. 공략은 1분에 한 편만 올릴 수 있으니 잠시 뒤 다시 누르세요.") : error;
  }
}

type WriteViewProps = { account: Account; parties: Party[]; selected: number };

/** 네 자리를 모두 채운 파티만 올릴 수 있다. index는 내 파티에서의 순서다. */
function listFullParties(parties: Party[]): { index: number; members: string[] }[] {
  return parties.map((party, index) => ({ index, members: party.filter((id) => id !== null) })).filter(({ index, members }) => members.length === parties[index]!.length);
}

export function WriteView({ account, parties, selected }: WriteViewProps) {
  const full = listFullParties(parties);
  const [chosen, setChosen] = useState([selected]);
  const toggle = (index: number) => setChosen(chosen.includes(index) ? chosen.filter((i) => i !== index) : [...chosen, index]);
  return (
    <section>
      <h2>내 파티 공유하기</h2>
      {full.length === 0 ? <p className="empty">먼저 <a href={makeHash({ tab: "party", shared: null })}>파티 만들기</a>에서 네 자리를 모두 채우세요.</p>
        : account.status !== "member" ? <p className="empty">공략을 올리려면 <a href={makeHash({ tab: "account" })}>로그인</a>이 필요합니다. 짠 파티는 그대로 남아 있으며, 처음 가입하면 계정으로 옮겨집니다.</p>
        : <PostForm initial={{ title: "", body: "" }} submitLabel="공략 올리기" onSubmit={(text) => submitNewPost(account, text, full.filter(({ index }) => chosen.includes(index)).map(({ members }) => members))}>
            <p className="hint">올릴 파티를 모두 고르세요. 네 자리를 채운 파티만 나옵니다.</p>
            <div className="choices">{full.map(({ index, members }) => <label key={index} className="check"><input type="checkbox" checked={chosen.includes(index)} onChange={() => toggle(index)} /><b>파티 {index + 1}</b><span className="faces">{members.map((id) => <Portrait key={id} id={id} />)}</span></label>)}</div>
          </PostForm>}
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
      <PostForm initial={post} submitLabel="고친 내용 저장" onSubmit={async (text) => { await updatePost(id, text); return id; }}>
        {post.parties.map((members, i) => <Lineup key={i} members={members} context={context} />)}
      </PostForm>
    </section>
  );
}
