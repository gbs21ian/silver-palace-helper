import { makeHash, type Route } from "./route.ts";
import { useTask } from "./useTask.ts";

export function CopyLink({ label, route }: { label: string; route: Route }) {
  const { message, run } = useTask();
  const copy = () => run(async () => {
    await navigator.clipboard.writeText(new URL(makeHash(route), location.href).href);
    return "링크를 복사했습니다.";
  });
  return <><button className="key" onClick={copy}>{label}</button><span role="status">{message}</span></>;
}
