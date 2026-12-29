import { useEffect, useState } from "react";
import { deleteField, doc, updateDoc, type FieldValue } from "firebase/firestore";
import type { Account } from "./account.ts";
import { db, describeError } from "./firebase.ts";
import { makeRecord, readSaved, writeSaved, type Saved } from "./storage.ts";

const SAVE_DELAY = 500;

/** 다른 기기에서 고친 캐릭터를 덮지 않도록 바뀐 캐릭터만 골라 보낸다. */
function listChanges(before: Saved, after: Saved): Record<string, object | FieldValue> {
  const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const ids = new Set([...Object.keys(before.roster), ...Object.keys(after.roster)]);
  return {
    ...Object.fromEntries([...ids].filter((id) => !isSame(sortKeys(before.roster[id]), sortKeys(after.roster[id]))).map((id) => [`roster.${id}`, after.roster[id] ?? deleteField()])),
    ...(isSame(before.parties, after.parties) ? {} : { party: makeRecord(after).party }),
  };
}

/** Firestore는 칸 순서를 지키지 않으므로 비교하기 전에 순서를 맞춘다. */
function sortKeys(value: object | undefined): [string, unknown][] {
  return Object.entries(value ?? {}).sort(([a], [b]) => (a < b ? -1 : 1));
}

type SavedState = { saved: Saved; setSaved: (saved: Saved) => void; saveError: string | null };

/** 회원이면 계정에, 아니면 이 브라우저에 저장한다. 두 기록은 서로 섞지 않는다. */
export function useSaved(account: Account): SavedState {
  const [local, setLocal] = useState(readSaved);
  const [draft, setDraft] = useState<Saved | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const uid = account.status === "member" ? account.uid : null;

  useEffect(() => writeSaved(local), [local]);
  useEffect(() => { setDraft(null); setSaveError(null); }, [uid]);
  useEffect(() => {
    if (!draft || account.status !== "member") return;
    const warnUnsaved = (event: BeforeUnloadEvent) => event.preventDefault();
    const timer = setTimeout(() => {
      const finish = () => setDraft((current) => (current === draft ? null : current));
      const changes = listChanges(account.saved, draft);
      if (Object.keys(changes).length === 0) return finish();
      updateDoc(doc(db, "users", account.uid), changes).then(() => { setSaveError(null); finish(); }, (error: Error) => setSaveError(describeError(error)));
    }, SAVE_DELAY);
    addEventListener("beforeunload", warnUnsaved);
    return () => { clearTimeout(timer); removeEventListener("beforeunload", warnUnsaved); };
  }, [draft]);

  return account.status === "member" ? { saved: draft ?? account.saved, setSaved: setDraft, saveError } : { saved: local, setSaved: setLocal, saveError: null };
}
