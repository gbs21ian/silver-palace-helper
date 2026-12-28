import type { FormEvent } from "react";
import { FEEDBACK_KINDS, FEEDBACK_MAX } from "../shared/feedback.ts";
import type { Account, Member } from "./account.ts";
import { sendFeedback } from "./feedback.ts";
import { isDenied } from "./firebase.ts";
import { makeHash } from "./route.ts";
import { useTask } from "./useTask.ts";

async function submitFeedback(uid: string, kind: string, body: string): Promise<void> {
  try {
    await sendFeedback(uid, kind, body);
  } catch (error) {
    throw isDenied(error) ? new Error("서버가 받지 않았습니다. 공략과 건의를 합쳐 1분에 하나만 보낼 수 있으니 잠시 뒤 다시 누르세요.") : error;
  }
}

function FeedbackForm({ member }: { member: Member }) {
  const { isBusy, message, run } = useTask();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const body = String(data.get("body")).trim();
    run(async () => {
      if (!body) throw new Error("내용을 적어 주세요.");
      await submitFeedback(member.uid, String(data.get("kind")), body);
      form.reset();
      return "보냈습니다. 고맙습니다.";
    });
  };
  return (
    <form className="sheet" onSubmit={submit}>
      <label>종류<select name="kind">{FEEDBACK_KINDS.map((kind) => <option key={kind}>{kind}</option>)}</select></label>
      <label>내용<textarea name="body" required rows={8} maxLength={FEEDBACK_MAX} placeholder="어느 화면에서 무엇을 했을 때 어떻게 되었는지 적어 주세요." /></label>
      <p className="actions"><button className="key primary" disabled={isBusy}>보내기</button><span role="status">{message}</span></p>
    </form>
  );
}

export function FeedbackView({ account }: { account: Account }) {
  return (
    <section>
      <h2>버그 제보와 건의</h2>
      <p className="hint">운영자만 읽습니다. 누가 보냈는지는 저장하지 않으므로 답장은 드릴 수 없습니다.</p>
      {account.status === "member" ? <FeedbackForm member={account} /> : <p className="empty">장난 제보를 막기 위해 회원만 보낼 수 있습니다. <a href={makeHash({ tab: "account" })}>로그인하기</a></p>}
    </section>
  );
}
