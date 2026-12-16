# 換圖清單（給其他 AI 生圖用）

目前遊戲裡的圖都是程式畫的簡單 Q 版圖。想換成更漂亮的圖時，照下表請其他 AI（例如 Muse、Midjourney、Gemini）生成，
存成 PNG、檔名照表格，放進 `art/` 資料夾，重新整理網頁就會自動換上，**程式不用改**。
沒放的圖會繼續用程式畫的版本，所以可以一張一張慢慢換。

> 注意：只有放在 GitHub Pages（或其他正式網址）的版本會讀 `art/` 資料夾；Claude 的私人試玩網頁是單一檔案，固定用程式畫的圖。

## 目前狀態：3D 版（2026-12-13 換上）

`art/` 裡已經有 76 張 3D 立體風格的圖，取代程式畫的版本：

- 主角 4 張：fox、cat、owl、bear（512×512 透明 PNG）
- 怪物和頭目 12 張：ink、bookworm、inkblob、elite、paperplane、bookcover、bubble、bubblet、ghostink、abacusbug、glutton、boss（512×512 透明 PNG）
- 小圖示 6 張：page、pack、fragment、star、star_empty、lock（256×256 透明 PNG）
- 背景 5 張：title_bg、map_bg、field_bg、boss_bg、win_bg（1600×900 JPG）
- 幻想生物卡 9 張（2026-12-13 第二批）：c_dragon、c_hummingbird、c_penguin、c_jellyfish、c_fairy、c_owl、c_pegasus、c_turtle、c_kingdragon（512×512 透明 PNG；c_fairy 原圖透明處有很淡的方塊殘影，匯入時已清掉，角色本身沒動）
- 戰場地毯長條 1 張：carpet（512×128 JPG，左右兩端接得起來，遊戲沿路線一段段鋪）
- 第二、第三型態 18 張（2026-12-14 換上）：9 隻幻想生物的 `c_<圖名>_2.png`、`c_<圖名>_3.png`（512×512、256 色透明 PNG）
- 蛋 4 張（2026-12-14 換上）：`egg_1.png` 普通、`egg_2.png` 稀有、`egg_3.png` 閃耀、`egg_4.png` 傳說（512×512、256 色透明 PNG）

**第三階段的 22 張圖（第二、三型態 18 張和蛋 4 張）已換上（2026-12-14）。**

**國語和我的書房的 17 張圖已換上（2026-12-15，mbh-v18）：**

- 文字之書地圖背景 `map_bg_zh.jpg`（1600×900 JPG）。圖上畫了紅地毯小路，所以文字之書的關卡按鈕位置另外寫在 `js/data/map-g2-chinese.js` 的 `nodePos`，排在地毯上；換這張圖時要一起看按鈕位置。
- 國語幻想生物 4 張：`c_crane`、`c_koi`、`c_panda`、`c_qilin`（512×512、256 色透明 PNG）。c_qilin 身邊的白色漩渦是原圖就有的。
- 我的書房 12 張：`room_bg.jpg`（1600×900）、家具 `f_desk`、`f_shelf`、`f_rug`、`f_curtain`、`f_lamp`、`f_cushion`、`f_stove`、`f_inkwell`、`f_nest`（512×512）、戰利品 `t_abacus`、`t_crown`（256×256），都是 256 色透明 PNG。
- 國語第二、三型態 8 張（2026-12-15）：`c_crane_2`、`c_crane_3`、`c_koi_2`、`c_koi_3`、`c_panda_2`、`c_panda_3`、`c_qilin_2`、`c_qilin_3`（512×512、256 色透明 PNG）。

原圖是 1600×1600（背景 1920×1080），放進遊戲前縮小、壓成 256 色 PNG（背景壓成 JPG），讓手機載得快。
程式畫的平面圖現在只剩私人試玩網頁（單一檔案版）在用。

## 共通風格（每張圖的提示詞前面都加上這段）

```
Cute chibi (Q-version) illustration for a children's learning game, "Magic Book House" theme
(a cozy magical library), soft pastel colors (lavender purple, warm gold, cream, mint, sky blue),
thick rounded dark-purple outlines, flat shading with a little soft highlight, friendly and not scary,
no text, no watermark, centered subject, transparent background, PNG.
```

背景圖（`_bg` 結尾）不要透明背景，其他都要透明背景。所有角色、怪物、生物請保持同一個畫風（現在是 3D 立體風格，上面這段平面風格的提示詞是第一版用的）。

