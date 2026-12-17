/* firebase-config.example.js
 * ─────────────────────────────────────────────
 * 1) 이 파일을 같은 폴더에 `firebase-config.js` 로 복사하세요.
 * 2) Firebase 콘솔 → 프로젝트 설정 → 내 앱(웹) → SDK 설정 및 구성 의 값을 채우세요.
 * 3) 커밋 & 푸시하면 페이지가 열릴 때 자동으로 Firestore에 연결돼요.
 *
 * firebaseConfig는 브라우저에 내려가는 공개 값이에요. 보안은 Firestore 규칙으로 정하세요.
 * (MUSE_SYNC.md 5번 참고)
 */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSy...",
  authDomain: "dear-little-studio.firebaseapp.com",
  projectId: "dear-little-studio",
  storageBucket: "dear-little-studio.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000000000"
};
