# 魔法書屋：小狐狸魔法師的數學冒險（樣品）

給國小二年級的遊戲式數學練習網頁 App（PWA）。小狐狸魔法師帶著幻想生物，用答對的題目施放魔法，守護「數字之書」不被墨水怪偷走書頁。
樣品內容：二年級上學期數學一張地圖「數字之書房間」，8 關（6 關守塔、1 關菁英、1 關 Boss 卡牌戰）。
遊戲網址（GitHub Pages）：https://sigmaian.github.io/magic-book-house/
完整設計見 `DESIGN.md`；設定雲端存檔和上線步驟見 `SETUP.md`；換圖清單見 `ART_PROMPTS.md`。

## 怎麼玩

- 選小孩檔案 → 地圖選關 → 選難度（輕鬆／普通／勇者）和最多 5 張卡 → 開打。
- 守塔關：點幻想生物（或按鍵盤 1～5）跳出題目，答對才施放魔法；9 秒內答對有連擊加成。答錯不扣血，會顯示提示，同類題稍後再出。
- 發光的盾牌怪是菁英怪：點它（或按 E）回答，答對就破盾。之前答錯的題目，隔天會變成「點我複習」的錯題菁英怪回來，打倒等於複習完成。
- Boss 關是回合制：每回合抽 3 張卡，選一張（按 1～3），答對才發動攻擊、護盾或治療。
- 神秘書頁（卡包）只能靠答題獲得：每答對 5 題得 1 片書頁碎片，過關另有星星獎勵，5 片碎片換 1 張神秘書頁，打開會孵出幻想生物。沒有任何付費功能。
- 電腦可直接打數字、Enter 送出、Esc 取消；手機請橫拿。
- 家長設定（地圖畫面的「家長」按鈕，需先算一題乘法）：鎖定可玩到第幾關、錯題幾天後回來複習、音效、雲端登入、各單元答對率、匯出存檔、重設進度。

## 題目範圍（對照 108 課綱與 115 學年二上教材）

| 關卡 | 主題 | 課綱學習內容 |
|---|---|---|
| 1 數數書架 | 200 以內的數、位值、錢幣、比大小 | N-2-1、R-2-1、N-2-5 |
| 2 直式加減梯 | 二位數直式加減（進位、退位） | N-2-2 |
| 3 量尺魔法走廊 | 公分、公尺、量長度、長度加減 | N-2-11、S-2-3 |
| 4 神秘數字抽屜 | 加減互逆、找未知數、應用題 | N-2-3、R-2-4 |
| 5 菁英怪來襲 | 面積大小比較（數格子）＋前面主題 | N-2-12、S-2-5 |
| 6 乘法咒語桌 | 2、5、4、8 的乘法 | N-2-6、N-2-7 |
| 7 時鐘塔樓 | 3、6、9、7 的乘法、幾時幾分 | N-2-6、N-2-7、N-2-13 |
| 8 算盤蟲王 | 全部主題（Boss 卡牌戰） | 綜合 |

每個主題分基礎、熟練、挑戰三級，連續答對 3 題升一級，連錯 2 題降一級。

## 檔案結構

```
index.html               所有畫面
css/style.css            樣式（固定 960×540 畫面，自動縮放到螢幕）
js/util.js               小工具
js/firebase-config.js    Firebase 設定（空白＝只存在這台裝置）
js/art.js                程式畫的 Q 版圖；art/ 裡有同名 PNG 會自動替換
js/sound.js              音效、唸題目
js/data/cards.js         五科屬性、卡牌數值
js/data/map-g2-math.js   二年級數學地圖、8 關設定、三種難度
js/questions/grade2-math.js  題目產生器（含直式、尺、錢幣、時鐘等圖）
js/storage.js            存檔（本機 localStorage／Firebase）
js/learning.js           自動調難度、錯題複習、出題
js/ui/ask.js             答題面板（數字鍵盤、選擇題、提示）
js/modes/td.js           守塔玩法（書房戰場）
js/modes/boss.js         Boss 卡牌戰
js/ui/screens.js         標題、檔案、地圖、選卡、結算、卡包、家長設定
js/main.js               啟動
sw.js, manifest.webmanifest, icons/   PWA（加到主畫面、離線可玩）
firestore.rules          資料庫存取規則（每個帳號只能讀寫自己的資料）
art/                     放替換用的圖（見 ART_PROMPTS.md）
tools/build-single.py    把全部檔案打包成一個 HTML（dist/index.html，用於 Claude 私人試玩頁）
```

不需要任何建置工具，直接把整個資料夾放到 GitHub Pages 就能玩。
本機測試：在資料夾裡執行 `python3 -m http.server 8000`，開 http://localhost:8000 。

## 加新內容

- 新題目類型：在 `js/questions/` 加一個主題，`gen(tier)` 回傳 `{ prompt, type: 'num'|'choice', answer, options, unit, visual, hint, speak }`。
- 新地圖：仿照 `js/data/map-g2-math.js`，在 `index.html` 加上 `<script>`。
- 新卡牌：在 `js/data/cards.js` 加一筆，`art` 欄位寫圖的名稱，並在 `js/art.js` 加同名的圖（或放 `art/圖名.png`）。

## 相容性說明

從「甜點王國」改名時，卡牌和怪物的內部代號（例如 `strawberry`、`bug`）和存檔名稱 `dessertKingdom.save.v1` 都沒有改，所以舊進度可以直接沿用。畫面上顯示的名字和圖由 `cards.js` 的 `name`、`art` 欄位，以及 `art.js` 的 `monster` 對照表決定。
- 改版後把 `sw.js` 的 `VERSION` 加 1，裝置才會更新快取。
