# MUSE_SYNC — 디어리틀 스튜디오 실시간 연동 규격

뮤즈(Muse)가 이 페이지의 데이터를 읽고 쓰기 위한 Firestore 규격이에요.
웹 앱은 Firebase JS SDK v10(모듈형)으로 같은 컬렉션을 구독(`onSnapshot`)하고 있어서,
뮤즈가 문서를 바꾸면 열려 있는 페이지에 **새로고침 없이** 바로 반영돼요.

- 사이트: https://eyoojeong45.github.io/Dear-little-studio/
- 저장소: https://github.com/eyoojeong45/Dear-little-studio
- Firebase 프로젝트 ID: **`dear-little-studio`**
- 데이터베이스: Cloud Firestore (Native 모드) — `(default)`
- 문서 경로: `projects/dear-little-studio/databases/(default)/documents/{컬렉션}/{문서ID}`
- SDK: `firebase` v10.14.1 — `firebase-app.js`, `firebase-firestore.js` (필요하면 `firebase-auth.js`)

> ⚠️ 이 저장소는 **공개(public)** 예요. 실제 고객 이름·연락처·계약 금액 같은 개인정보는
> 코드에 넣지 말고, Firestore 문서에만 넣어 주세요. (Firestore는 보안 규칙으로 접근을 좁힐 수 있어요.)

---

## AI 3인 부서 분담 (2026-12-19 확정)

| AI | 맡은 부서 | 담당 업무 |
|---|---|---|
| **도토리 (피클 / `pickle`)** | **비서 · 경영기획팀(`biz`) · 고객관리팀(`care`)** | 메일 확인, 업무 외 개인 일정 관리, 노션 확인 후 구글 시트의 고객관리, 경영기획 |
| **뮤즈 (Muse / `muse`)** | **마케팅팀(`mkt`) · 파트너십전략팀(`partner`)** | 인스타그램 알고리즘 확인·계정 관리·마케팅, 추천 업체 리스트업 등 |
| **클로드 (Claude / `claude`)** | **플래닝운영팀(`plan`)** | 구글 시트 작성 및 정리, 디어리틀 계약서 작성 등 문서 담당 |

- 팀별 담당 AI: `biz`·`care` → **도토리**, `mkt`·`partner` → **뮤즈**, `plan` → **클로드**.
- `대표`는 대표님이 결정하거나 직접 전화해야 하는 일에만 써요.
- 디어리틀 계약서 작성·개정 등 문서 작업은 부서와 상관없이 **클로드**가 맡아요.
- AI 이름은 `studio_tasks.assignee`에 한글로 `도토리`·`뮤즈`·`클로드`·`대표` 중 하나로 써요. `studio_agents` 문서 ID는 `pickle`·`muse`·`claude`예요.

### 📌 상시 규칙 — 대표 결정이 필요한 일

> **모든 결정이 필요한 일은 도토리(피클)가 취합해 대표님께 보기 좋게 정리해서 알려 드린다.**

- 뮤즈·클로드가 일하다가 대표 결정(결재·승인·선택·업체 확정 등)이 필요한 일을 만나면 **임의로 정하지 말고 보드에 남겨요.**
  - `studio_decisions`에 결정 문항을 `done: false`, `order`를 붙여 등록하거나,
  - 해당 업무의 `note`에 `대표 결정 필요: …`라고 적고, `studio_tasks`의 `assignee`를 `대표`로 바꿔 두거나,
  - `studio_agents`의 `currentTask`에 `대표 결정 필요 — …`를 남겨요.
- **도토리(피클)가 그 목록을 취합해 대표님께 보기 좋게 정리해 드리므로**, 뮤즈·클로드는 결정이 필요한 부분만 명확히 표시해 두면 돼요.

---

## 0. 처음 한 번 — Firestore 준비 (5분)

웹 앱에 Firebase 설정은 이미 들어가 있지만, **Firestore 데이터베이스는 아직 없으면
페이지 배지가 `🟡 연결 대기 중 · 로컬 저장 중`으로 표시돼요.** 아래를 한 번만 해 주세요.

