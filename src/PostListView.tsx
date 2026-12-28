import { useState } from "react";
import { CHARACTERS, getCharacter } from "../shared/characters.ts";
import { CommunityPosts } from "./CommunityPosts.tsx";
import { Portrait } from "./Portrait.tsx";
import { PostRow } from "./PostRow.tsx";
import { listPosts, type PostFilter, type PostSort } from "./posts.ts";
import { makeHash } from "./route.ts";
import { Status } from "./Status.tsx";
import { useLoaded } from "./useLoaded.ts";
import { useTask } from "./useTask.ts";

const PAGE_SIZE = 12;
const SORTS: [PostSort, string][] = [["createdAt", "최신"], ["likes", "추천"]];

function PostList({ filter }: { filter: PostFilter }) {
  const { data, error, setData } = useLoaded(`${filter.sort} ${filter.member}`, () => listPosts(filter, PAGE_SIZE, null));
  const more = useTask();
  if (!data) return <Status error={error} waiting="공략을 읽는 중입니다." />;
  if (data.posts.length === 0) return <p className="empty">{filter.member ? `${getCharacter(filter.member).name}이(가) 들어간 공략이 아직 없습니다.` : "아직 올라온 공략이 없습니다."}</p>;
  const loadMore = () => more.run(async () => {
    const next = await listPosts(filter, PAGE_SIZE, data.cursor);
    setData({ posts: [...data.posts, ...next.posts], cursor: next.cursor });
    return "";
  });
  return (
    <>
      <ul className="rows">{data.posts.map((post) => <PostRow key={post.id} post={post} />)}</ul>
      {data.cursor && <p className="actions"><button className="key" disabled={more.isBusy} onClick={loadMore}>더 보기</button></p>}
      <p role="status">{more.message}</p>
    </>
  );
}

export function PostListView() {
  const [filter, setFilter] = useState<PostFilter>({ sort: "createdAt", member: null });
  return (
    <>
    <section>
      <h2>파티 공략</h2>
      <p className="hint">캐릭터를 누르면 그 캐릭터가 들어간 공략과 아래 디시 글만 나옵니다.</p>
      <div className="bench" role="group" aria-label="캐릭터">{CHARACTERS.map(({ id, name }) => (
        <button key={id} className="tile" aria-pressed={filter.member === id} onClick={() => setFilter({ ...filter, member: filter.member === id ? null : id })}><Portrait id={id} /><b>{name}</b></button>
      ))}</div>
      <div className="listhead">
        <div className="tabs">{SORTS.map(([sort, name]) => <button key={sort} aria-pressed={filter.sort === sort} onClick={() => setFilter({ ...filter, sort })}>{name}</button>)}</div>
        <a className="key" href={makeHash({ tab: "write" })}>공략 올리기</a>
      </div>
      <PostList filter={filter} />
    </section>
    <section>
      <h2>디시 새 공략</h2>
      <CommunityPosts member={filter.member} />
    </section>
    </>
  );
}
