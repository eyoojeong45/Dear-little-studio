# 디어리틀 스튜디오 🎈

이유정의 1인 AI 오피스 — 도토리(피클) · 클로드 · 뮤즈가 함께 일하는 사무실을 웹 페이지로 옮긴 버전이에요.
GitHub Pages로 배포되고, Firebase Firestore와 실시간으로 동기화돼요.

- **사이트**: https://eyoojeong45.github.io/Dear-little-studio/
- **연동 규격(뮤즈에게 그대로 전달)**: [MUSE_SYNC.md](MUSE_SYNC.md)
- **Firebase 프로젝트**: `dear-little-studio` (설정은 `index.html`에 내장)

## 파일

| 파일 | 설명 |
|---|---|
| `index.html` | 앱 전체 (디자인 + 동작 + 내장 Firebase 설정 + Firestore 실시간 연동) |
| `floorplan.png` | 사무실 평면도 (방을 누르면 부서 상세로 이동) |
| `MUSE_SYNC.md` | Firestore 컬렉션 4개의 경로·필드 규격 · 예시 코드 · 보안 규칙 · 준비 순서 |
| `firebase-config.example.js` | (참고용) 다른 프로젝트로 바꿀 때의 설정 예시 |
| `deploy/pages.yml` | (선택) GitHub Actions 배포 워크플로 |

## AI 3인 부서 분담 (2026-12-19 확정)

| AI | 맡은 부서 | 담당 업무 |
|---|---|---|
| **도토리 (피클)** | 비서 · 경영기획팀 · 고객관리팀 | 메일 확인, 업무 외 개인 일정 관리, 노션 확인 후 구글 시트의 고객관리, 경영기획 |
| **뮤즈 (Muse)** | 마케팅팀 · 파트너십전략팀 | 인스타그램 알고리즘 확인·계정 관리·마케팅, 추천 업체 리스트업 등 |
| **클로드 (Claude)** | 플래닝운영팀 | 구글 시트 작성 및 정리, 디어리틀 계약서 작성 등 문서 담당 |

- **상시 규칙**: 모든 결정이 필요한 일은 도토리(피클)가 취합해 대표님께 보기 좋게 정리해서 알려 드려요.
- 뮤즈·클로드는 대표 결정이 필요한 일을 만나면 보드(`studio_decisions` 또는 업무 `note`·`assignee`)에 표시해 두면 돼요. 자세한 규격은 [MUSE_SYNC.md](MUSE_SYNC.md) 0번 참고.

## 화면

- **전체 평면도**: 부서 방을 눌러 이동, 오늘의 하이라이트, 부서 바로가기
- **대표실**: 대표가 정해 줘야 하는 것 체크리스트
- **경영기획 / 플래닝운영 / 마케팅 / 고객관리 / 파트너십**: 업무 목록 · 상태 순환(할 일 → 진행 중 → 완료) · 메모 수정 · 삭제 · 새 업무 추가
- **AI 비서 3명**: 도토리(피클) · 뮤즈 · 클로드의 상태(일하는 중/대기 중/마무리)와 하는 일이 Firestore에서 실시간으로 표시
- 다크/라이트 모드 전환 (오른쪽 위 🌙 / ☀️)

## Firebase 연결

1. Firebase 콘솔에서 **Firestore Database**가 준비돼 있어야 해요.
   (프로젝트 `dear-little-studio` → https://console.firebase.google.com/project/dear-little-studio/firestore → **데이터베이스 만들기** → Native 모드 → 규칙 게시)
   규칙은 [MUSE_SYNC.md](MUSE_SYNC.md) 5번에 있어요.
2. 페이지를 열면 `index.html`에 내장된 `firebaseConfig`로 **자동으로 연결**돼요.
3. 연결되면 상단 배지가 **`🟢 Firestore 실시간 연결됨`** 으로 바뀌고, 뮤즈가 Firestore 문서를 고치면
   열려 있는 페이지에 바로 반영돼요. 규칙 등록은 [MUSE_SYNC.md](MUSE_SYNC.md) 참고.

- Firestore가 아직 없거나 규칙에서 막히면 배지가 **`🟡 연결 대기 중 · 로컬 저장 중`** 으로 보이고,
  이 브라우저의 `localStorage`에 자동으로 저장돼요. (배지를 누르면 다시 연결)
- **⚙️ Firebase 연동** 모달에서 `firebaseConfig` JSON을 바꿔 넣거나, **샘플 데이터 올리기** / **기본 설정으로 되돌리기** / **로컬로만 보기** 를 쓸 수 있어요.

## ⚠️ 공개 저장소 주의

이 저장소는 **공개**이고 페이지도 인터넷에 열려 있어요.
실제 고객 이름 · 연락처 · 계약 금액 같은 개인정보는 **코드에 넣지 않고** Firestore 문서에만 넣어 주세요.
페이지의 기본(시드) 데이터는 모두 회원사 이름이 없는 예시예요.
`firebaseConfig`의 값들(apiKey 등)은 브라우저에 내려가는 공개 값이에요. 실제 보안은 Firestore 보안 규칙으로 정해요.

## 배포 (지금 상태)

GitHub Pages가 **`main` 브랜치 `/ (root)`(Deploy from a branch)** 에서 자동 배포 중이에요.
`main`에 푸시하면 1~2분 안에 https://eyoojeong45.github.io/Dear-little-studio/ 에 반영돼요.

**GitHub Actions로 배포하려면** (선택)
1. Settings → Pages 에서 Source를 **`GitHub Actions`** 로 바꾸고,
2. `.github/workflows/pages.yml` 파일을 만들어 `deploy/pages.yml` 내용을 그대로 붙여 넣어요.

> `deploy/pages.yml`은 일부러 `.github/workflows/` 밖에 두었어요. Pages 설정이 `Deploy from a branch`인 상태에서
> 워크플로가 돌면 배포가 실패하니까, Actions로 바꿀 때만 옮겨 주세요.