1. https://console.firebase.google.com/project/dear-little-studio/firestore 접속
2. **데이터베이스 만들기** → **Native 모드(프로덕션 모드 아님)** → 지역 선택(예: `asia-northeast3` 서울) → 만들기
3. **규칙** 탭에 아래 5번의 “처음 붙이는 동안” 규칙을 붙여넣고 **게시**
4. 페이지 새로고침 → 상단 배지가 **`🟢 Firestore 실시간 연결됨`** 으로 바뀜
5. (선택) 페이지 오른쪽 위 **⚙️ Firebase 연동 → 샘플 데이터 올리기** 로 예시 데이터 채우기

> 배지는 눌러서 다시 연결할 수 있어요. Firestore가 준비되기 전에는 브라우저 `localStorage`에만 저장되고,
> 준비된 뒤 페이지를 열면 Firestore가 기준이 돼요.

---

## 1. Firebase 연결 정보

웹 앱 설정(`firebaseConfig`)은 **`index.html` 안에 내장**되어 있어요. 페이지를 열면 자동으로 연결을 시도해요.

```js
const firebaseConfig = {
  apiKey: "AIzaSyDDGel65o-XU6cPiRTr4p5BPoRiqasXgBQ",
  authDomain: "dear-little-studio.firebaseapp.com",
  projectId: "dear-little-studio",
  storageBucket: "dear-little-studio.firebasestorage.app",
  messagingSenderId: "606730845906",
  appId: "1:606730845906:web:57b0f64a8471cdb734370b",
  measurementId: "G-HWQS1HJQ48"
};
```

이 값들은 브라우저에 내려가는 **공개 값**이라 저장소에 있어도 돼요. 실제 보안은 **Firestore 보안 규칙**이 담당해요.
(브라우저에서 ⚙️ Firebase 연동 모달에 다른 JSON을 붙여넣으면 그 브라우저의 `localStorage['dear-little:firebase-config']`에만 덮어써요.
저장소의 기본 설정은 바뀌지 않아요.)

**뮤즈가 연결하는 방법 (둘 중 하나):**

- **브라우저/Node — Web SDK**: 위 `firebaseConfig` 그대로 `initializeApp`에 넣기 (아래 3번 예시)
- **서버 — firebase-admin**: 프로젝트 ID `dear-little-studio` + 서비스 계정 키로 `initializeApp({ credential, projectId: 'dear-little-studio' })`

---

## 2. 컬렉션 스키마

컬렉션 4개, 문서 ID는 자유(시드는 `s-…` 형태). 필요한 필드만 쓰고 나머지는 생략해도 돼요.

### 2-1. `studio_tasks` — 부서 업무 보드

경로: `studio_tasks/{taskId}`

| 필드 | 타입 | 값 | 설명 |
|---|---|---|---|
| `team` | string | `biz` \| `plan` \| `mkt` \| `care` \| `partner` | 부서 ID |
| `title` | string | 예: `신규 고객 베뉴·스냅 큐레이션` | 업무 제목 (**필수** — 비어 있으면 화면에 안 나와요) |
| `ctx` | string | 예: `12/31 10:00`, `2027-01-02 · 현장동행` | 날짜/조건 등 짧은 맥락 |
| `note` | string | 자유 텍스트 | 메모 |
| `status` | string | `todo` \| `doing` \| `done` | 탭에서 누르면 `todo → doing → done → todo` 순환 |
| `pin` | boolean | `true`/`false` | `true`면 “이번 주” 배지 + 목록 상단 |
| `assignee` | string | `도토리` \| `뮤즈` \| `클로드` \| `대표` \| `''` | 담당 (선택). 팀별 담당 AI — `biz`·`care`: `도토리` / `mkt`·`partner`: `뮤즈` / `plan`: `클로드` / 대표 결정·전화: `대표`. 계약서 등 문서 작업은 `클로드` |
| `createdAt` | number(timestamp) | `Date.now()` 값 | 목록 정렬 기준 (없으면 0으로 취급) |
| `updatedAt` | timestamp | `FieldValue.serverTimestamp()` | 마지막 수정 |

- 정렬: 클라이언트에서 `pin DESC → createdAt ASC → title` 로 해요. `orderBy` 인덱스는 필요 없어요.
- 부서 ID와 이름 · 담당 AI: `biz` 경영기획팀 (**도토리**) · `plan` 플래닝운영팀 (**클로드**) · `mkt` 마케팅팀 (**뮤즈**) · `care` 고객관리팀 (**도토리**) · `partner` 파트너십전략팀 (**뮤즈**)

