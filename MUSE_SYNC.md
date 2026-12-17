# MUSE_SYNC — 디어리틀 스튜디오 실시간 연동 규격

뮤즈(Muse)가 이 페이지의 데이터를 읽고 쓰기 위한 Firestore 규격이에요.
웹 앱은 Firebase JS SDK v10(모듈형)으로 같은 컬렉션을 구독(`onSnapshot`)하고 있어서,
뮤즈가 문서를 바꾸면 열려 있는 페이지에 **새로고침 없이** 바로 반영돼요.

- 사이트: https://eyoojeong45.github.io/Dear-little-studio/
- 저장소: https://github.com/eyoojeong45/Dear-little-studio
- 데이터베이스: Firestore (Native 모드)
- SDK: `firebase` v10.14.1 — `firebase-app.js`, `firebase-firestore.js`, (선택) `firebase-auth.js`

> ⚠️ 이 저장소는 **공개(public)** 예요. 실제 고객 이름·연락처·계약 금액 같은 개인정보는
> 코드에 넣지 말고, Firestore 문서에만 넣어 주세요. (Firestore는 보안 규칙으로 접근을 좁힐 수 있어요.)

---

## 1. 연결 정보는 어디에 있나

페이지는 아래 두 곳 중 하나에서 `firebaseConfig`를 찾아요. 우선순위는 위가 먼저예요.

| 순서 | 위치 | 설명 |
|---|---|---|
| 1 | `window.FIREBASE_CONFIG` | 저장소 루트의 `firebase-config.js`가 이 전역 변수를 정의해요. (`firebase-config.example.js`를 복사해서 사용) |
| 2 | `localStorage['dear-little:firebase-config']` | 앱 안의 **⚙️ Firebase 연동** 모달에서 JSON을 붙여 넣으면 여기에 저장돼요. |

`firebaseConfig`는 원래 공개되는 값이에요(브라우저에 내려가는 값). 실제 보안은 **Firestore 보안 규칙**이 담당해요.

---

## 2. 컬렉션 스키마

컬렉션 4개, 문서 ID는 자유(시드는 `s-…` 형태). 필요한 필드만 쓰고 나머지는 생략해도 돼요.

### 2-1. `studio_tasks` — 부서 업무 보드

| 필드 | 타입 | 값 | 설명 |
|---|---|---|---|
| `team` | string | `biz` \| `plan` \| `mkt` \| `care` \| `partner` | 부서 ID |
| `title` | string | 예: `신규 고객 베뉴·스냅 큐레이션` | 업무 제목 (필수) |
| `ctx` | string | 예: `12/31 10:00`, `2027-01-02 · 현장동행` | 날짜/조건 등 짧은 맥락 |
| `note` | string | 자유 텍스트 | 메모 |
| `status` | string | `todo` \| `doing` \| `done` | 탭에서 누르면 `todo → doing → done → todo` 순환 |
| `pin` | boolean | `true`/`false` | `true`면 “이번 주” 배지 + 목록 상단 |
| `assignee` | string | `도토리` \| `뮤즈` \| `클로드` \| `대표` \| `''` | 담당 (선택) |
| `createdAt` | number(timestamp) | `Date.now()` 값 | 목록 정렬 기준 (없으면 0으로 취급) |
| `updatedAt` | timestamp | `FieldValue.serverTimestamp()` | 마지막 수정 |

정렬은 클라이언트에서 `pin DESC → createdAt ASC → title` 로 해요. `orderBy` 인덱스는 필요 없어요.

### 2-2. `studio_decisions` — 대표실 “정해 주셔야 하는 것”

| 필드 | 타입 | 값 | 설명 |
|---|---|---|---|
| `txt` | string | 예: `12월 런칭가 마감 계약 목표 (건수 + 총액)` | 결정 문항 |
| `done` | boolean | `true`/`false` | 체크 여부 |
| `order` | number | `1, 2, 3 …` | 표시 순서 |
| `createdAt` | number | timestamp | 보조 정렬 |
| `updatedAt` | timestamp | 서버 시각 |

