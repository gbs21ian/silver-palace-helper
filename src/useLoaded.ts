import { useEffect, useState } from "react";
import { describeError } from "./firebase.ts";

type Loaded<T> = { key: string; data: T | null; error: string | null };

/** key가 바뀔 때마다 서버에서 다시 읽는다. 늦게 온 이전 답은 버린다. */
export function useLoaded<T>(key: string, load: () => Promise<T>) {
  const [state, setState] = useState<Loaded<T>>({ key, data: null, error: null });
  useEffect(() => {
    let isCurrent = true;
    const settle = (next: Loaded<T>) => { if (isCurrent) setState(next); };
    load().then((data) => settle({ key, data, error: null }), (error: Error) => settle({ key, data: null, error: describeError(error) }));
    return () => { isCurrent = false; };
  }, [key]);
  const current = state.key === key ? state : { key, data: null, error: null };
  return { ...current, setData: (data: T) => setState({ key, data, error: null }) };
}
