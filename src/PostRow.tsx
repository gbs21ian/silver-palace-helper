import type { Post } from "../shared/post.ts";
import { Icon } from "./Icon.tsx";
import { Portrait } from "./Portrait.tsx";
import { makeHash } from "./route.ts";

export const formatDate = (date: Date) => date.toLocaleDateString("ko-KR", { month: "long", day: "numeric" });

export function PostRow({ post }: { post: Post }) {
  return (
    <li><a className="row" href={makeHash({ tab: "post", id: post.id })}>
      <span className="squads">{post.parties.map((party, i) => <span key={i} className="faces">{party.map((id) => <Portrait key={id} id={id} />)}</span>)}</span>
      <span className="text"><b>{post.title}</b><small>{post.nickname}, {formatDate(post.createdAt)}</small></span>
      <span className="likes" aria-label={`추천 ${post.likes}`}><Icon name="like" />{post.likes}</span>
    </a></li>
  );
}