### 2-3. `studio_agents` — AI 비서 3명 상태 (문서 ID 고정)

문서 ID는 `pickle` · `muse` · `claude` 세 개예요. 다른 ID는 화면에 나오지 않아요.

| 필드 | 타입 | 값 | 설명 |
|---|---|---|---|
| `status` | string | `working` \| `idle` \| `done` | `working`=일하는 중, `idle`=대기 중, `done`=마무리 |
| `currentTask` | string | 예: `12/19 행사 타임라인 점검 중` | 지금 하는 일 (비우면 표시 안 함) |
| `updatedAt` | timestamp | 서버 시각 |

```js
// 예: 뮤즈가 "일하는 중"으로 바꾸기
await setDoc(doc(db, 'studio_agents', 'muse'), {
  status: 'working',
  currentTask: '런칭가 마감 캐러셀 카피 3안 작성',
  updatedAt: serverTimestamp()
}, { merge: true });
```

### 2-4. `studio_highlights` — 오늘의 하이라이트 카드

| 필드 | 타입 | 값 | 설명 |
|---|---|---|---|
| `ico` | string | 이모지 1개 (`🎈`, `📸`, `📝` …) | 아이콘 |
| `title` | string | 예: `이번 주 돌잔치 현장 동행` | 제목 |
| `sub` | string | 예: `토요일 11:00 · 전날 저녁 알림 예정` | 부제 |
| `badge` | string | `D-1`, `대기중`, `완료` … | 오른쪽 배지 문구 |
| `cls` | string | `urgent` \| `wait` \| `ok` | 배지 색 (분홍/주황/초록) |
| `order` | number | `1, 2, 3 …` | 표시 순서 |
| `updatedAt` | timestamp | 서버 시각 |

---

## 3. 뮤즈가 쓰는 방법 (Web SDK 예시)

```js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getFirestore, collection, doc, setDoc, updateDoc, deleteDoc,
  serverTimestamp, onSnapshot, query
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const app = initializeApp(FIREBASE_CONFIG);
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

// 2) 상태 바꾸기 (todo → doing → done)
await updateDoc(doc(db, 'studio_tasks', TASK_ID), {
  status: 'done',
  updatedAt: serverTimestamp()
});

// 3) 내 상태 알리기
await setDoc(doc(db, 'studio_agents', 'muse'), {
  status: 'working',
  currentTask: '런칭가 마감 릴스 초안',
  updatedAt: serverTimestamp()
}, { merge: true });

// 4) 실시간 구독 (웹 앱이 하는 것과 동일)
onSnapshot(query(collection(db, 'studio_tasks')), snap => {
  console.log(snap.docs.map(d => ({ id: d.id, ...d.data() })));
});
```

Node/서버에서 돌린다면 `firebase-admin`으로 같은 컬렉션에 쓰면 돼요. 필드 이름과 값 규칙은 위와 같아요.

---

## 4. 샘플(시드) 데이터

페이지에서 **⚙️ Firebase 연동 → 샘플 데이터 올리기** 를 누르면 아래 문서들이 들어가요.
이미 내용이 있는 컬렉션은 건너뛰니, 운영 중인 데이터를 덮어쓸 걱정은 없어요.

- `studio_tasks` 20건 (`s-biz-1` … `s-part-4`)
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

---

## 6. 알아 둘 점

- 페이지는 **로컬 미리보기 모드**와 **Firebase 실시간 모드** 두 가지로 동작해요.
  연결 전에는 브라우저 `localStorage`에만 저장되고, 연결하면 Firestore가 기준이 돼요.
- 연결 상태는 상단 배지로 확인할 수 있어요: `🟢 Firebase 실시간 연결됨` / `⚪ 로컬 미리보기 모드`.
- 연결이 끊기거나 규칙에서 거부되면 배지가 `연결 오류 · permission-denied` 처럼 바뀌어요.
- 업무를 삭제하면 문서가 실제로 지워져요(복구 없음). 숨기고 싶으면 `status: 'done'`을 쓰세요.
