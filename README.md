# Todo List App (React + Firebase)

這是一個支援跨裝置同步的 Todo List 應用程式，使用 React 開發，並整合了 Firebase 進行資料同步。
最新版本已包含時間軸日曆視圖 (Timeline Calendar) 與 PWA 支援。

## 📂 專案結構 (Refactored)

- **前端框架**: React + TypeScript + Vite
- **樣式**: Tailwind CSS
- **後端服務**: Firebase (Firestore Database, Authentication)
- **主要檔案**:
  - `src/App.tsx`: 主程式邏輯
  - `src/components/CalendarView.tsx`: 時間軸日曆視圖
  - `src/services/firebaseConfig.ts`: Firebase 設定檔
  - `.env.local`: 環境變數 (存放 API Key)

## ✨ 新增功能

- **時間軸日曆 (Timeline View)**: 
  - 支援以時間區塊顯示任務 (Start to End)。
  - 自動處理時間重疊 (Overlaps)。
  - 未排程任務 (Unscheduled) 獨立顯示。
- **PWA 支援**: 可安裝至手機桌面，體驗接近原生 App。
- **深色模式 (Dark Mode)**: 支援系統切換。

## 🚀 如何開始 (Quick Start)

### 1. 安裝依賴
請確保電腦已安裝 [Node.js](https://nodejs.org/)，然後在終端機執行：

```bash
npm install
```

### 2. 設定 Firebase (同步功能)

本專案需要 Firebase 服務才能完整運作：

1. 前往 [Firebase Console](https://console.firebase.google.com/) 建立新專案。
2. 新增一個 **Web App** (`</>`)，複製 `firebaseConfig` 物件內容。
3. 啟用 **Firestore Database**。
4. 啟用 **Authentication**，開啟 Email/Password 和 Google 登入。
5. 參考 `FIREBASE_SETUP_GUIDE.txt`，將設定填入 `.env.local` 檔案中。

### 3. 啟動專案
執行以下指令開啟開發伺服器：

```bash
npm run dev
```

## ☁️ 部署上架 (Deployment)

### 方法 A: Firebase Hosting (推薦)

本專案已包含 `firebase.json` 設定。

1. 安裝 Firebase Tools:
   ```bash
   npm install -g firebase-tools
   ```
2. 登入 Firebase:
   ```bash
   firebase login
   ```
3. 建置專案:
   ```bash
   npm run build
   ```
4. 部署:
   ```bash
   firebase deploy
   ```

### 方法 B: Vercel

1.  將程式碼推送到 GitHub。
2.  前往 [Vercel](https://vercel.com/) Import 專案。
3.  **重要**：在 Vercel 的 "Environment Variables" 設定中，填入 `.env.local` 的變數。
4.  Deploy!

## 📱 手機安裝 (PWA)
1.  用手機瀏覽器開啟部署後的網址。
2.  **iOS (Safari)**: 分享 -> 加入主畫面 (Add to Home Screen)。
3.  **Android (Chrome)**: 選單 -> 安裝應用程式。