## 主角、怪物、Boss

| 檔名 | 內容 | 建議尺寸 | 提示詞（接在共通風格後面） |
|---|---|---|---|
| `art/fox.png` | 主角：小狐狸魔法師 | 512×512 | A small orange fox wizard with a big purple pointed hat with a gold star, a little cape, holding a magic wand with a star tip, cheerful pose, facing right |
| `art/cat.png` | 主角（可選）：小貓咪魔法師 | 512×512 | A small grey-and-white kitten wizard with a big mint-green pointed hat with a gold star, a mint-green robe, a curly tail, holding a magic wand with a star tip, cheerful pose, facing right |
| `art/owl.png` | 主角（可選）：貓頭鷹魔法師 | 512×512 | A small round brown owl wizard with big round cream eye patches, ear tufts, a blue pointed hat with a gold star, a blue robe, holding a magic wand with a star tip with one wing, cheerful pose, facing right |
| `art/bear.png` | 主角（可選）：小熊魔法師 | 512×512 | A small brown bear cub wizard with round ears, a berry-red pointed hat with a gold star, a berry-red robe, holding a magic wand with a star tip, cheerful pose, facing right |
| `art/ink.png` | 一般墨水怪（墨水滴） | 256×256 | A small round black-blue ink droplet monster with big white eyes and a tiny mischievous grin, little drips at the bottom, facing right |
| `art/bookworm.png` | 快速怪（書蟲，跑得快、血少） | 256×256 | A slim green bookworm with round glasses, wiggling fast, nibbling a corner of paper, facing right |
| `art/inkblob.png` | 胖墨水團（跑得慢、血多） | 256×256 | A big chubby dark-purple ink blob monster with a full round belly and a sleepy happy face, facing right |
| `art/elite.png` | 錯題菁英怪（錯題變成的發光大怪） | 384×384 | A larger ink monster wearing a glowing golden shield and a tiny crown, sparkling aura, still cute, facing right |
| `art/paperplane.png` | 紙飛機怪（第 3 關起，直線飛） | 256×256 | A cute paper airplane monster folded from homework paper, big white eyes on the nose, a small ink stain, speed lines behind, flying to the right |
| `art/bookcover.png` | 書皮盾牌怪（第 4 關起，前面有盾） | 256×256 | A blue ink droplet monster holding a thick book cover as a shield in front of it, a gold star on the cover, determined cute face, facing right |
| `art/glutton.png` | 小頭目：大胃書蟲（第 4 關） | 384×384 | A huge chubby green bookworm mini-boss with a big round belly, wide hungry mouth with tiny teeth, red antenna tips, a torn book page in its cheek, playful villain, facing right |
| `art/bubble.png` | 墨水泡泡怪（第 5 關起，打破會分裂） | 256×256 | A shiny translucent purple ink bubble monster with big eyes, small bubbles floating around it, facing right |
| `art/bubblet.png` | 小泡泡（泡泡怪分裂出來的） | 128×128 | A tiny translucent purple ink bubble with big eyes, same style as the bubble monster, facing right |
| `art/ghostink.png` | 隱形墨怪（第 6 關起，答對才現形） | 256×256 | A cute half-transparent blue ink ghost with a wavy bottom edge, dotted outline, surprised round mouth, faint sparkles, facing right |
| `art/abacusbug.png` | 算盤蟲（第 7 關起，走走停停） | 256×256 | A small orange bug carrying a little wooden abacus with colorful beads on its back, green head with antennae, facing right |
| `art/boss.png` | Boss：算盤蟲王 | 512×512 | A king bug boss made with an abacus: its body is an abacus frame with colorful beads, a small gold crown, ink-stained hands, playful villain smile, facing left |

## 幻想生物（卡牌，同一張圖用在守塔和卡牌）

