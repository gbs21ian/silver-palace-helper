# 실팰 수첩

실버 팰리스 육성 상황을 입력하면 육성 방향, 파티 추천, 티어표를 보여 주는 사이트입니다.

실버 팰리스의 비공식 팬 제작물이며 비상업적으로 운영합니다.

## 내 컴퓨터에서 실행

Node 22.18 이상이 필요합니다. 아래 명령을 차례로 실행한 뒤 http://localhost:5180 을 엽니다.

```bash
npm install
```

```bash
npm run collect
```

```bash
npm start
```

`collect`는 육성 시트를 읽어 파일로 저장합니다.

## 배포

`main`에 올리거나 매시간 17분이 되면 `.github/workflows/deploy.yml`이 수집, 빌드, GitHub Pages 배포를 합니다. 저장소의 Settings, Pages에서 Source를 GitHub Actions로 두어야 합니다. 저장소에 60일 동안 변경이 없으면 GitHub가 매시간 실행을 끄므로, Actions 탭에서 다시 켭니다.

## 회원과 공략 (Firebase)

- `src/firebaseConfig.ts`: 프로젝트의 공개 식별자입니다. 서비스 계정 키는 이 저장소에 넣지 않습니다.
- `firestore.rules`: 누가 무엇을 읽고 쓸 수 있는지 정합니다. 고치면 Firebase에도 올려야 적용됩니다. 새 캐릭터를 추가할 때 이 파일의 목록에도 넣습니다.
- `firestore.indexes.json`: 캐릭터별로 공략을 찾을 때 쓰는 색인입니다.
- 운영자는 Firebase 콘솔의 Firestore에서 `admins` 컬렉션에 본인 UID를 문서 ID로 만들어 지정합니다. 신고와 건의는 운영자의 계정 화면에 나옵니다.

규칙과 색인을 올리는 명령입니다.

```bash
npx firebase-tools@16 deploy --only firestore --project silverpalace-d9ee4
```

규칙 검사는 Java 25 이상이 필요합니다.

```bash
npm run test:rules
```

## 그림

`public/images`의 그림은 자동으로 갱신되지 않습니다. 새 캐릭터는 `characters/<id>.webp`(초상)와 `figures/<id>.webp`(배경 없는 전신 그림)로 넣고, 새 동기, 깨달음, 장비 세트는 파일을 넣은 뒤 `shared/items.ts`에 이름을 등록합니다. 등록하지 않은 이름은 글자로만 나옵니다.

- 캐릭터 초상과 전신 그림, 깨달음: gacha.gg. 탐정은 공식 홈페이지의 여성 탐정(무닌) 그림입니다. 동기: 아카라이브 캐릭터 도감 1.0. 장비 세트: Silver Palace Wiki(silverpalacegame.wiki). 세트마다 `번호-1`(머리)부터 목걸이, 보조 무기, `번호-4`(장신구)까지 네 장입니다
- 도시 지도와 하수도 지도: Silver Palace Wiki. `map/city.webp`는 6144×4096 지도에서 `shared/safes.ts`의 `MAP_BOX` 범위를 잘라 줄인 그림입니다
- 그림의 권리는 게임사에 있습니다. 권리자가 요청하면 내립니다.

## 데이터 출처

| 내용 | 출처 | 갱신 |
|---|---|---|
| 쿠폰 | gacha.gg | 수집할 때마다 |
| 이벤트 공지 | 공식 홈페이지 | 수집할 때마다 |
| 픽업과 이벤트 일정 | 공식 홈페이지 "버전 일정표" (이미지) | 수동: `shared/schedule.ts` |
| 금고 번호와 위치 | Silver Palace Wiki(지상 좌표), silverpalacebuild.com(하수도 위치와 가는 길), 아카라이브 채널 정리글(한국어 위치와 풀이) | 수동: `shared/safes.ts` |
| 선물 취향과 그림 | 김낑꽁 블로그(한국어 이름, 취향), Silver Palace Wiki(취향 대조, 그림), 나무위키(의뢰 이름) | 수동: `shared/gifts.ts` |
| 스킬·동기·깨달음·장비 | 아카라이브 채널 이잘키 시트 | 수집할 때마다 |
| 스킬 올리는 순서 | 아카라이브 채널 이잘키 시트의 2026-12-27 내용(지금 시트에서는 빠짐) | 수동: `shared/skillOrder.ts` |
| 파티 순위와 상대 DPS | 아카라이브 캐릭터 도감 1.0 (이미지) | 수동: `shared/teams.ts` |
| 티어표(5개를 하나로 합산) | 게임와이, kimkkong, Pocket Gamer, Beebom, gacha.gg | 수동: `shared/tierLists.ts` |

- 로그인하지 않으면 육성 정보는 브라우저의 localStorage에만, 로그인하면 Firestore의 계정 기록에만 저장됩니다. 연 금고 표시는 로그인해도 localStorage에만 저장됩니다. 가입할 때 한 번 브라우저 기록을 계정으로 복사합니다.
- 신규 캐릭터는 `shared/characters.ts`에 추가합니다.
