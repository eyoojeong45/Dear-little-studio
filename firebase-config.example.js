/* firebase-config.example.js (참고용)
 * ─────────────────────────────────────────────
 * 디어리틀 스튜디오의 Firebase 설정은 index.html 안에 이미 들어 있어요.
 * 이 파일은 다른 Firebase 프로젝트로 바꿀 때의 예시예요.
 *
 * 1) 값을 채워서 name="FIREBASE_CONFIG"로 쓰거나,
 * 2) 페이지의 ⚙️ Firebase 연동 모달에 JSON을 붙여 넣으면 그 브라우저에만 저장돼요.
 *
 * firebaseConfig는 브라우저에 내려가는 공개 값이에요. 보안은 Firestore 규칙으로 정하세요.
 * (MUSE_SYNC.md 5번 참고)
 */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSy...",
  authDomain: "dear-little-studio.firebaseapp.com",
  projectId: "dear-little-studio",
  storageBucket: "dear-little-studio.firebasestorage.app",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000000000"
};