| 檔名 | 卡名 | 建議尺寸 | 提示詞 |
|---|---|---|---|
| `art/c_dragon.png` | 算數小龍 | 256×256 | A baby purple dragon that breathes a small fireball shaped like a number, tiny wings |
| `art/c_hummingbird.png` | 數字蜂鳥 | 256×256 | A tiny bright hummingbird with sparkling fast wings and number-shaped feathers |
| `art/c_penguin.png` | 雪花小企鵝 | 256×256 | A small round penguin with a snowflake scarf, blowing snowflakes |
| `art/c_jellyfish.png` | 泡泡水母 | 256×256 | A floating pink jellyfish surrounded by shiny bubbles |
| `art/c_fairy.png` | 治癒小精靈 | 256×256 | A tiny flower fairy with leaf wings sprinkling glowing pollen, a little heart nearby |
| `art/c_owl.png` | 望遠貓頭鷹 | 256×256 | A wise round owl with a small telescope and big glasses |
| `art/c_pegasus.png` | 旋風小飛馬 | 256×256 | A small white pegasus with flapping wings making a little whirlwind |
| `art/c_turtle.png` | 書殼烏龜 | 256×256 | A turtle whose shell is a thick closed book, calm and sturdy, shield pose |
| `art/c_kingdragon.png` | 九九小神龍（傳說） | 256×256 | A legendary golden dragon wrapped around a glowing book of multiplication, majestic but cute, shiny rare look |
| `art/c_crane.png` | 千紙鶴（國語） | 1600 原圖 | A cute origami paper crane folded from a glowing book page with faint Chinese characters on it, flying pose, facing right |
| `art/c_koi.png` | 錦鯉（國語） | 1600 原圖 | A round chubby red-and-white koi fish leaping out of a small splash of ink-blue water, flicking its tail, facing right |
| `art/c_panda.png` | 竹簡熊貓（國語） | 1600 原圖 | A chubby baby panda holding up an unrolled bamboo-slip scroll like a shield, brave pose, facing right |
| `art/c_qilin.png` | 文字麒麟（國語，傳說） | 1600 原圖 | A legendary baby qilin with a soft golden mane and little antlers, floating Chinese brush-stroke characters swirling around it, majestic but cute, shiny rare look, facing right |

### 三個型態的名字（第二、三型態的圖檔名加 `_2`、`_3`）

| 第一型態圖 | 第一型態 | 第二型態 | 第三型態 |
|---|---|---|---|
| c_dragon | 算數小龍 | 算數飛龍 | 算數龍王 |
| c_hummingbird | 數字蜂鳥 | 彩虹蜂鳥 | 光速蜂鳥 |
| c_penguin | 雪花小企鵝 | 冰晶企鵝 | 極光企鵝皇帝 |
| c_jellyfish | 泡泡水母 | 珍珠水母 | 星海水母 |
| c_fairy | 治癒小精靈 | 花冠精靈 | 大地守護精靈 |
| c_owl | 望遠貓頭鷹 | 星象貓頭鷹 | 智慧貓頭鷹長老 |
| c_pegasus | 旋風小飛馬 | 雲翼飛馬 | 天空神馬 |
| c_turtle | 書殼烏龜 | 書塔烏龜 | 圖書館巨龜 |
| c_kingdragon | 九九小神龍 | 九九神龍 | 九九天龍 |
| c_crane | 千紙鶴 | 彩羽紙鶴 | 鳳翼紙鶴 |
| c_koi | 錦鯉 | 金鱗錦鯉 | 龍門錦鯉 |
| c_panda | 竹簡熊貓 | 書卷熊貓 | 守書熊貓大俠 |
| c_qilin | 文字麒麟 | 聖光麒麟 | 天書麒麟 |
| c_bee | 星星小蜜蜂 | 彩虹星蜂 | 流星蜂王 |
| c_dolphin | 唱歌小海豚 | 音符海豚 | 星海歌王海豚 |
| c_blockbear | 積木小熊 | 城堡積木熊 | 星光守衛熊 |
| c_unicorn | 星空小獨角獸 | 星河獨角獸 | 天星獨角獸 |
| c_ladybug | 彩虹小瓢蟲 | 七彩瓢蟲 | 虹光瓢蟲王 |
| c_snail | 雨滴小蝸牛 | 露珠蝸牛 | 彩虹雨蝸牛 |
| c_hedgehog | 栗子小刺蝟 | 松果刺蝟 | 森林守衛刺蝟 |
| c_deer | 四季小鹿 | 花冠小鹿 | 四季神鹿 |

## 小圖示

| 檔名 | 內容 | 建議尺寸 | 提示詞 |
|---|---|---|---|
| `art/page.png` | 要守護的書頁（血量圖示） | 128×128 | A single glowing magic book page with a gold corner, simple icon |
| `art/pack.png` | 神秘書頁（卡包） | 256×256 | A sealed magic scroll page tied with a purple ribbon and a star seal, sparkles |
| `art/fragment.png` | 書頁碎片 | 128×128 | A small torn piece of glowing magic paper, simple icon |
| `art/star.png` | 星星（拿到） | 128×128 | A shiny gold star with a cute face, simple icon |
| `art/star_empty.png` | 星星（沒拿到） | 128×128 | A pale lavender outlined star, simple icon |
| `art/lock.png` | 關卡鎖住 | 128×128 | A cute gold padlock with a small star, simple icon |

