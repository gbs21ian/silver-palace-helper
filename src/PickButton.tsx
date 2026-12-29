/** number는 지금 고른 내 파티의 번호이고, pick은 그 파티를 members로 바꾼다. */
export type PickTarget = { number: number; pick: (members: string[]) => void };

export function PickButton({ members, target }: { members: string[]; target: PickTarget }) {
  return <button className="key" onClick={() => target.pick(members)}>내 파티 {target.number}에 넣기</button>;
}
