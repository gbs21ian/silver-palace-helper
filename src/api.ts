import { useEffect, useState } from "react";

const REFRESH_MS = 10 * 60_000;

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`데이터 파일을 읽지 못했습니다(HTTP ${response.status}).`);
  return await response.json() as T;
}

export type Loaded<T> = { data: T | null; error: string | null };

/** 10분마다 다시 읽는다. 갱신에 실패하면 오류와 함께 마지막 데이터를 그대로 둔다. */
export function usePolledJson<T>(path: string): Loaded<T> {
  const [state, setState] = useState<Loaded<T>>({ data: null, error: null });
  useEffect(() => {
    const load = () => fetchJson<T>(path).then(
      (data) => setState({ data, error: null }),
      (error: Error) => setState((previous) => ({ data: previous.data, error: error.message })));
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [path]);
  return state;
}
