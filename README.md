# ZenFlow Todo

一個現代化、以行動裝置體驗為優先的待辦事項應用程式 (Todo List)。結合了簡潔的 iOS 風格介面與強大的日曆管理功能。

## ✨ 特色功能

*   **多種檢視模式**：
    *   **今日 (Today)**：專注於當下的任務，自動篩選出今天與過期的項目。
    *   **所有清單 (All Tasks)**：查看待辦事項 (Backlog) 與已完成 (Completed) 的歷史紀錄。
    *   **日曆行程 (Calendar)**：支援月檢視與日檢視，直觀地安排時間行程。
*   **雲端同步 (Firebase)**：
    *   支援 Google 登入。
    *   資料即時同步至雲端資料庫 (Firestore)。
    *   若未設定 Firebase，自動切換為 **本地模式 (Local Mode)**，資料存於瀏覽器中。
*   **貼心設計**：
    *   **深色模式 (Dark Mode)**：自動偵測或手動切換。
    *   **資料備份**：支援匯出與匯入 JSON 格式的備份檔案。
    *   **行動優先**：針對手機操作優化的觸控體驗與滑動手勢。

## 🛠️ 技術堆疊

*   **前端框架**：React 18 + TypeScript
*   **建置工具**：Vite
*   **樣式庫**：Tailwind CSS
*   **後端服務**：Firebase (Authentication, Firestore, Hosting)
*   **圖示庫**：Lucide React

## 🚀 快速開始

### 1. 安裝依賴

```bash
npm install
```

### 2. 設定環境變數

請在專案根目錄建立 `.env.local` 檔案，並填入您的 Firebase 設定 (若只需本地執行可跳過)：

```env
VITE_FIREBASE_API_KEY=您的API_KEY
VITE_FIREBASE_AUTH_DOMAIN=您的專案ID.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=您的專案ID
VITE_FIREBASE_STORAGE_BUCKET=您的專案ID.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=您的SenderID
VITE_FIREBASE_APP_ID=您的AppID
```

> 詳細設定步驟請參考 `FIREBASE_SETUP_GUIDE.txt`。

### 3. 啟動開發伺服器

```bash
npm run dev
```

開啟瀏覽器訪問 `http://localhost:3000`。

## 📦 建置與部署

### 建置專案

```bash
npm run build
```

### 部署至 Firebase Hosting

```bash
firebase deploy
```

## 📱 PWA 安裝教學

- iPhone：Safari 開啟網址 → 分享 → 加入主畫面
- Android：Chrome 開啟網址 → 選單 → 安裝應用程式

## 🗂️ 專案結構

```
src/
├── components/    # UI 元件 (日曆、清單、Modal 等)
├── services/      # 邏輯服務 (Firebase, LocalStorage)
├── types.ts       # TypeScript 型別定義
├── utils.ts       # 工具函式 (日期處理等)
├── App.tsx        # 主應用程式入口
└── index.css      # 全域樣式 (Tailwind)
```
## 🔒 Firebase 規則

- 已登入者只能存取自己的 `/users/{userId}/todos`。
- 跨天（超過 24:00）任務自動進位，不會顯示在當天日曆底下。
- 25:00、26:00 為視覺屏障，防呆。

## 📄 授權

MIT License
