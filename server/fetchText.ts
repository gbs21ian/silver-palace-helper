const USER_AGENT = "silver-palace-helper/0.1";
const TIMEOUT_MS = 20_000;

export class HttpError extends Error {
  readonly status: number;
  constructor(status: number, url: string) {
    super(`HTTP ${status} (${new URL(url).hostname})`);
    this.status = status;
  }
}

export async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new HttpError(response.status, url);
  const text = await response.text();
  if (text === "") throw new Error(`${new URL(url).hostname}가 빈 응답을 보냈습니다(자동 수집 제한으로 추정)`);
  return text;
}