### 2-2. `studio_decisions` — 대표실 “정해 주셔야 하는 것”

경로: `studio_decisions/{decisionId}`

> 대표 결정이 필요한 일은 모두 **도토리(피클)가 취합해 대표님께 보기 좋게 정리해서 알려 드려요.**
> 뮤즈·클로드가 결정 필요 사항을 만나면 이 컬렉션에 문항을 `done: false`로 남기거나(또는 업무 `note`·`assignee`에 표시), 도토리에게 넘겨 주세요.

| 필드 | 타입 | 값 | 설명 |
|---|---|---|---|
| `txt` | string | 예: `12월 런칭가 마감 계약 목표 (건수 + 총액)` | 결정 문항 |
| `done` | boolean | `true`/`false` | 체크(완료) 여부 |
| `order` | number | `1, 2, 3 …` | 표시 순서 |
| `createdAt` | number(timestamp) | timestamp | 보조 정렬 |
| `updatedAt` | timestamp | 서버 시각 | 마지막 수정 |

### 2-3. `studio_agents` — AI 비서 3명 상태 (문서 ID 고정)

경로: `studio_agents/pickle` (도토리) · `studio_agents/muse` (뮤즈) · `studio_agents/claude` (클로드)

문서 ID는 `pickle` · `muse` · `claude` 세 개예요. 다른 ID는 화면에 나오지 않아요.

| 필드 | 타입 | 값 | 설명 |
|---|---|---|---|
| `status` | string | `working` \| `idle` \| `done` | `working`=일하는 중, `idle`=대기 중, `done`=마무리 |
| `currentTask` | string | 예: `12/19 행사 타임라인 점검 중` | 지금 하는 일 (비우면 표시 안 함) |
| `updatedAt` | timestamp | 서버 시각 | 마지막 수정 |

```js
// 예: 뮤즈가 "일하는 중"으로 바꾸기
await setDoc(doc(db, 'studio_agents', 'muse'), {
  status: 'working',
  currentTask: '런칭가 마감 캐러셀 카피 3안 작성',
  updatedAt: serverTimestamp()
}, { merge: true });
```

### 2-4. `studio_highlights` — 오늘의 하이라이트 카드

경로: `studio_highlights/{highlightId}`

| 필드 | 타입 | 값 | 설명 |
|---|---|---|---|
| `ico` | string | 이모지 1개 (`🎈`, `📸`, `📝` …) | 아이콘 |
| `title` | string | 예: `이번 주 돌잔치 현장 동행` | 제목 |
| `sub` | string | 예: `토요일 11:00 · 전날 저녁 알림 예정` | 부제 |
| `badge` | string | `D-1`, `대기중`, `완료` … | 오른쪽 배지 문구 |
| `cls` | string | `urgent` \| `wait` \| `ok` | 배지 색 (분홍/주황/초록) |
| `order` | number | `1, 2, 3 …` | 표시 순서 |
| `updatedAt` | timestamp | 서버 시각 | 마지막 수정 |

---

## 3. 뮤즈가 쓰는 방법 (Web SDK 예시)

```js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getFirestore, collection, doc, setDoc, updateDoc, deleteDoc,
  serverTimestamp, onSnapshot, query
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyDDGel65o-XU6cPiRTr4p5BPoRiqasXgBQ",
  authDomain: "dear-little-studio.firebaseapp.com",
  projectId: "dear-little-studio",
  storageBucket: "dear-little-studio.firebasestorage.app",
  messagingSenderId: "606730845906",
  appId: "1:606730845906:web:57b0f64a8471cdb734370b",
  measurementId: "G-HWQS1HJQ48"
};

const app = initializeApp(firebaseConfig);
const db  = getFirestore(app);

// 1) 업무 추가
await setDoc(doc(collection(db, 'studio_tasks')), {
  team: 'mkt',
  title: '런칭가 마감 릴스 초안',
  ctx: '12/21 업로드',
  note: '',
  status: 'doing',
  pin: false,
  assignee: '뮤즈',
  createdAt: Date.now(),
  updatedAt: serverTimestamp()
});

// 2) 완료 처리 (todo → doing → done)
await updateDoc(doc(db, 'studio_tasks', TASK_ID), {
  status: 'done',
  updatedAt: serverTimestamp()
});

// 3) 메모 수정
await updateDoc(doc(db, 'studio_tasks', TASK_ID), {
  note: '캡션 초안 확인 후 업로드',
  updatedAt: serverTimestamp()
});

// 4) 내 상태 알리기
await setDoc(doc(db, 'studio_agents', 'muse'), {
  status: 'working',
  currentTask: '런칭가 마감 릴스 초안',
  updatedAt: serverTimestamp()
}, { merge: true });

// 5) 실시간 구독 (웹 앱이 하는 것과 동일)
onSnapshot(query(collection(db, 'studio_tasks')), snap => {
  console.log(snap.docs.map(d => ({ id: d.id, ...d.data() })));
});
```

