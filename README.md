# 실팰 수첩

실버 팰리스 육성 상황을 입력하면 육성 방향, 파티 추천, 티어 비교를 보여 주는 사이트입니다.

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

`collect`는 시트와 커뮤니티 글을 읽어 파일로 저장합니다. 사이트의 요청 제한을 지키려고 천천히 읽어서 처음에는 10분쯤 걸리고, 다음부터는 새 글만 읽습니다.

## 배포

`main`에 올리거나 매시간 17분이 되면 `.github/workflows/deploy.yml`이 수집, 빌드, GitHub Pages 배포를 합니다. 저장소의 Settings, Pages에서 Source를 GitHub Actions로 두어야 합니다. 저장소에 60일 동안 변경이 없으면 GitHub가 매시간 실행을 끄므로, Actions 탭에서 다시 켭니다.

## AI 판정 설정

여론 티어는 Claude API로 글을 읽어 매깁니다. 사용료가 듭니다. 둘 중 한 가지로 인증합니다.

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

API 키를 쓰려면 이 폴더에 `.env` 파일을 만들고 `ANTHROPIC_API_KEY=키`를 적습니다. `.env`는 git에 올라가지 않습니다. 배포된 사이트에서는 아직 꺼져 있습니다. 켜려면 저장소 비밀 값으로 `ANTHROPIC_API_KEY`를 등록하고, `deploy.yml`의 `npm run collect` 단계에 그 값을 `env`로 넘깁니다.

- 캐릭터가 언급된 글만 보내고, 결과를 `data/verdicts.json`에 저장해 같은 글은 다시 보내지 않습니다.
- 모델은 `server/judge.ts`의 `MODEL`에서 바꿉니다. 글마다 쓴 토큰 수가 수집 로그에 나옵니다.

## 그림

`public/images`의 그림은 자동으로 갱신되지 않습니다. 새 캐릭터는 `characters/<id>.webp`로 넣고, 새 동기, 깨달음, 장비 세트는 파일을 넣은 뒤 `shared/items.ts`에 이름을 등록합니다. 등록하지 않은 이름은 글자로만 나옵니다.

- 캐릭터, 깨달음, 장비 세트: 이잘키 시트. 탐정과 동기: 아카라이브 캐릭터 도감 1.0
- 그림의 권리는 게임사에 있습니다. 권리자가 요청하면 내립니다.

## 데이터 출처

| 내용 | 출처 | 갱신 |
|---|---|---|
| 스킬·동기·깨달음·장비 | 아카라이브 채널 이잘키 시트 | 수집할 때마다 |
| 여론 티어, 함께 언급된 조합 | 디시 개념글, 아카 정보/공략 탭을 AI가 판정 | 수집할 때마다 |
| 파티 순위와 상대 DPS | 아카라이브 캐릭터 도감 1.0 (이미지) | 수동: `shared/teams.ts` |
| 사이트별 티어 비교 | 게임와이, kimkkong, Tooltip.GG, Pocket Gamer, Beebom, gacha.gg | 수동: `shared/tierLists.ts` |

- 육성 정보는 브라우저의 localStorage에만 저장됩니다.
- 커뮤니티 글 본문은 다시 요청하지 않으려고 `data`에만 저장하고 git과 사이트에는 올리지 않습니다. 화면에는 제목, 링크, 근거 문장만 나옵니다.
- 신규 캐릭터는 `shared/characters.ts`에 추가합니다.
