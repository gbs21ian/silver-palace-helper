/** 읽는 중이거나 실패했을 때 자리를 채우는 문구 */
export function Status({ error, waiting }: { error: string | null; waiting: string }) {
  return <p className="empty" role="status">{error ?? waiting}</p>;
}