## 背景（不要透明背景）

| 檔名 | 內容 | 尺寸 | 提示詞 |
|---|---|---|---|
| `art/field_bg.jpg` | 守塔戰場（書房地板） | 1920×1080 | A top-down cozy magic library floor with light wooden planks, a row of bookshelves along the top edge, candles, potion bottles and stacks of books as decoration, a purple carpet path with gold edges that enters at the upper left, goes down, then up, then down again, and leaves at the lower right, where an open glowing magic book sits on a small wooden stand, no characters, no text. |
| `art/map_bg.jpg` | 冒險地圖「數字之書房間」 | 1920×968 | A cute storybook map of a big magical library room, bookshelves around the edges, a dotted purple carpet trail with 8 small round spots winding from the bottom-left up to the top-right, ending at a glowing magic door with a star, no text |
| `art/map_bg_zh.jpg` | 冒險地圖「文字之書房間」 | 1920×1080 | A cute storybook map of a cozy Chinese-calligraphy study room, scroll racks and ink brushes around the edges, a dotted red-and-gold carpet trail with 8 small round spots winding from the bottom-left up to the top-right, ending at a glowing scroll door, floating paper characters as decoration, no readable text |

| `art/title_bg.jpg` | 開始畫面 | 1920×1080 | 魔法書屋房間，中間留空放標題和按鈕 |
| `art/boss_bg.jpg` | 頭目戰（遊戲會蓋一層淡霧讓角色和血條清楚） | 1920×1080 | 書房中間有發光魔法陣 |
| `art/win_bg.jpg` | 過關畫面（輸的時候不用） | 1920×1080 | 彩帶和書頁飄落的慶祝畫面，中間留空 |

背景圖和地毯長條存成 `.jpg`（檔名照上表），其他圖存成 `.png`。

| `art/carpet.jpg` | 戰場地毯長條 | 1024×256（遊戲用 512×128） | 由左到右的紫色魔法地毯，上下有金邊，左右兩端要能無縫接起來，不透明 |

放了 field_bg 後，遊戲會照下面的路線在圖上鋪魔法地毯（有 carpet.jpg 就用它的圖案，轉角修成圓角，加上厚度和陰影；沒有就畫平面紫色地毯，所以圖上不用畫地毯），也不會再畫程式的小裝飾和右下角的「數字之書」，所以圖裡要有那本攤開的魔法書。遊戲畫面是 960×540，路線轉角大約在這些位置（左上角是 0,0）：
從左邊 (0,140) 進來 → (220,140) → 往下到 (220,390) → (480,390) → 往上到 (480,150) → (735,150) → 往下到 (735,410) → 終點停在魔法書上 (850,420)。
現在的 3D 戰場圖，魔法書的書頁中央大約在 (845,420)。地毯鋪到書的左邊緣 (x=775) 就收尾，怪物最後一小段直接走上書頁，走到終點就扣書頁。

## 星語之書（英語，2026-12-15 加入，圖還沒畫）

完整提示詞放在專案資料夾的 `muse-prompts/`（給毛毛用），這裡只列檔名。圖還沒放進 `art/` 前，遊戲用程式畫的代替圖和 emoji。

- 地圖背景和 4 隻英語生物，13 張（`毛毛_星語之書13張_提示詞.md`）：`map_bg_en.jpg`、`c_bee.png`、`c_dolphin.png`、`c_blockbear.png`、`c_unicorn.png`，以及這 4 隻的 `_2`、`_3`。2026-12-16 已換上，關卡按鈕位置寫在 `js/data/map-g2-english.js` 的 `nodePos`。
- 英語單字圖，60 張（`毛毛_星語之書單字圖60張_提示詞.md`）：`w_<代號>.png`，透明背景，512×512，一張只畫一樣東西，圖上不能有字母（2026-12-16 已全部換上，遊戲裡縮成 256×256）。代號：ant bird cup dog egg fish goat hat ink jet kite lion monkey nose ox pig queen rabbit sun toy up vest watch fox yoyo zebra cat duck frog bear cow bee apple banana cake milk candy dad mom brother sister grandpa grandma baby eye ear mouth hand standup sitdown listen look bequiet comehere goodjob moonfest halloween christmas newyear teachersday。
- 數字（one～ten）和顏色（red～brown）不用畫，程式畫的顏料和點點才會準。
- 單字圖不在啟動時預先讀，出到那一題才讀；讀不到就留著 emoji。

