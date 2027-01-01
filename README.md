# ORBIT · CCA-F 우주 탐사

다섯 행성을 여행하면서 에이전트 설계, 도구와 MCP, Claude Code, 구조화 출력, 컨텍스트 관리를 연습하는 한국어 학습 게임입니다. 30개 미션에서 순서를 조립하고 짝을 맞춘 뒤, 145개 사례 문제에 배운 내용을 적용합니다. 훈련소에는 코드 분석 문제 5개와 영어 표현 30개도 있습니다.

## 시작하기

[브라우저에서 바로 플레이](https://ywj3493.github.io/ccaf-orbit/)하거나 아래 방법으로 오프라인에서 플레이할 수 있습니다.

1. [ORBIT_CCA-F.html](./ORBIT_CCA-F.html)을 다운로드합니다. GitHub에서 파일을 열었다면 **Download raw file**을 누릅니다.
2. 저장한 파일을 JavaScript가 실행되는 브라우저나 HTML 실행 앱에서 엽니다. 계정, 서버, API 키 없이 플레이할 수 있습니다. 외부 참고 문서를 열 때만 인터넷 연결이 필요합니다.
3. 행성을 선택하고 **탐사 시작**을 누릅니다. 오답은 라운드 끝에서 다시 풀 수 있습니다. 판정 근거는 해설에서 확인합니다.

일부 모바일 파일 미리보기에서는 **오프라인 탐사 노트**가 열립니다. 이 화면에서는 문제와 해설을 볼 수 있으며 XP와 자동 저장은 지원하지 않습니다.

진행 기록은 브라우저에 저장됩니다. 기기를 바꾸거나 파일을 이동하기 전에는 **? → 진행 기록 옮기기 → 코드 복사**로 기록을 보관하세요. 자동 저장이 제한된 환경에서도 저장 코드를 이용할 수 있습니다. 개인 저장 코드는 저장소에 커밋하지 마세요.

## 수정과 검증

Python 3.9 이상과 Node.js 18 이상을 사용합니다. 별도 패키지 설치는 필요 없습니다. 저장소 루트에서 실행합니다.

```sh
python3 tools/build.py
python3 tools/build.py --check
node tests/offline.cjs
```

첫 명령은 소스와 이미지를 HTML 한 개로 묶습니다. 두 번째 명령은 저장소의 HTML과 다시 빌드한 결과가 같은지 확인합니다. 세 번째 명령은 채점, 미션 완료, 오답 재도전, XP, 저장과 복원, 외부 리소스 의존성을 검사합니다. 자동 검사는 등록된 정답과 채점 결과의 일치 여부를 확인합니다. 문제 내용을 변경한 경우에는 개념과 정답도 해당 문서에 맞춰 검토하세요.

| 경로 | 역할 |
| --- | --- |
| `src/library.json` | 개념, 문제, 정답, 해설, 참고 문서 |
| `src/game.js` | 탐사, 문제 풀이, 채점, 진행 기록 관리 |
| `src/art.js`, `src/sky.png` | 행성과 캐릭터, 배경 |
| `src/index.template.html`, `src/*.css` | 화면 구조, 모바일 레이아웃, 간편판 스타일 |
| `tools/reader.py` | 스크립트가 차단된 환경을 위한 탐사 노트 생성 |
| `tools/build.py` | 단일 HTML 빌드 및 결과 비교 |
| `tests/offline.cjs` | Node.js에서 실행하는 회귀 테스트 |

변경할 때는 소스를 편집한 뒤 빌드한 HTML도 함께 커밋하세요. 저장 코드는 문제의 순서를 기준으로 기록을 복원하므로 문항 순서나 구성을 바꿀 때는 기존 코드와의 호환성을 확인하세요.

## GitHub Pages 배포

저장소를 처음 설정할 때 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다.

[`pages.yml`](./.github/workflows/pages.yml)은 `main`을 대상으로 한 풀 리퀘스트와 `main` 푸시에서 HTML이 소스와 일치하는지 확인하고, 배포할 `index.html`로 회귀 테스트를 실행합니다. 풀 리퀘스트에서는 검증만 진행합니다. `main`에 푸시하면 검증을 통과한 HTML 한 파일만 자동 배포합니다.

수동으로 다시 배포하려면 **Actions → Verify and deploy ORBIT → Run workflow**에서 `main`을 선택합니다.

## 학습 자료와 출처

개인 학습을 위한 비공식 게임입니다. 실제 시험 문항을 제공하지 않으며 XP로 시험 점수를 예측할 수 없습니다.

- 사례 145개 중 120개는 [paullarionov/claude-certified-architect](https://github.com/paullarionov/claude-certified-architect)의 공개 연습문제를 바탕으로 만들었습니다. 원저작물의 이용 조건은 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)입니다. 비상업적 학습용으로 이용하세요.
- 나머지 25개는 제공된 CCA-F 학습 노트의 자체 제작 문항입니다. 게임에 맞게 한국어 지문, 보기, 해설과 일부 판정 조건을 수정했습니다.
- 코드 분석 훈련은 학습 노트에서 다룬 [Anthropic Agent SDK 데모](https://github.com/anthropics/claude-agent-sdk-demos)의 패턴을 참고한 축약 예시입니다. 주제별 문서와 시험 가이드의 표기 차이는 게임 안에서 확인할 수 있습니다.
