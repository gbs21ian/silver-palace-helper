/** 배경 없는 전신 그림. 이름을 함께 적는 자리에서만 쓰므로 대체 문구는 비워 둔다. */
export function Figure({ id }: { id: string }) {
  return <img className="figure" src={`images/figures/${id}.webp`} alt="" />;
}
