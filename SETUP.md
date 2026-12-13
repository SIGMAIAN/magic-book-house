# 設定紀錄：Firebase（登入與雲端存檔）和 GitHub Pages（放遊戲）

全部免費（Firebase 維持 **Spark** 方案，不綁信用卡）。**不需要把任何密碼告訴 Claude**。

## 目前狀態（2026-12-13）

| 項目 | 設定 |
|---|---|
| GitHub 專案 | `SIGMAIAN/magic-book-house`（Public） |
| 遊戲網址 | https://sigmaian.github.io/magic-book-house/ |
| Firebase 專案 | `magic-book-house`（Spark 免費方案） |
| 登入方式 | Google 登入已開啟 |
| 授權網域 | `sigmaian.github.io` 已加入 |
| 資料庫 | Firestore，位置 asia-east1（台灣），正式版模式，`firestore.rules` 已發布 |
| 程式設定 | `js/firebase-config.js` 已填入六個設定值 |

`firebase-config.js` 裡的值本來就會放在網頁裡，不是密碼；資料保護靠 `firestore.rules`：每個家長帳號只能讀寫自己的資料，其他一律拒絕。

## 第一次登入

1. 打開遊戲網址，按地圖畫面的「家長」，先算一題乘法。
2. 按「用 Google 登入」，用家長的 Google 帳號登入。
3. 登入後，這台裝置原本的進度會自動合併上雲端；換裝置登入同一個 Google 帳號就能接著玩。

## 以後更新遊戲

- 改完程式後，把 `sw.js` 的 `VERSION` 加 1，裝置才會換掉舊的快取。
- 推到 GitHub 的 `main` 分支後，GitHub Pages 約 1 到 2 分鐘自動更新。
- 正式公開給別人用之前，預計改放 Cloudflare Pages，GitHub 專案可改回私人；到時要記得把新網域加進 Firebase 的授權網域。

## 如果要從頭重建（參考步驟）

### A. GitHub

1. GitHub 右上角 **＋** → **New repository**，名稱 `magic-book-house`，選 **Public**（免費帳號的 Pages 只能用公開專案），按 **Create repository**。
2. 把整個資料夾的內容（index.html、js、css 等）放進專案。
3. 專案 **Settings** → **Pages** → **Source** 選 **Deploy from a branch** → Branch 選 **main**、資料夾 **/ (root)** → **Save**。

### B. Firebase

1. https://console.firebase.google.com → **建立專案**，名稱 `magic-book-house`，不啟用 Google Analytics，方案保持 **Spark**。
2. 專案首頁按 **</>** 新增網頁應用程式（不要勾 Firebase Hosting），把畫面上 `firebaseConfig` 的六個值填進 `js/firebase-config.js`。
3. **Authentication** → **Sign-in method** → 開啟 **Google**。
4. **Authentication** → **Settings** → **授權網域** → 新增 `sigmaian.github.io`。
5. **Firestore Database** → **建立資料庫**，位置 **asia-east1**，**正式版模式**；到 **規則** 分頁貼上 `firestore.rules` 全部內容，按 **發布**。

## 常見問題

- **登入視窗跳不出來**：瀏覽器擋了彈出視窗。允許此網站彈出視窗，或再按一次（會改用整頁跳轉登入）。
- **出現 auth/unauthorized-domain**：授權網域沒加，或拼錯。
- **出現 permission-denied**：資料庫規則沒有發布成功。
- **免費額度夠嗎**：Spark 方案每天讀取 5 萬次、寫入 2 萬次。遊戲每關結束才存一次，家裡使用遠遠用不完。
