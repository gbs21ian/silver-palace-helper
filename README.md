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

## 그림

`public/images`의 그림은 자동으로 갱신되지 않습니다. 새 캐릭터는 `characters/<id>.webp`(초상)와 `posters/<id>.webp`(1:2 포스터)로 넣고, 새 동기, 깨달음, 장비 세트는 파일을 넣은 뒤 `shared/items.ts`에 이름을 등록합니다. 등록하지 않은 이름은 글자로만 나옵니다.

- 캐릭터 초상과 포스터, 깨달음: gacha.gg (아르고스와 알프 포스터는 아카라이브 캐릭터 소개 글의 공식 그림). 동기: 아카라이브 캐릭터 도감 1.0. 장비 세트: 이잘키 시트
- 그림의 권리는 게임사에 있습니다. 권리자가 요청하면 내립니다.

## 데이터 출처

| 내용 | 출처 | 갱신 |
|---|---|---|
| 스킬·동기·깨달음·장비 | 아카라이브 채널 이잘키 시트 | 수집할 때마다 |
| 파티 순위와 상대 DPS | 아카라이브 캐릭터 도감 1.0 (이미지) | 수동: `shared/teams.ts` |
| 티어표(5개를 하나로 합산) | 게임와이, kimkkong, Pocket Gamer, Beebom, gacha.gg | 수동: `shared/tierLists.ts` |

- 육성 정보는 브라우저의 localStorage에만 저장됩니다.
- 신규 캐릭터는 `shared/characters.ts`에 추가합니다.
