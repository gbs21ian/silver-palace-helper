import { useState } from "react";
import { describeError } from "./firebase.ts";

/** 서버에 보내는 일 하나의 진행과 결과 문구. 실패하면 원인을 문구로 보여 준다. */
export function useTask() {
  const [isBusy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const run = async (work: () => Promise<string>) => {
    setBusy(true);
    setMessage("");
    try {
      setMessage(await work());
    } catch (error) {
      setMessage(describeError(error as Error));
    } finally {
      setBusy(false);
    }
  };
  return { isBusy, message, run };
}
