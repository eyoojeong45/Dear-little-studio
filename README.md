# 디어리틀 스튜디오 🎈

이유정의 1인 AI 오피스 — 도토리(피클) · 클로드 · 뮤즈가 함께 일하는 사무실을 웹 페이지로 옮긴 버전이에요.
GitHub Pages로 배포되고, Firebase Firestore와 실시간으로 동기화돼요.

- **사이트**: https://eyoojeong45.github.io/Dear-little-studio/
- **연동 규격(뮤즈에게 그대로 전달)**: [MUSE_SYNC.md](MUSE_SYNC.md)

## 파일

| 파일 | 설명 |
|---|---|
| `index.html` | 앱 전체 (디자인 + 동작 + Firebase 연동) |
| `floorplan.png` | 사무실 평면도 (방을 누르면 부서 상세로 이동) |
| `firebase-config.js` | (선택) `firebase-config.example.js`를 복사해 값을 채우면 자동 연결 |
| `MUSE_SYNC.md` | Firestore 컬렉션 4개의 필드 규격 · 예시 코드 · 보안 규칙 |
| `deploy/pages.yml` | GitHub Actions 배포 워크플로 (아래 “배포” 참고) |

## 화면

- **전체 평면도**: 부서 방을 눌러 이동, 오늘의 하이라이트, 부서 바로가기
- **대표실**: 대표가 정해 줘야 하는 것 체크리스트
- **경영기획 / 플래닝운영 / 마케팅 / 고객관리 / 파트너십**: 업무 목록 · 상태 순환(할 일 → 진행 중 → 완료) · 메모 수정 · 삭제 · 새 업무 추가
- 다크/라이트 모드 전환 (오른쪽 위 🌙 / ☀️)

## Firebase 연결 (3단계)

1. Firebase 콘솔에서 프로젝트를 만들고 **Firestore Database**를 Native 모드로 시작해요.
2. 페이지 오른쪽 위 **⚙️ Firebase 연동** → `firebaseConfig` JSON을 붙여 넣고 **연결하기**.
   (또는 `firebase-config.example.js`를 `firebase-config.js`로 복사해 값을 채워 커밋)
3. **샘플 데이터 올리기** 를 누르면 빈 Firestore에 예시 업무 20건 · 결정 10건 · 하이라이트 3건 · 비서 3명이 들어가요.

연결되면 상단 배지가 `🟢 Firebase 실시간 연결됨` 으로 바뀌고, 뮤즈가 Firestore 문서를 고치면
열려 있는 페이지에 바로 반영돼요. 자세한 규격은 [MUSE_SYNC.md](MUSE_SYNC.md).

## ⚠️ 공개 저장소 주의

이 저장소는 **공개**이고 페이지도 인터넷에 열려 있어요.
실제 고객 이름 · 연락처 · 계약 금액 같은 개인정보는 **코드에 넣지 않고** Firestore 문서에만 넣어 주세요.
페이지의 기본(시드) 데이터는 모두 회원사 이름이 없는 예시예요.

## 배포 (지금 상태)

코드는 `main` 브랜치에 다 올라가 있어요. **GitHub Pages만 켜면 바로 열려요.**

**가장 빠른 길 — 2번만 누르면 끝**

1. https://github.com/eyoojeong45/Dear-little-studio/settings/pages
2. **Source** → `Deploy from a branch` → Branch **`main`** / **`/ (root)`** → **Save**
3. 1~2분 뒤 https://eyoojeong45.github.io/Dear-little-studio/ 가 열려요.

**GitHub Actions로 배포하려면** (선택)

1. 위 Settings → Pages 에서 Source를 **`GitHub Actions`** 로 바꾸고,
2. 저장소에 `.github/workflows/pages.yml` 파일을 만들어 `deploy/pages.yml` 내용을 그대로 붙여 넣어요.
   (GitHub 웹 → **Add file** → **Create new file** → 이름에 `.github/workflows/pages.yml` 입력 → 붙여넣기 → Commit)
3. 그러면 `main`에 푸시할 때마다 자동으로 배포돼요.

> `deploy/pages.yml`은 일부러 `.github/workflows/` 밖에 두었어요. Pages 설정이 `Deploy from a branch`인 상태에서
> 워크플로가 돌면 배포가 실패하니까, Actions로 바꿀 때만 옮겨 주세요.
