/** 디시 갤러리의 개념글. excerpt는 본문 앞부분이고, 글자가 없으면 빈 문자열이다. characterIds는 글에 나온 캐릭터다. */
export type CommunityPost = { id: string; title: string; excerpt: string; characterIds: string[]; likes: number; postedAt: string };
export type CommunitySnapshot = { posts: CommunityPost[]; collectedAt: string };