## 生活之書（2026-12-16 加入，2026-12-16 已換上）

13 張：地圖背景 1 張、4 隻生活生物 × 3 個型態。毛毛畫的 13 張已放進 `art/`（mbh-v28）：生物都是 512×512 透明背景 PNG，地圖是 1600×900 JPG；地圖的關卡按鈕放在圖上畫好的 8 個踏點上。畫風跟現在的 3D 絨毛風一樣。生物圖透明背景、1600 原圖、面向右邊；第二、三型態更大、更華麗，但要看得出是同一隻。

| 檔名 | 卡名 | 提示詞 |
|---|---|---|
| `art/map_bg_life.jpg` | 冒險地圖「生活之書房間」（1920×1080，不透明） | A cute 3D plush storybook map of a cozy little garden-and-town room inside a magic library: a small flower bed and vegetable garden, a tiny crosswalk with a traffic light, a window showing four seasons, a little music corner with a lamp and shadows, small community houses, a dotted green-and-gold trail with 8 small round spots winding from the bottom-left up to the top-right, ending at a glowing leafy door, no characters, no readable text |
| `art/c_ladybug.png` | 彩虹小瓢蟲 | A cute 3D plush baby ladybug with rainbow-colored round spots on its red shell, tiny wings buzzing, flying fast pose, facing right |
| `art/c_ladybug_2.png` | 七彩瓢蟲 | The same ladybug grown bigger, shell glowing with seven bright colors, sparkling trails behind it, facing right |
| `art/c_ladybug_3.png` | 虹光瓢蟲王 | The same ladybug as a majestic king, a small rainbow crown, shell shining with rainbow light, a rainbow arc behind it, facing right |
| `art/c_snail.png` | 雨滴小蝸牛 | A cute 3D plush baby snail with a light blue shell carrying little raindrops, sprinkling cool water drops, gentle smile, facing right |
| `art/c_snail_2.png` | 露珠蝸牛 | The same snail grown bigger, shell covered in shiny dew pearls, a small leaf umbrella, facing right |
| `art/c_snail_3.png` | 彩虹雨蝸牛 | The same snail as a grand rain guardian, a soft rainbow and gentle rain cloud above its glowing shell, facing right |
| `art/c_hedgehog.png` | 栗子小刺蝟 | A cute 3D plush baby hedgehog whose spines look like a round chestnut shell, curled half into a ball as a shield, brave pose, facing right |
| `art/c_hedgehog_2.png` | 松果刺蝟 | The same hedgehog grown bigger, spines like pine-cone scales, holding a small acorn shield, facing right |
| `art/c_hedgehog_3.png` | 森林守衛刺蝟 | The same hedgehog as a forest guard captain, a leaf cape and a wooden shield with a tree mark, standing tall, facing right |
| `art/c_deer.png` | 四季小鹿（傳說） | A legendary cute 3D plush baby deer whose little antlers carry a cherry blossom, a green leaf, a maple leaf and a snowflake, gentle glow, shiny rare look, facing right |
| `art/c_deer_2.png` | 花冠小鹿 | The same deer grown bigger, antlers forming a flower crown with blossoms of all four seasons, petals floating around, facing right |
| `art/c_deer_3.png` | 四季神鹿 | The same deer as a majestic four-season spirit, large glowing antlers with spring flowers, summer leaves, autumn maple and winter snow, a soft aurora behind it, facing right |

圖放好後要在 `js/data/map-g2-life.js` 加上關卡按鈕位置（`nodePos`），跟英語地圖一樣，等看到圖再調。

## 三本書的墨水王（2026-12-16 加入，2026-12-16 已換上）

