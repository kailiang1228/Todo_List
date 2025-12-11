import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// --- 設定指南 ---
// 1. 前往 https://console.firebase.google.com/ 建立一個新專案
// 2. 進入專案設定，選擇「新增應用程式 (Web)」，複製 firebaseConfig
// 3. 進入「Firestore Database」，建立資料庫，並在「規則 (Rules)」中暫時設為 allow read, write: if true; (測試用)
// 4. 將您的設定填入 .env.local 檔案中 (請參考 .env.example)。
// 5. 如果環境變數未設定，App 將會使用本機儲存 (不會同步)。

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// 檢查是否已設定 (檢查 apiKey 是否存在且不是預設值)
export const isFirebaseEnabled = 
  !!firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== "YOUR_API_KEY_HERE" &&
  firebaseConfig.apiKey !== "PLACEHOLDER_API_KEY";

// Initialize Firebase (Singleton pattern)
let app;
let db: any = null;
let auth: any = null;
let googleProvider: any = null;

if (isFirebaseEnabled) {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
  db = getFirestore(app);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
}

export { db, auth, googleProvider };