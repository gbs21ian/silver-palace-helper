/** firestore.rules에도 같은 종류와 길이 제한이 있다. 바꿀 때 함께 고친다. */
export const FEEDBACK_KINDS = ["버그", "틀린 정보", "건의"] as const;
export const FEEDBACK_MAX = 1000;
export type Feedback = { id: string; kind: string; body: string; createdAt: Date };
