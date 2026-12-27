import Anthropic from "@anthropic-ai/sdk";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import type { Post } from "../shared/community.ts";
import { Judge } from "../server/judge.ts";

const makePost = (id: string, body: string): Post => ({ source: "아카", id, title: "후기", body, url: id, votes: 1, postedAt: "" });

function makeClient(reply: (body: string) => { status?: number; stop?: string; text?: string }) {
  const requests: string[] = [];
  const client = new Anthropic({
    apiKey: "test", maxRetries: 0,
    fetch: async (_url, init) => {
      requests.push(String(init!.body));
      const { status = 200, stop = "end_turn", text = "" } = reply(String(init!.body));
      const message = { id: "m", type: "message", role: "assistant", model: "x", stop_reason: stop, content: text === "" ? [] : [{ type: "text", text }], usage: { input_tokens: 1, output_tokens: 1 } };
      return Response.json(status === 200 ? message : { type: "error", error: { type: "authentication_error", message: "no" } }, { status });
    },
  });
  return { client, requests };
}
const newCache = () => join(mkdtempSync(join(tmpdir(), "judge-")), "verdicts.json");
const REX = JSON.stringify({ verdicts: [{ id: "rex", rating: "강함", quote: "렉스는 진짜 세다" }] });

test("언급이 없는 글은 보내지 않고, 재시작해도 판정한 글을 다시 보내지 않는다", async () => {
  const posts = [makePost("1", "렉스는   진짜\n세다"), makePost("2", "점검 언제 끝남")];
  const cache = newCache();
  const { client, requests } = makeClient(() => ({ text: REX }));
  const judge = new Judge(client, cache, () => posts);
  await judge.judgeNewPosts();
  await new Judge(client, cache, () => posts).judgeNewPosts();
  assert.equal(requests.length, 1);
  assert.equal(judge.listJudged()[0]!.verdicts[0]!.id, "rex");
});

test("글에 없는 문장을 근거로 댄 평가는 버린다", async () => {
  const judge = new Judge(makeClient(() => ({ text: REX })).client, newCache(), () => [makePost("1", "렉스 스킬 설명")]);
  await judge.judgeNewPosts();
  assert.deepEqual(judge.listJudged()[0]!.verdicts, []);
});

test("한 글의 응답이 잘못되면 그 글만 건너뛴다", async () => {
  for (const bad of [{ stop: "schema_enforcement_failed" }, { stop: "refusal" }, { stop: "max_tokens", text: '{"verdicts":[{' }]) {
    const { client } = makeClient((body) => (body.includes("망가진") ? bad : { text: REX }));
    const judge = new Judge(client, newCache(), () => [makePost("1", "렉스 망가진 글"), makePost("2", "렉스는 진짜 세다")]);
    await judge.judgeNewPosts();
    assert.deepEqual(judge.readStatus(), { targetCount: 2, judgedCount: 1, failedCount: 1, error: null }, bad.stop);
  }
});

test("키가 틀리면 첫 글에서 멈춘다", async () => {
  const { client, requests } = makeClient(() => ({ status: 401 }));
  const judge = new Judge(client, newCache(), () => [makePost("1", "렉스"), makePost("2", "알프")]);
  await assert.rejects(judge.judgeNewPosts(), Anthropic.AuthenticationError);
  assert.equal(requests.length, 1);
});

test("키가 없으면 글을 판정 불가로 처리하지 않고 멈춘다", async () => {
  const judge = new Judge(new Anthropic({ apiKey: null, authToken: null, fetch: async () => { throw new Error("요청하면 안 됨"); } }), newCache(), () => [makePost("1", "렉스")]);
  await assert.rejects(judge.judgeNewPosts(), /authentication/);
  assert.equal(judge.readStatus().failedCount, 0);
});
