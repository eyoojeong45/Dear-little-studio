# CLAUDE_SYNC — 클로드(비서실) ↔ 디어리틀 스튜디오 연동 규격

클로드가 매일 아침 브리핑 때 스튜디오 페이지에 무엇을, 어디에, 어떻게 쓰는지 정한 문서예요.
컬렉션 구조와 필드 형식은 [MUSE_SYNC.md](MUSE_SYNC.md)를 그대로 따르고, 이 문서는 **클로드가 맡는 부분**만 정해요.

- 사이트: https://eyoojeong45.github.io/Dear-little-studio/
- Firebase 프로젝트: `dear-little-studio` · Cloud Firestore `(default)`
- 쓰는 시점: 매일 **10:50 아침 브리핑**(예약 작업 「디어리틀 아침 브리핑」)과, 대표가 「오늘 업무 보고」라고 할 때
- 기준 자료: claude.ai 프로젝트 「디어리틀」의 `04_비서실_할일_체크리스트` (원본). 스튜디오는 **보여 주는 화면**이고, 원본은 계속 04 문서예요.

---

## 1. 개인정보 규칙 (가장 중요)

저장소와 페이지는 **공개**예요. 보안 규칙이 `if true`로 열려 있는 동안에는 주소를 아는 누구나 읽고 쓸 수 있어요.
그래서 클로드는 스튜디오에 아래를 **절대 쓰지 않아요.**

| 쓰지 않는 것 | 바꿔 쓰는 방법 |
|---|---|
| 고객·아기 이름 | `1월 행사 고객`, `토탈 고객`처럼 **행사 월 + 상품**으로 |
| 금액(계약금·잔금·지원금·견적) | `잔금 안내`, `금액 확정`처럼 금액 없이 |
| 연락처·주소·계좌·사업자번호 | 쓰지 않음 |
| 베뉴·업체 이름 + 정확한 날짜를 함께 | 둘 중 하나만, 날짜는 `M/D`까지 |
| 계약서·후기 원문, 고객 취향 내용 | 쓰지 않음 |

예) 04 원문 `김OO 고객 연락: 성장영상 리스트 전달 + 잔금 145,000원 안내`
→ 스튜디오 `1월 행사 고객 · 성장영상 리스트 전달 + 잔금 안내`

> 로그인 규칙(MUSE_SYNC 5번 아래쪽)으로 좁힌 뒤에도 이 규칙은 그대로 지켜요. 자세한 내용은 claude.ai 프로젝트에만 둬요.

---

## 2. 클로드가 쓰는 문서 (클로드 것만)

클로드는 **아래 문서 ID만** 만들고 고치고 지워요. 도토리·뮤즈·대표가 만든 문서(`s-…`, 자동 ID 등)는 **읽기만** 하고 건드리지 않아요.

### 2-1. `studio_agents/claude` — 내 상태

| 때 | `status` | `currentTask` |
|---|---|---|
| 브리핑 시작 | `working` | `M/D 아침 브리핑 정리 중` |
| 브리핑 끝 | `done` | `M/D 브리핑 완료 · 오늘 꼭 N건 · 결정 대기 M건` |

`merge: true`로 이 두 필드와 `updatedAt`만 써요.

### 2-2. `studio_highlights/claude-hl-1` ~ `claude-hl-3` — 오늘 꼭 할 일

브리핑의 「🔴 오늘 꼭」(최대 3개)을 그대로 옮겨요. 매일 덮어써요.

| 필드 | 값 |
|---|---|
| `ico` | 잔금 `💰` · 행사 `🎈` · 콘텐츠 `📸` · 연락 `📞` · 결재 `✍️` · 그 밖 `📝` |
| `title` | 할 일 (1번 규칙대로 익명화, 25자 안팎) |
| `sub` | `04 #번호 · 담당팀` (예: `04 #69 · 플래닝운영`) |
| `badge` | 오늘이면 `오늘`, 기한이 있으면 `D-3`, 지났으면 `지연` |
| `cls` | `오늘`·`지연` → `urgent` / `D-1`~`D-3` → `wait` / 그 밖 → `ok` |
| `order` | `11`, `12`, `13` (다른 비서의 하이라이트 뒤에 나오도록) |

오늘 꼭 할 일이 3개보다 적으면 남는 `claude-hl-*` 문서는 **지워요**(내 문서만).