3 張：國語、英語、生活各自的 Boss。毛毛畫的 3 張已放進 `art/`（mbh-v29，1600 原圖縮成 512×512 透明 PNG）；三隻比較朝正面，沒有左右翻轉（身上的字翻過來會反）。錯字墨水王身上是寫對的繁體字（書、文、錯、墨、亂、寫、語、國、學），SIGMA 同意照這張用。換上之前這三關的魔王用胖墨水團 `inkblob.png` 暫代（地圖上的魔王鈕和頭目戰都一樣），之後如果拿掉圖，也會自動回到暫代圖；數學照舊用算盤蟲王 `boss.png`。檔名照下表放進 `art/` 就會自動換上，不用改程式。畫風跟現在的 3D 絨毛風和算盤蟲王一樣：可愛的小反派、戴小金冠、透明背景、512×512（可以先畫 1600 再縮）、面向左邊（跟算盤蟲王一樣，頭目戰站在右邊面對主角）。

| 檔名 | Boss | 提示詞 |
|---|---|---|
| `art/boss_zh.png` | 錯字墨水王（文字之書） | A cute 3D plush ink king boss: a big round dark-blue ink blob body covered with wobbly, wrongly-written Chinese characters, a small gold crown, holding a dripping calligraphy brush like a scepter, ink splashes and torn paper scraps around it, playful villain smile, facing left |
| `art/boss_en.png` | 亂碼墨水王（星語之書） | A cute 3D plush ink king boss: a big round purple ink blob body with jumbled glowing alphabet letters (A, b, C, q, Z) floating and swirling around it like a messy cloud, a small gold crown, mischievous grin, little scrambled-letter sparks, playful villain, facing left |
| `art/boss_life.png` | 邋遢墨水王（生活之書） | A cute 3D plush ink king boss: a big round muddy-green ink blob body with messy smudges, a crumpled paper ball and a banana peel stuck on it, a slightly crooked small gold crown, a little cloud of dust around its feet, sloppy but playful villain smile, facing left |

## 我的書房（12 張，2026-12-15 已換上）

家具和戰利品是透明 PNG，物件放在畫面正中間、底部貼近圖的下緣（遊戲把圖的底部中間當成家具站的位置），顏色用淺一點的色調（遊戲的「換顏色」是把整張圖的色相轉 4 種角度，淺色轉起來比較好看）。地毯和窗簾要正面、稍微俯視的角度。

| 檔名 | 內容 | 尺寸 | 提示詞 |
|---|---|---|---|
| `art/room_bg.jpg` | 書房背景（不透明） | 1920×1080 | A cozy empty magic study room seen from the front, soft lavender wallpaper with tiny stars on the upper 40 percent, a thin wooden baseboard, warm light wooden floor on the lower 60 percent, soft window light, no furniture, no characters, no text |
| `art/f_desk.png` | 書桌 | 512×512 | A small cute wooden writing desk with a drawer, an open magic book and an inkpot on top, front view |
| `art/f_shelf.png` | 書架 | 512×512 | A cute tall wooden bookshelf with three shelves full of colorful books, a small sparkle, front view |
| `art/f_rug.png` | 地毯 | 512×512 | A round fluffy pastel pink rug with a cream dotted border and a little gold star in the middle, seen slightly from above, placed in the lower half of the image |
| `art/f_curtain.png` | 窗戶和窗簾 | 512×512 | A cute window with a light blue sky and a soft moon, pastel lavender curtains tied on both sides, a wooden curtain rod, front view |
| `art/f_lamp.png` | 檯燈 | 512×512 | A cute standing reading lamp with a yellow star-shaped shade, warm soft glow, front view |
| `art/f_cushion.png` | 生物軟墊 | 512×512 | A big soft round pastel blue pet cushion with small yellow tassels, front view |
| `art/f_stove.png` | 魔法暖爐 | 512×512 | A cute round little magic stove with a warm orange flame inside and tiny sparkles, front view |
| `art/f_inkwell.png` | 墨水井 | 512×512 | A cute blue magic inkwell bottle with a feather quill, glowing ink and tiny sparkles, front view |
| `art/f_nest.png` | 蛋籃 | 512×512 | A soft woven straw nest basket with a cream cloth inside, empty, front view, placed in the lower half of the image |
| `art/t_abacus.png` | 戰利品：金算盤 | 256×256 | A shiny golden abacus trophy on a small stand, simple icon |
| `art/t_crown.png` | 戰利品：墨水王冠 | 256×256 | A shiny golden crown with a blue ink-drop gem, on a small purple cushion, simple icon |

## 放進遊戲

1. 把圖存成上表的檔名（全部小寫；背景 `.jpg`，其他 `.png`）。
2. 放到專案的 `art/` 資料夾，推上 GitHub。
3. 打開遊戲網頁重新整理。如果沒換上，可能是瀏覽器還在用舊的快取，關掉再開一次就好。