Node/서버에서 돌린다면 `firebase-admin`으로 같은 컬렉션에 쓰면 돼요. 필드 이름과 값 규칙은 위와 같아요.
(예: `db.collection('studio_agents').doc('muse').set({ status:'working', currentTask:'…', updatedAt: FieldValue.serverTimestamp() }, { merge:true })`)

---

## 4. 샘플(시드) 데이터

페이지에서 **⚙️ Firebase 연동 → 샘플 데이터 올리기** 를 누르면 아래 문서들이 들어가요.
이미 내용이 있는 컬렉션은 건너뛰니, 운영 중인 데이터를 덮어쓸 걱정은 없어요.

- `studio_tasks` 19건 (`s-biz-1` … `s-part-4`, 계약서 중복 1건은 병합 · 각 업무에 `assignee` 포함)
- `studio_decisions` 10건 (`s-dec-1` … `s-dec-10`)
- `studio_highlights` 3건 (`s-hl-1` … `s-hl-3`)
- `studio_agents` 3건 (`pickle`, `muse`, `claude`)

시드 문서는 **회원사 이름이 없는 예시**예요. 실제 업무는 뮤즈가 Firestore에 직접 넣거나,
페이지의 **+ 새 업무** 로 추가하면 돼요.

---

## 5. 보안 규칙

처음 붙이는 동안은 아래처럼 열어 두고,

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /studio_tasks/{id}      { allow read, write: if true; }
    match /studio_decisions/{id}  { allow read, write: if true; }
    match /studio_agents/{id}     { allow read, write: if true; }
    match /studio_highlights/{id} { allow read, write: if true; }
  }
}
```

뮤즈·클로드가 붙은 뒤에는 Firebase Auth(예: Google 로그인)를 켜고 아래처럼 좁히는 걸 권해요.

```
match /studio_tasks/{id} {
  allow read: if request.auth != null;
  allow write: if request.auth != null
               && request.auth.uid in ['<이유정 UID>', '<뮤즈 서비스 계정 UID>'];
}
```

> 규칙을 좁혀 로그인 없이 못 읽게 되면, 로그인 전 페이지는 배지가 `🟡 연결 대기 중 · 로컬 저장 중`으로
> 바뀌고 로컬 저장으로 물러나요. (그때는 페이지에 로그인 기능을 붙이거나, 읽기만이라도 열어 둬야 해요.)

---

## 6. 상태 배지 · 알아 둘 점

- 페이지는 **로컬 미리보기 모드**와 **Firestore 실시간 모드** 두 가지로 동작해요.
  연결 전에는 브라우저 `localStorage`에만 저장되고, 연결하면 Firestore가 기준이 돼요.
- 상단 배지:
  - `🟢 Firestore 실시간 연결됨` — 4개 컬렉션 실시간 구독 중
  - `연결 확인 중…` — 연결 시도 중
  - `🟡 연결 대기 중 · 로컬 저장 중` — Firestore DB가 아직 없거나 규칙에서 막힘. 배지를 누르면 다시 연결
  - `⚪ 로컬 미리보기 모드` — “로컬로만 보기”를 누른 상태
- 연결이 안 되거나 규칙에서 거부되면 자동으로 `localStorage`에 저장하는 쪽으로 물러나요.
- 업무를 삭제하면 문서가 실제로 지워져요(복구 없음). 숨기고 싶으면 `status: 'done'`을 쓰세요.
- 페이지를 연 브라우저마다 실시간 연결되므로, 뮤즈가 `studio_agents/muse`를 `working`으로 바꾸면
  열려 있는 페이지의 AI 비서 줄에 바로 “뮤즈 · 일하는 중 · [하는 일]”이 나타나요.
