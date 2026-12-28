import { getCharacter } from "../shared/characters.ts";
import type { CommunityPost, CommunitySnapshot } from "../shared/community.ts";
import { usePolledJson } from "./api.ts";
import { Icon } from "./Icon.tsx";
import { Portrait } from "./Portrait.tsx";
import { formatDate } from "./PostRow.tsx";
import { Status } from "./Status.tsx";

const POST_URL = "https://gall.dcinside.com/mgallery/board/view/?id=silverpalace&no=";
const FACE_COUNT = 4;

function CommunityRow({ post }: { post: CommunityPost }) {
  const rest = post.characterIds.length - FACE_COUNT;
  return (
    <li><a className="row" href={POST_URL + post.id} target="_blank" rel="noreferrer">
      <span className="text">
        <b>{post.title}</b><span className="excerpt">{post.excerpt || "글자 없이 그림이나 영상으로 된 글입니다."}</span>
        <small className="mentions">{formatDate(new Date(post.postedAt))}{post.characterIds.slice(0, FACE_COUNT).map((id) => <Portrait key={id} id={id} />)}{rest > 0 && `외 ${rest}명`}</small>
      </span>
      <span className="likes" aria-label={`추천 ${post.likes}`}><Icon name="like" />{post.likes}</span>
    </a></li>
  );
}

/** member를 고르면 제목이나 본문에 그 캐릭터가 나온 글만 보여 준다. */
export function CommunityPosts({ member }: { member: string | null }) {
  const { data, error } = usePolledJson<CommunitySnapshot>("data/community.json");
  if (!data) return <Status error={error} waiting="디시 공략을 읽는 중입니다." />;
  const posts = data.posts.filter((post) => member === null || post.characterIds.includes(member));
  return (
    <>
      <p className="hint">실버 팰리스 갤러리 개념글 중 정보/공략 글 {data.posts.length}개입니다. 누르면 원문이 열립니다. {new Date(data.collectedAt).toLocaleString("ko-KR", { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}에 가져왔습니다.</p>
      {member !== null && posts.length === 0 ? <p className="empty">최근 글 중에 {getCharacter(member).name}이(가) 나온 글이 없습니다.</p> : <ul className="rows">{posts.map((post) => <CommunityRow key={post.id} post={post} />)}</ul>}
    </>
  );
}
