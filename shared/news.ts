export type Coupon = { code: string; rewards: string[]; addedAt: string };
/** endsAt은 본문에 적힌 이벤트 종료 시각이고, 적혀 있지 않으면 null이다. */
export type Notice = { id: string; title: string; publishedAt: string; endsAt: string | null };
export type NewsSnapshot = { coupons: Coupon[]; notices: Notice[]; collectedAt: string };