### 2-3. `studio_decisions/claude-dec-{04 번호}` — 대표가 정해 주셔야 하는 것

04 체크리스트에서 **대표 결정·결재·완료 확인을 기다리는 항목**을 올려요. (예: `claude-dec-9` 12월 계약 목표)

| 필드 | 값 |
|---|---|
| `txt` | `#번호 · 결정할 내용` (익명화) |
| `done` | 처음엔 `false` |
| `order` | `100 + 04 번호` (다른 문항 뒤에 번호순) |
| `createdAt` | 처음 만들 때 `Date.now()` |

- 04에서 해당 항목이 완료되면 → `done: true`로 바꿔요.
- 완료 7일이 지나 04 「완료 기록」으로 옮겨지면 → 그 `claude-dec-*` 문서를 지워요.

### 2-4. `studio_tasks` — 쓰지 않음 (지금은)

부서 업무 보드는 도토리·뮤즈·대표가 쓰는 공간이라 클로드는 **읽기만** 해요.
나중에 대표가 원하면 `claude-task-{04 번호}` 형식으로 04 항목을 부서별로 올리는 2단계를 따로 결재 받아요.

---

## 3. 스튜디오 → 04로 돌아오는 것 (양방향)

대표가 페이지 **대표실**에서 `claude-dec-*` 문항을 체크(`done: true`)하면, 다음 브리핑 때 클로드가 읽어서:

1. 04 체크리스트의 같은 번호를 `[x]`로 바꾸고 완료일을 적어요. (대표가 "완료 N"이라고 한 것과 같게 봐요)
2. 브리핑에 `🔁 스튜디오에서 체크: #9, #48` 한 줄로 알려요.

반대로 대표가 체크를 풀면(`done: false`) 04는 건드리지 않고 브리핑에서만 알려요.
`studio_tasks`의 상태 변화는 04에 반영하지 않아요(읽어서 브리핑 참고만).

---

## 4. 쓰는 방법 (Firestore REST)

클로드는 브라우저가 아니라 서버 쪽에서 REST로 써요. 키는 `index.html`의 공개 `apiKey`를 써요.

```
BASE=https://firestore.googleapis.com/v1/projects/dear-little-studio/databases/(default)/documents
KEY=<index.html의 apiKey>

# 쓰기(덮어쓰기·만들기) — 바꿀 필드만 updateMask로
PATCH $BASE/studio_agents/claude?key=$KEY&updateMask.fieldPaths=status&updateMask.fieldPaths=currentTask&updateMask.fieldPaths=updatedAt
{ "fields": {
    "status":      { "stringValue": "working" },
    "currentTask": { "stringValue": "12/19 아침 브리핑 정리 중" },
    "updatedAt":   { "timestampValue": "2026-12-19T01:50:00Z" } } }

# 읽기
GET $BASE/studio_decisions?key=$KEY&pageSize=100

# 지우기 (claude- 로 시작하는 내 문서만)
DELETE $BASE/studio_highlights/claude-hl-3?key=$KEY
```

- 숫자는 `integerValue`(문자열로, 예: `"111"`), 참/거짓은 `booleanValue`, 시각은 `timestampValue`(UTC ISO).
- `updatedAt`은 서버 시각 대신 쓰는 순간의 UTC 시각을 넣어요.

---

## 5. 연결이 안 될 때

- 쓰기가 실패하면(네트워크 차단, 규칙 거부, DB 없음) **브리핑은 평소대로 보내고**, 맨 끝에 `🔌 스튜디오 연동 실패` 한 줄만 붙여요. 다시 시도는 하지 않아요.
- 실패해도 04 문서와 고객관리 시트에는 영향이 없어요.
- 클로드 쪽 네트워크에서 `firestore.googleapis.com`이 허용되어 있어야 해요. (claude.ai 설정의 네트워크 허용 도메인)

---

## 6. 클로드가 하지 않는 것

- 다른 비서·대표의 문서 수정·삭제
- `studio_tasks` 쓰기 (2단계 결재 전)
- 보안 규칙·Firebase 설정 변경, 샘플 데이터 올리기
- 저장소(GitHub) 코드 수정·푸시
- 1번 규칙에 걸리는 정보 쓰기

---

변경 이력
- 2026-12-19 처음 작성 (비서실, 대표 요청)
