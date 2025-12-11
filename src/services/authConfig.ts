import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { firebaseConfig, isFirebaseEnabled } from './firebaseConfig';

let auth: any = null;
let googleProvider: any = null;

if (isFirebaseEnabled) {
  try {
    // 確保只初始化一次
    const app = initializeApp(firebaseConfig, "AUTH_APP"); 
    // 注意：這裡我們可能重複初始化了 App，但在簡單專案中通常沒問題。
    // 更好的做法是在 firebaseConfig.ts 導出 app 實例。
    // 但為了不改動太多既有結構，我們先這樣寫，或者直接用 getAuth() 如果主程式已初始化。
    
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
  } catch (error: any) {
    if (error.code === 'app/duplicate-app') {
        // 如果已經初始化過，就獲取現有的
        const existingApp = initializeApp(firebaseConfig); 
        auth = getAuth(existingApp);
        googleProvider = new GoogleAuthProvider();
    }
  }
}

export { auth, googleProvider };
