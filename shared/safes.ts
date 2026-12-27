/** 도시 지도(6144×4096) 안의 위치. 지상 좌표는 Silver Palace Wiki 지도의 값이다. */
export type Spot = { x: number; y: number; sewer?: SewerKey };
export type Safe = { id: string; code: string; place: string; route: string; hint: string | null; spot: Spot | null };
type SewerKey = "toroid" | "southChurch";
type Box = { x: number; y: number; width: number; height: number };

/** 화면에 쓰는 도시 지도 그림이 도시 전체에서 차지하는 범위 */
export const MAP_BOX: Box = { x: 1344, y: 384, width: 4480, height: 3072 };

export const SEWERS: Record<SewerKey, { image: string; box: Box }> = {
  toroid: { image: "images/map/sewer-toroid.webp", box: { x: 1943.2, y: 1960.1, width: 1572.9, height: 1572.9 } },
  southChurch: { image: "images/map/sewer-south-church.webp", box: { x: 3873.5, y: 2159, width: 524.3, height: 524.3 } },
};

export const SAFE_GROUPS: { title: string; safes: Safe[] }[] = [
  { title: "센터 원탑", safes: [
    { id: "toroid-1004", code: "1004", place: "버드 우체국 아래", route: "거리 쪽 창문으로 건물 아래층에 들어갑니다.", hint: "가구에 적힌 숫자", spot: { x: 2880, y: 2210 } },
    { id: "toroid-1476", code: "1476", place: "원탑 오른쪽 아래", route: "아래로 뛰어내려 창문으로 들어갑니다.", hint: "책상, 의자, 책장, 화분 순서. 화분은 9가 아니라 6", spot: { x: 3059, y: 2848 } },
    { id: "toroid-5280", code: "5280", place: "원탑 왼쪽 아래", route: "거리에서 위로 올라가 열린 창문으로 들어갑니다.", hint: "숫자 맞히기 쪽지", spot: { x: 2482, y: 3032 } },
    { id: "toroid-1030", code: "1030", place: "원탑 왼쪽", route: "열린 창문으로 들어갑니다.", hint: "벽시계가 멈춘 시각, 10시 30분", spot: { x: 2248, y: 2629 } },
  ] },
  { title: "UMI 지부", safes: [
    { id: "umi-1120", code: "1120", place: "버드 우체국 위", route: "열린 창문으로 들어갑니다.", hint: "편지에 나온 도난 사건 날짜, 11월 20일", spot: { x: 2857, y: 1900 } },
  ] },
  { title: "부티크구", safes: [
    { id: "boutique-0004", code: "0004", place: "강가 경찰서 위", route: "승강기를 타면 창문 앞에 내립니다.", hint: "방 안의 꽃병 4개", spot: { x: 3877, y: 2421 } },
    { id: "boutique-3652", code: "3652", place: "한여름 밤 무도회장 왼쪽", route: "열린 발코니로 들어갑니다.", hint: "문에 거울 글씨로 적힌 숫자", spot: { x: 3542, y: 2340 } },
  ] },
  { title: "금융구", safes: [
    { id: "finance-0315", code: "0315", place: "금융구 북쪽 건물", route: "승강기로 발코니에 올라 모퉁이를 돕니다.", hint: "가구에 적힌 숫자", spot: { x: 2837, y: 3184 } },
  ] },
  { title: "초소구", safes: [
    { id: "sentinel-8432", code: "8432", place: "동쪽 창고", route: "문이 열린 창고 안에 있습니다.", hint: "큰 숫자부터 차례대로", spot: { x: 3973, y: 3168 } },
    { id: "sentinel-2193", code: "2193", place: "창고 서쪽 건물", route: "건물 뒤편의 턱에서 내려갑니다.", hint: "합은 15, 첫째는 둘째의 2배, 셋째는 넷째의 3배", spot: { x: 3710, y: 3163 } },
  ] },
  { title: "퍼스트 크라운구", safes: [
    { id: "crown-2468", code: "2468", place: "왕립 은행 위, 오른쪽 건물", route: "거리에서 턱 위로 올라가 상자 옆 창문으로 들어갑니다.", hint: "입구부터 보이는 숫자 순서", spot: { x: 1773, y: 2780 } },
    { id: "crown-0009", code: "0009", place: "왕립 은행 위, 왼쪽 건물", route: "분수 옆 승강기를 타고 진열장이 있는 방으로 갑니다.", hint: "방 안의 진열장 9개", spot: { x: 1631, y: 2928 } },
  ] },
  { title: "리버사이드구", safes: [
    { id: "riverside-0421", code: "0421", place: "탐정 사무소 왼쪽 위", route: "건물 옆으로 돌아 문 뒤의 1층 안뜰로 갑니다.", hint: "금고 맞은편에 적힌 숫자", spot: { x: 3685, y: 531 } },
  ] },
  { title: "펠릭스구", safes: [
    { id: "felix-3842", code: "3842", place: "히프노스 가든 위 저택", route: "안뜰에서 갈고리로 올라가 열린 창문으로 들어갑니다.", hint: "입구부터 액자 속 숫자 순서", spot: { x: 3706, y: 1063 } },
  ] },
  { title: "메도우구", safes: [
    { id: "meadow-4869", code: "4869", place: "강변 공원 왼쪽 아래", route: "나선 정원의 작은 다리 아래에 있습니다.", hint: "빛이 비춘 숫자만 왼쪽부터", spot: { x: 2860, y: 1114 } },
    { id: "meadow-2026", code: "2026", place: "스키아 개인 병원 위", route: "열린 창문으로 날아 들어갑니다.", hint: "104와 98의 합 202, 차 6을 이어 붙인 수", spot: { x: 3165, y: 1338 } },
  ] },
  { title: "브릿지헤드구", safes: [
    { id: "bridgehead-1235", code: "1235", place: "공장", route: "창고 안의 상자 옆에 있습니다.", hint: "계단부터 보이는 숫자 순서", spot: { x: 2310, y: 581 } },
    { id: "bridgehead-1025", code: "1025", place: "공장 바로 아래", route: "계단을 올라가 창문으로 들어갑니다.", hint: "웨스트호 출항 날짜, 10월 25일", spot: { x: 2306, y: 645 } },
    { id: "bridgehead-2468", code: "2468", place: "브릿지헤드구 남쪽 건물", route: "승강기로 창문까지 올라가 복도를 따라갑니다.", hint: "편지 속 마차가 두 대씩 늘어나는 순서", spot: { x: 2123, y: 1291 } },
    { id: "bridgehead-9527", code: "9527", place: "합동 순찰 거점", route: "적을 모두 쓰러뜨려야 열 수 있습니다.", hint: null, spot: { x: 2102, y: 1448 } },
  ] },
  { title: "교회 북쪽 구역", safes: [
    { id: "north-2513", code: "2513", place: "북동쪽 건물 사이", route: "두 건물 사이로 날아 내려갑니다.", hint: "쌓인 상자 개수", spot: { x: 5584, y: 732 } },
    { id: "north-1748", code: "1748", place: "교회 묘지", route: "묘비 사이의 야외에 있습니다.", hint: "묘비 뒤 숫자를 앞에 놓인 양초 개수 순서로", spot: { x: 5406, y: 921 } },
    { id: "north-4726", code: "4726", place: "남동쪽 건물", route: "차양 아래에 내려 창문으로 들어갑니다.", hint: "스튜 재료: 양파 4, 감자 7, 당근 2, 양배추 6", spot: { x: 5472, y: 1666 } },
    { id: "north-3748", code: "3748", place: "남쪽 창고", route: "단 위로 올라가 안쪽 모퉁이를 돕니다.", hint: "입고 기록: 공구 3, 비상등 7, 통조림 4, 예비 리액터 8", spot: { x: 5171, y: 1780 } },
  ] },
  { title: "교회 남쪽 구역", safes: [
    { id: "south-0322", code: "0322", place: "모퉁이 진료소", route: "진료소 옆 승강기로 올라간 야외에 있습니다.", hint: "쪽지의 문양 두 개씩을 숫자표에서 찾은 값", spot: { x: 4185, y: 2251 } },
    { id: "south-0319", code: "0319", place: "동쪽 안뜰", route: "열린 마당의 구석에 있습니다.", hint: "술통 개수 순서", spot: { x: 4725, y: 2547 } },
    { id: "south-0617", code: "0617", place: "남쪽 강변 건물", route: "갈고리로 올라가 열린 창문으로 들어갑니다.", hint: "영수증의 그림 도착 날짜, 6월 17일", spot: { x: 4319, y: 2944 } },
  ] },
  { title: "하수도", safes: [
    { id: "sewer-5418", code: "5418", place: "원탑 하수도 1층", route: "금융구의 술통 옆 맨홀로 들어가면 시작 지점 근처입니다.", hint: "벽의 숫자를 큰 글씨부터", spot: { x: 2672, y: 3232, sewer: "toroid" } },
    { id: "sewer-5438", code: "5438", place: "원탑 하수도 동쪽 아래", route: "1층에서 수직 통로를 갈고리로 올라간 뒤 처음 나옵니다.", hint: "좌우가 뒤집힌 숫자", spot: { x: 3123, y: 2684, sewer: "toroid" } },
    { id: "sewer-4268", code: "4268", place: "원탑 하수도 동쪽 끝", route: "전기 코어를 문 옆 유리 받침에 놓아 문을 엽니다.", hint: "숫자를 큰 글씨부터", spot: { x: 3242, y: 2542, sewer: "toroid" } },
    { id: "sewer-1458", code: "1458", place: "원탑 하수도 계단 옆", route: "5438, 4268과 같은 층의 서쪽입니다.", hint: "동그라미 친 숫자를 위에서부터", spot: { x: 2938, y: 2609, sewer: "toroid" } },
    { id: "sewer-9742", code: "9742", place: "교회 남쪽 하수도", route: "모퉁이 진료소 근처 맨홀로 들어가 강적을 지나 계단을 오릅니다.", hint: "큰 숫자부터 차례대로", spot: { x: 4177, y: 2306, sewer: "southChurch" } },
  ] },
  { title: "특무 대책과 스토리", safes: [
    { id: "special-5263", code: "5263", place: "UMI 지부 특무 대책", route: "경비를 모두 쓰러뜨린 뒤 마지막에 나옵니다.", hint: "옆의 쪽지에 적힌 숫자", spot: { x: 2947, y: 1933 } },
    { id: "special-8471", code: "8471", place: "금융구 특무 대책", route: "임무 마지막에 나옵니다.", hint: "책상 밑에 적힌 숫자", spot: { x: 2540, y: 3241 } },
    { id: "story-1209", code: "1209", place: "경찰서 증거품 보관소", route: "1장 스토리에서 엽니다.", hint: "보관소 경찰관의 메모", spot: null },
    { id: "story-9999", code: "9999", place: "브릿지헤드구 은신처", route: "메인 스토리에서 창문으로 들어갑니다.", hint: "금고 설명서의 초기 번호", spot: null },
  ] },
];

export const SAFES = SAFE_GROUPS.flatMap((group) => group.safes);

export function getSafe(id: string): Safe {
  const safe = SAFES.find((s) => s.id === id);
  if (!safe) throw new Error(`등록하지 않은 금고입니다: ${id}`);
  return safe;
}

/** 지도 그림의 왼쪽 위를 기준으로 한 위치(%) */
export function placeOnMap({ x, y }: { x: number; y: number }): { left: number; top: number } {
  return { left: ((x - MAP_BOX.x) / MAP_BOX.width) * 100, top: ((y - MAP_BOX.y) / MAP_BOX.height) * 100 };
}
