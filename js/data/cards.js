// 卡牌資料：數字之書的幻想生物。每張卡同時是守塔關站在魔法陣上的一座塔，也是 Boss 卡牌戰的一張牌。
// 卡牌代號（strawberry 等）沿用樣品第一版，已存的進度才不會壞掉；名字和圖（art）換成魔法書屋。
// element：每一科一種屬性（math 數學、chinese 國語、english 英語、life 生活、social 社會、science 自然）。目前開放數學、國語、英語和生活。
// 一、二年級的生活課是一本生活之書；三年級以後才分成社會和自然。
(function (DK) {
  DK.ELEMENTS = {
    math: { name: '數學', book: '數字之書', color: '#8b6cff', active: true },
    chinese: { name: '國語', book: '文字之書', color: '#ffb703', active: true },
    english: { name: '英語', book: '星語之書', color: '#4ab2f0', active: true },
    life: { name: '生活', book: '生活之書', color: '#7ac74f', active: true },
    social: { name: '社會', book: '世界之書', color: '#f4a261', active: false },
    science: { name: '自然', book: '森林之書', color: '#06d6a0', active: false },
  };
  // td：守塔數值；range 射程、rate 每發間隔秒、dmg 傷害、splash 爆炸半徑、slow 減速、charge 答對後持續秒數
  //     vs 對某種墨水怪的傷害倍數、seeGhost 看得見隱形墨怪、guardBreak 一下打掉幾格書皮盾（第二階段新增）
  // battle：Boss 戰效果（attack 攻擊、shield 護盾、heal 補血）
  DK.CARDS = {
    strawberry: { name: '算數小龍', names: ['算數小龍', '算數飛龍', '算數龍王'], art: 'c_dragon', element: 'math', rarity: 1, starter: true, desc: '吐出數字火球，穩穩打中一隻墨水怪。', td: { range: 160, rate: 0.55, dmg: 5, charge: 7 }, battle: { kind: 'attack', power: 9, text: '攻擊 9' } },
    macaron: { name: '數字蜂鳥', names: ['數字蜂鳥', '彩虹蜂鳥', '光速蜂鳥'], art: 'c_hummingbird', element: 'math', rarity: 1, starter: true, desc: '飛得超快，連續啄好多下。追紙飛機怪特別厲害。', td: { range: 140, rate: 0.22, dmg: 2, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 4, hits: 3, text: '連打 4×3' } },
    pudding: { name: '雪花小企鵝', names: ['雪花小企鵝', '冰晶企鵝', '極光企鵝皇帝'], art: 'c_penguin', element: 'math', rarity: 1, starter: true, desc: '吹出雪花，讓墨水怪走慢一點。', td: { range: 150, rate: 0.7, dmg: 2, slow: 0.5, charge: 7 }, battle: { kind: 'shield', power: 12, text: '護盾 12' } },
    donut: { name: '泡泡水母', names: ['泡泡水母', '珍珠水母', '星海水母'], art: 'c_jellyfish', element: 'math', rarity: 1, starter: true, desc: '泡泡落地會炸開，打到一群。墨水泡泡怪最怕它。', td: { range: 150, rate: 1.0, dmg: 5, splash: 60, charge: 7, vs: { bubble: 1.5, bubblet: 1.5 } }, battle: { kind: 'attack', power: 7, pierce: true, text: '攻擊 7，穿透護盾' } },
    honey: { name: '治癒小精靈', names: ['治癒小精靈', '花冠精靈', '大地守護精靈'], art: 'c_fairy', element: 'math', rarity: 1, starter: true, desc: '答對時補回 1 張書頁，也會撒花粉。', td: { range: 130, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    lollipop: { name: '望遠貓頭鷹', names: ['望遠貓頭鷹', '星象貓頭鷹', '智慧貓頭鷹長老'], art: 'c_owl', element: 'math', rarity: 2, desc: '看得很遠，一發很痛。看得見隱形墨怪，打紙飛機怪也很痛。', td: { range: 240, rate: 1.2, dmg: 14, charge: 7, seeGhost: true, vs: { plane: 1.5 } }, battle: { kind: 'attack', power: 13, text: '攻擊 13' } },
    icecream: { name: '旋風小飛馬', names: ['旋風小飛馬', '雲翼飛馬', '天空神馬'], art: 'c_pegasus', element: 'math', rarity: 3, desc: '拍翅膀颳起旋風，打中旁邊所有的墨水怪。旋風會把紙飛機怪吹歪。', td: { range: 130, rate: 0.9, dmg: 3, all: true, slow: 0.6, charge: 7, vs: { plane: 1.5 } }, battle: { kind: 'attack', power: 7, shield: 6, text: '攻擊 7＋護盾 6' } },
    whipcream: { name: '書殼烏龜', names: ['書殼烏龜', '書塔烏龜', '圖書館巨龜'], art: 'c_turtle', element: 'math', rarity: 2, desc: '背著厚厚的書殼，擋住墨水怪。一下打掉 2 格書皮盾。', td: { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } },
    choco: { name: '九九小神龍', names: ['九九小神龍', '九九神龍', '九九天龍'], art: 'c_kingdragon', element: 'math', rarity: 4, bossOnly: true, bossFrom: '算盤蟲王', desc: '打倒算盤蟲王才拿得到的傳說神龍。', td: { range: 190, rate: 1.4, dmg: 18, splash: 80, charge: 7 }, battle: { kind: 'attack', power: 18, text: '攻擊 18' } },
    // ---- 文字之書（國語屬性）：國語答對越多越強 ----
    zh_crane: { name: '千紙鶴', names: ['千紙鶴', '彩羽紙鶴', '鳳翼紙鶴'], art: 'c_crane', element: 'chinese', rarity: 2, desc: '書頁折成的紙鶴，飛得快、連續啄好幾下。追紙飛機怪特別厲害。', td: { range: 170, rate: 0.3, dmg: 3, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 6, hits: 2, text: '連打 6×2' } },
    zh_koi: { name: '錦鯉', names: ['錦鯉', '金鱗錦鯉', '龍門錦鯉'], art: 'c_koi', element: 'chinese', rarity: 1, desc: '甩尾巴灑出清水，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    zh_panda: { name: '竹簡熊貓', names: ['竹簡熊貓', '書卷熊貓', '守書熊貓大俠'], art: 'c_panda', element: 'chinese', rarity: 2, desc: '舉起竹簡擋住墨水怪，一下打掉 2 格書皮盾。', td: { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } },
    zh_qilin: { name: '文字麒麟', names: ['文字麒麟', '聖光麒麟', '天書麒麟'], art: 'c_qilin', element: 'chinese', rarity: 4, bossOnly: true, bossFrom: '錯字墨水王', desc: '打倒錯字墨水王才拿得到的傳說麒麟。', td: { range: 190, rate: 1.4, dmg: 18, splash: 80, charge: 7 }, battle: { kind: 'attack', power: 18, text: '攻擊 18' } },
    // 英語・星語之書（數值和國語的四隻一樣）
    en_bee: { name: '星星小蜜蜂', names: ['星星小蜜蜂', '彩虹星蜂', '流星蜂王'], art: 'c_bee', element: 'english', rarity: 2, desc: '翅膀會灑星星粉的小蜜蜂，飛得快、連續叮好幾下。追紙飛機怪特別厲害。', td: { range: 170, rate: 0.3, dmg: 3, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 6, hits: 2, text: '連打 6×2' } },
    en_dolphin: { name: '唱歌小海豚', names: ['唱歌小海豚', '音符海豚', '星海歌王海豚'], art: 'c_dolphin', element: 'english', rarity: 1, desc: '唱英文歌噴出音符泡泡，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    en_blockbear: { name: '積木小熊', names: ['積木小熊', '城堡積木熊', '星光守衛熊'], art: 'c_blockbear', element: 'english', rarity: 2, desc: '用字母積木蓋城牆擋住墨水怪，一下打掉 2 格書皮盾。', td: { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } },
    en_unicorn: { name: '星空小獨角獸', names: ['星空小獨角獸', '星河獨角獸', '天星獨角獸'], art: 'c_unicorn', element: 'english', rarity: 4, bossOnly: true, bossFrom: '亂碼墨水王', desc: '打倒亂碼墨水王才拿得到的傳說獨角獸。', td: { range: 190, rate: 1.4, dmg: 18, splash: 80, charge: 7 }, battle: { kind: 'attack', power: 18, text: '攻擊 18' } },
    // 生活之書（2026-12-16）：數值照英語的四張卡（小瓢蟲＝小蜜蜂、小蝸牛＝小海豚、小刺蝟＝積木小熊、四季小鹿＝星空小獨角獸）
    lf_ladybug: { name: '彩虹小瓢蟲', names: ['彩虹小瓢蟲', '七彩瓢蟲', '虹光瓢蟲王'], art: 'c_ladybug', element: 'life', rarity: 2, desc: '背上有七彩圓點的小瓢蟲，飛得快、連續撞好幾下。追紙飛機怪特別厲害。', td: { range: 170, rate: 0.3, dmg: 3, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 6, hits: 2, text: '連打 6×2' } },
    lf_snail: { name: '雨滴小蝸牛', names: ['雨滴小蝸牛', '露珠蝸牛', '彩虹雨蝸牛'], art: 'c_snail', element: 'life', rarity: 1, desc: '殼上掛著雨滴，灑出清涼的露水，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    lf_hedgehog: { name: '栗子小刺蝟', names: ['栗子小刺蝟', '松果刺蝟', '森林守衛刺蝟'], art: 'c_hedgehog', element: 'life', rarity: 2, desc: '縮成一顆刺刺的栗子球擋住墨水怪，一下打掉 2 格書皮盾。', td: { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } },
    lf_deer: { name: '四季小鹿', names: ['四季小鹿', '花冠小鹿', '四季神鹿'], art: 'c_deer', element: 'life', rarity: 4, bossOnly: true, bossFrom: '邋遢墨水王', desc: '打倒邋遢墨水王才拿得到的傳說小鹿，角上會隨四季開花、長葉。', td: { range: 190, rate: 1.4, dmg: 18, splash: 80, charge: 7 }, battle: { kind: 'attack', power: 18, text: '攻擊 18' } },
    // ---- 2026-12-17 合成那一批（mbh-v30）：二上新開的 15 張學科卡 + 12 張合成卡 ----
    // 名字、家族、角色、稀有、能力照「魔法書屋 卡牌大清單」；數值照清單的強度階梯（同角色、同稀有度一樣，只換能力的樣子）。
    // family：天空 sky、水邊 water、大地 land、奇幻 myth（培育屋配對用）；grade：從哪個年級開放（g2a＝二上）
    // 新能力（守塔關）：stun 定身秒數、knock 擊退距離、chain 閃電多跳幾隻、aura 光環（旁邊的塔攻擊變快的倍數）、auraR 光環半徑
    // 圖：art 是毛毛畫圖包的檔名（art/c_squirrel.png 這類）；還沒畫好之前用 art.js 的暫代圖
    m_squirrel: { name: '時鐘小松鼠', names: ['時鐘小松鼠', '時鐘松鼠', '時光守護松鼠'], art: 'c_squirrel', element: 'math', family: 'land', grade: 'g2a', rarity: 1, desc: '抱著小時鐘的松鼠，打中的墨水怪會被定住 1 秒。', td: { range: 160, rate: 0.6, dmg: 4, stun: 1, charge: 7 }, battle: { kind: 'attack', power: 9, text: '攻擊 9' } },
    m_rhino: { name: '積木小犀牛', names: ['積木小犀牛', '城堡犀牛', '巨石犀牛'], art: 'c_rhino', element: 'math', family: 'land', grade: 'g2a', rarity: 1, desc: '用積木角把墨水怪撞回去一小段。', td: { range: 130, rate: 0.8, dmg: 3, knock: 28, charge: 7 }, battle: { kind: 'shield', power: 12, text: '護盾 12' } },
    m_piggy: { name: '存錢小豬', names: ['存錢小豬', '金幣小豬', '寶庫豬王'], art: 'c_piggy', element: 'math', family: 'land', grade: 'g2a', rarity: 1, desc: '叮噹搖出金幣，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    zh_monkey: { name: '毛筆小猴', names: ['毛筆小猴', '書法猴', '筆仙猴王'], art: 'c_monkey', element: 'chinese', family: 'land', grade: 'g2a', rarity: 1, desc: '揮毛筆甩出墨點，穩穩打中一隻墨水怪。', td: { range: 160, rate: 0.55, dmg: 5, charge: 7 }, battle: { kind: 'attack', power: 9, text: '攻擊 9' } },
    zh_magpie: { name: '窗花小喜鵲', names: ['窗花小喜鵲', '剪紙喜鵲', '報喜鵲王'], art: 'c_magpie', element: 'chinese', family: 'sky', grade: 'g2a', rarity: 1, desc: '剪紙翅膀拍得好快，連續啄好多下。', td: { range: 140, rate: 0.22, dmg: 2, charge: 7 }, battle: { kind: 'attack', power: 4, hits: 3, text: '連打 4×3' } },
    zh_goldfish: { name: '書香小金魚', names: ['書香小金魚', '金墨金魚', '翰墨金魚王'], art: 'c_goldfish', element: 'chinese', family: 'water', grade: 'g2a', rarity: 1, desc: '吐出帶書香的泡泡，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    zh_stonelion: { name: '印章小石獅', names: ['印章小石獅', '朱印石獅', '守門金獅'], art: 'c_stonelion', element: 'chinese', family: 'land', grade: 'g2a', rarity: 2, desc: '蓋下大印章，把墨水怪推回去一段。', td: { range: 125, rate: 0.7, dmg: 3, knock: 34, charge: 9 }, battle: { kind: 'shield', power: 16, text: '護盾 16' } },
    en_butterfly: { name: '字母小蝴蝶', names: ['字母小蝴蝶', '彩字蝴蝶', '星翼蝴蝶女王'], art: 'c_butterfly', element: 'english', family: 'sky', grade: 'g2a', rarity: 1, desc: '翅膀上有字母的小蝴蝶，連續撲好多下。', td: { range: 140, rate: 0.22, dmg: 2, charge: 7 }, battle: { kind: 'attack', power: 4, hits: 3, text: '連打 4×3' } },
    en_alpaca: { name: '熱氣球小羊駝', names: ['熱氣球小羊駝', '彩虹氣球羊駝', '星空飛艇羊駝'], art: 'c_alpaca', element: 'english', family: 'sky', grade: 'g2a', rarity: 1, desc: '坐熱氣球從空中瞄準，穩穩打中一隻。打紙飛機怪特別痛。', td: { range: 160, rate: 0.55, dmg: 5, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 9, text: '攻擊 9' } },
    en_otter: { name: '貝殼小海獺', names: ['貝殼小海獺', '珍珠海獺', '潮汐海獺王'], art: 'c_otter', element: 'english', family: 'water', grade: 'g2a', rarity: 1, desc: '敲貝殼濺起浪花，讓墨水怪走慢一點。', td: { range: 150, rate: 0.7, dmg: 2, slow: 0.5, charge: 7 }, battle: { kind: 'shield', power: 12, text: '護盾 12' } },
    en_parrot: { name: '學舌小鸚鵡', names: ['學舌小鸚鵡', '彩虹鸚鵡', '金剛鸚鵡王'], art: 'c_parrot', element: 'english', family: 'sky', grade: 'g2a', rarity: 2, desc: '大聲唸英文放出閃電，打中一隻再跳到旁邊一隻。', td: { range: 180, rate: 0.8, dmg: 8, chain: 1, charge: 7 }, battle: { kind: 'attack', power: 6, hits: 2, text: '連打 6×2' } },
    lf_hippo: { name: '牙刷小河馬', names: ['牙刷小河馬', '泡泡河馬', '閃亮牙河馬王'], art: 'c_hippo', element: 'life', family: 'water', grade: 'g2a', rarity: 1, desc: '刷牙刷出泡泡，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 }, battle: { kind: 'heal', power: 12, text: '補血 12' } },
    lf_zebra: { name: '斑馬線小斑馬', names: ['斑馬線小斑馬', '號誌斑馬', '守護斑馬隊長'], art: 'c_zebra', element: 'life', family: 'land', grade: 'g2a', rarity: 1, desc: '舉起紅燈，打中的墨水怪要停下來等一下。', td: { range: 140, rate: 0.9, dmg: 2, stun: 0.8, charge: 7 }, battle: { kind: 'shield', power: 12, text: '護盾 12' } },
    lf_lamb: { name: '雲朵小綿羊', names: ['雲朵小綿羊', '雷雨綿羊', '彩虹天氣羊'], art: 'c_lamb', element: 'life', family: 'sky', grade: 'g2a', rarity: 1, desc: '飄下毛毛雨，讓墨水怪走慢一點。', td: { range: 150, rate: 0.7, dmg: 2, slow: 0.5, charge: 7 }, battle: { kind: 'shield', power: 12, text: '護盾 12' } },
    lf_mole: { name: '種子小鼴鼠', names: ['種子小鼴鼠', '花園鼴鼠', '豐收鼴鼠'], art: 'c_mole', element: 'life', family: 'land', grade: 'g2a', rarity: 1, desc: '從土裡丟出好多顆種子，連續打好幾下。', td: { range: 140, rate: 0.22, dmg: 2, charge: 7 }, battle: { kind: 'attack', power: 4, hits: 3, text: '連打 4×3' } },
    // 合成卡（synth：只有合成拿得到，神秘書頁抽不到；element 用第一張材料的書）
    sy_paperdragon: { name: '摺紙小龍', names: ['摺紙小龍', '彩紙飛龍', '萬紙龍王'], art: 'c_paperdragon', element: 'math', family: 'sky', grade: 'g2a', rarity: 3, synth: true, desc: '彩紙摺成的小龍，吐出會爆開的紙火球。打紙飛機怪特別痛。', td: { range: 160, rate: 1.0, dmg: 6, splash: 70, charge: 7, vs: { plane: 1.6 } }, battle: { kind: 'attack', power: 13, text: '攻擊 13' } },
    sy_narwhal: { name: '冰晶小獨角鯨', names: ['冰晶小獨角鯨', '極光獨角鯨', '星冰獨角鯨王'], art: 'c_narwhal', element: 'math', family: 'water', grade: 'g2a', rarity: 3, synth: true, desc: '冰晶角吹出冷風讓墨水怪變慢，答對時也補回 1 張書頁。', td: { range: 150, rate: 0.7, dmg: 3, slow: 0.45, heal: 1, charge: 7 }, battle: { kind: 'shield', power: 18, text: '護盾 18' } },
    sy_seadragon: { name: '珍珠小海龍', names: ['珍珠小海龍', '葉片海龍', '珊瑚海龍王'], art: 'c_seadragon', element: 'math', family: 'water', grade: 'g2a', rarity: 2, synth: true, desc: '吐出珍珠泡泡，落地炸開打到一群。', td: { range: 150, rate: 1.0, dmg: 6, splash: 65, charge: 7 }, battle: { kind: 'attack', power: 12, text: '攻擊 12' } },
    sy_honeybear: { name: '蜂蜜小熊', names: ['蜂蜜小熊', '蜜糖熊', '花蜜熊王'], art: 'c_honeybear', element: 'math', family: 'land', grade: 'g2a', rarity: 2, synth: true, desc: '分享甜甜的蜂蜜，答對時補回 1 張書頁，也讓墨水怪黏住變慢。', td: { range: 140, rate: 0.85, dmg: 3, slow: 0.7, heal: 1, charge: 7 }, battle: { kind: 'heal', power: 15, text: '補血 15' } },
    sy_castleturtle: { name: '堡壘小龜', names: ['堡壘小龜', '城堡龜', '星堡巨龜'], art: 'c_castleturtle', element: 'math', family: 'water', grade: 'g2a', rarity: 3, synth: true, desc: '背著小城堡，一下打掉 3 格書皮盾。卡牌戰的護盾特別大。', td: { range: 125, rate: 0.6, dmg: 3, slow: 0.4, guardBreak: 3, charge: 9 }, battle: { kind: 'shield', power: 22, text: '護盾 22' } },
    sy_hawk: { name: '星探小鷹', names: ['星探小鷹', '星光鷹', '銀河神鷹'], art: 'c_hawk', element: 'math', family: 'sky', grade: 'g2a', rarity: 3, synth: true, desc: '看得很遠，也看得見隱形墨怪；打中後閃電再跳到旁邊一隻。', td: { range: 240, rate: 1.2, dmg: 14, seeGhost: true, chain: 1, charge: 7 }, battle: { kind: 'attack', power: 14, text: '攻擊 14' } },
    sy_cloudpony: { name: '雲朵小天馬', names: ['雲朵小天馬', '彩雲天馬', '天虹神馬'], art: 'c_cloudpony', element: 'math', family: 'sky', grade: 'g2a', rarity: 3, synth: true, desc: '踩著雲朵颳起旋風，打中旁邊所有的墨水怪，也讓牠們變慢。', td: { range: 130, rate: 0.9, dmg: 3, all: true, slow: 0.6, charge: 7, vs: { plane: 1.5 } }, battle: { kind: 'attack', power: 7, shield: 6, text: '攻擊 7＋護盾 6' } },
    sy_thunderbee: { name: '雷光小蜂', names: ['雷光小蜂', '閃電蜂', '雷霆蜂王'], art: 'c_thunderbee', element: 'math', family: 'sky', grade: 'g2a', rarity: 2, synth: true, desc: '尾巴放出閃電，打中一隻再跳到旁邊一隻。', td: { range: 170, rate: 0.8, dmg: 8, chain: 1, charge: 7 }, battle: { kind: 'attack', power: 6, hits: 2, text: '連打 6×2' } },
    sy_duckling: { name: '荷塘小鴨', names: ['荷塘小鴨', '荷花鴨', '蓮池鴨仙'], art: 'c_duckling', element: 'chinese', family: 'water', grade: 'g2a', rarity: 2, synth: true, desc: '在荷葉上撥水，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.85, dmg: 3, slow: 0.6, heal: 1, charge: 7 }, battle: { kind: 'heal', power: 15, text: '補血 15' } },
    sy_redpanda: { name: '功夫小熊貓', names: ['功夫小熊貓', '太極熊貓', '武林熊貓宗師'], art: 'c_redpanda', element: 'chinese', family: 'land', grade: 'g2a', rarity: 3, synth: true, desc: '一招功夫掌把墨水怪推回去，一下打掉 2 格書皮盾。', td: { range: 130, rate: 0.7, dmg: 3, knock: 36, guardBreak: 2, charge: 9 }, battle: { kind: 'shield', power: 18, text: '護盾 18' } },
    sy_starwhale: { name: '星海小鯨', names: ['星海小鯨', '銀河鯨', '星海鯨王'], art: 'c_starwhale', element: 'english', family: 'water', grade: 'g2a', rarity: 3, synth: true, desc: '噴出星星水柱，答對時補回 2 張書頁。', td: { range: 140, rate: 0.9, dmg: 3, slow: 0.7, heal: 2, charge: 6 }, battle: { kind: 'heal', power: 18, text: '補血 18' } },
    sy_flowerfairy: { name: '花園小仙子', names: ['花園小仙子', '彩翼仙子', '百花仙后'], art: 'c_flowerfairy', element: 'english', family: 'myth', grade: 'g2a', rarity: 3, synth: true, desc: '撒下花瓣光環，牠充能的時候，旁邊的塔都打得更快。', td: { range: 140, rate: 0.9, dmg: 2, aura: 1.25, auraR: 270, charge: 8 }, battle: { kind: 'support', boost: 0.5, text: '下一張卡 +50%' } },
  };
  DK.RARITY = { 1: '普通', 2: '稀有', 3: '閃耀', 4: '傳說', 5: '王者' }; // 5 王者：只有 js/ultimate.js 的隱藏卡（mbh-v50）
  DK.STARTER_CARDS = Object.keys(DK.CARDS).filter((k) => DK.CARDS[k].starter);
  DK.PACK_POOL = Object.keys(DK.CARDS).filter((k) => !DK.CARDS[k].bossOnly && !DK.CARDS[k].synth); // 合成卡只有合成拿得到
  DK.FRAGMENTS_PER_PACK = 5;
  DK.MAX_LEVEL = 5;
  DK.levelPts = (level) => level; // Lv.n 升到下一級要幾點升級點（mbh-v42 平衡）

  // ---- 第三階段：蛋和三段進化 ----
  // 每張卡的存檔：{ level, count, stage, evo, egg? }
  //   egg：還是蛋時才有，記已經累積的答對題數；答對 EGG_HATCH 題就孵化（拿掉 egg）
  //   stage：型態 1～3；evo：達到下一型態的等級後，再答對的題數（進化後歸零）
  DK.EGG_HATCH = 10;
  DK.EVO = { 2: { level: 3, need: 10 }, 3: { level: 5, need: 20 } };
  DK.STAGE_BOOST = { 1: 0, 2: 0.1, 3: 0.2, 4: 0.3 }; // 進化後的能力加成（第 4 型態只有卡上寫 maxStage: 4 的卡才有，mbh-v50）
  DK.STAGE_NAME = { 1: '第一型態', 2: '第二型態', 3: '第三型態', 4: '究極型態' };
  DK.ROLE = { attack: '攻擊', shield: '防守', heal: '治療', support: '輔助', all: '全能' }; // 卡上的小標籤，只是顯示
  DK.maxStage = (k) => (DK.CARDS[k] && DK.CARDS[k].maxStage) || 3; // 一般卡 3 個型態；隱藏卡 4 個（mbh-v50）
  DK.cardStage = (child, k) => Math.min(DK.maxStage(k), Math.max(1, ((child.cards[k] || {}).stage) || 1));
  DK.cardName = (child, k) => { const c = DK.CARDS[k]; return (c.names && c.names[DK.cardStage(child, k) - 1]) || c.name; };
  // 第二、三型態的圖是 art/<圖>_2.png、_3.png；還沒放圖時先用第一型態的圖
  DK.cardArt = (child, k) => {
    const base = DK.CARDS[k].art, st = DK.cardStage(child, k);
    const key = st > 1 ? `${base}_${st}` : base;
    return st > 1 && DK.Art && DK.Art.has(key) ? key : base;
  };
  DK.isEgg = (child, k) => { const o = child.cards[k]; return !!o && typeof o.egg === 'number'; };
  DK.eggArt = (k) => 'egg_' + DK.CARDS[k].rarity;
  // 下一次進化的狀態：{ next, level, need, have, ready, waitLevel }；已經是第三型態回傳 null
  DK.evoState = (child, k) => {
    const o = child.cards[k]; if (!o || DK.isEgg(child, k)) return null;
    const next = DK.cardStage(child, k) + 1; if (next > DK.maxStage(k)) return null;
    const e = (DK.CARDS[k].evo && DK.CARDS[k].evo[next]) || DK.EVO[next], have = Math.min(e.need, o.evo || 0);
    // boss：這一步還要「帶著牠在勇者難度打倒一隻墨水王」（o.heroBoss，js/ultimate.js 記）
    const waitBoss = !!e.boss && !o.heroBoss;
    return { next, level: e.level, need: e.need, have, waitLevel: o.level < e.level, boss: !!e.boss, waitBoss, ready: o.level >= e.level && have >= e.need && !waitBoss };
  };
  DK.Growth = {
    // 拿到一張卡：沒有的話先變成蛋；已經有（不管是不是蛋）就升 1 級
    addCard(child, k) {
      const cur = child.cards[k];
      if (cur) { cur.count = (cur.count || 1) + 1; cur.level = Math.min(DK.MAX_LEVEL, cur.level + 1); return 'up'; }
      child.cards[k] = { level: 1, count: 1, stage: 1, evo: 0, egg: 0 }; return 'egg';
    },
    // mbh-v42 平衡：神秘書頁和第一次過關送的卡，重複時先存「升級點」，存滿才升 1 級
    //   Lv.n 升到 Lv.n+1 要 n 點（滿級 Lv.5 總共要 10 張重複的卡）；舊存檔已經升的等級都保留
    //   回傳 'egg'（新的蛋）、'up'（升級了）、'pt'（存了升級點）、'max'（已經滿級）
    addPoint(child, k) {
      const cur = child.cards[k];
      if (!cur) return this.addCard(child, k);
      cur.count = (cur.count || 1) + 1;
      if (cur.level >= DK.MAX_LEVEL) return 'max';
      cur.pts = (cur.pts || 0) + 1;
      if (cur.pts >= DK.levelPts(cur.level)) { cur.level++; cur.pts = 0; return 'up'; }
      return 'pt';
    },
    // 答對一題：所有蛋 +1（滿 10 題孵化），所有等級夠的卡往下一型態 +1。回傳這一題孵化／可以進化的卡
    onCorrect(child) {
      const out = { hatched: [], ready: [] };
      Object.keys(child.cards).forEach((k) => {
        if (!DK.CARDS[k]) return;
        const o = child.cards[k];
        if (DK.isEgg(child, k)) {
          o.egg++;
          if (o.egg >= DK.EGG_HATCH) { delete o.egg; o.evo = 0; out.hatched.push(k); }
          return;
        }
        const s = DK.evoState(child, k);
        if (!s || s.waitLevel || s.ready || (o.evo || 0) >= s.need) return; // 題數夠了、只差打倒墨水王的，不再往上加
        o.evo = (o.evo || 0) + 1;
        if (o.evo >= s.need && !s.waitBoss) out.ready.push(k);
      });
      return out;
    },
    evolve(child, k) {
      const s = DK.evoState(child, k); if (!s || !s.ready) return false;
      const o = child.cards[k]; o.stage = s.next; o.evo = 0; return true;
    },
    // 舊存檔：沒有型態的卡一律算已孵化、第一型態，進化題數從現在開始算
    migrate(child) {
      Object.keys(child.cards || {}).forEach((k) => {
        const o = child.cards[k]; if (!o || typeof o !== 'object') return;
        if (o.stage === undefined) o.stage = 1;
        if (o.evo === undefined) o.evo = 0;
        if (o.egg !== undefined && typeof o.egg !== 'number') delete o.egg;
      });
    },
    // 一場關卡裡孵化／可以進化的卡（結算畫面用）
    session: { hatched: [], ready: [] },
    resetSession() { this.session = { hatched: [], ready: [] }; },
  };
  // ---- 合成（2026-12-17，mbh-v30；你選的 1A 2A 3A 4A 5B）----
  // 規則：兩張卡都要已經孵化、Lv.2 以上、沒上鎖，傳說卡不能當材料。
  //   剛好是配方：成功得到新卡的蛋（已經有那張卡就升 1 級）；成功或失敗，兩張材料都降 1 級。
  //   不是配方：小孩先選要升級的那一張（那張不降級），另一張降 1 級；成功時選的那張升 1 級。
  //   失敗：得到 1 個魔法碎片（magicShards）。放魔法碎片可以讓下一次比較容易成功，放下去就用掉。
  //   卡永遠不會不見，型態也不會退回去。
  // 機率只在背後運作，畫面上不顯示任何數字（12/17 你說的）；數字寫在 DESIGN.md 給家長看。
  DK.RECIPES = [
    { id: 'r1', a: 'strawberry', b: 'zh_crane', out: 'sy_paperdragon', hint: '數學的龍＋國語的鳥' },
    { id: 'r2', a: 'pudding', b: 'en_otter', out: 'sy_narwhal', hint: '數學的企鵝＋英語的海獺' },
    { id: 'r3', a: 'donut', b: 'zh_koi', out: 'sy_seadragon', hint: '數學的水母＋國語的魚' },
    { id: 'r4', a: 'honey', b: 'en_bee', out: 'sy_honeybear', hint: '數學的精靈＋英語的小蟲' },
    { id: 'r5', a: 'whipcream', b: 'en_blockbear', out: 'sy_castleturtle', hint: '數學的烏龜＋英語的熊' },
    { id: 'r6', a: 'lollipop', b: 'en_parrot', out: 'sy_hawk', hint: '數學的貓頭鷹＋英語的鳥' },
    { id: 'r7', a: 'icecream', b: 'lf_lamb', out: 'sy_cloudpony', hint: '數學的飛馬＋生活的羊' },
    { id: 'r8', a: 'macaron', b: 'lf_ladybug', out: 'sy_thunderbee', hint: '數學的鳥＋生活的小蟲' },
    { id: 'r9', a: 'zh_goldfish', b: 'lf_snail', out: 'sy_duckling', hint: '國語的魚＋生活的蝸牛' },
    { id: 'r10', a: 'zh_panda', b: 'lf_hedgehog', out: 'sy_redpanda', hint: '國語的熊貓＋生活的刺蝟' },
    { id: 'r11', a: 'en_dolphin', b: 'lf_hippo', out: 'sy_starwhale', hint: '英語的海豚＋生活的河馬' },
    { id: 'r12', a: 'en_butterfly', b: 'lf_mole', out: 'sy_flowerfairy', hint: '英語的蝴蝶＋生活的鼴鼠' },
  ];
  // 大合成（兩張都要第三型態，合成出傳說卡）：這一步先不開（4A），配方書只顯示影子
  DK.BIG_RECIPES = [{ name: '小鳳凰' }, { name: '小鯤' }, { name: '小獅鷲' }];
  DK.SYNTH_RATE = { recipe: 0.6, other: 0.7, perShard: 0.1, max: 0.9 };
  DK.Synth = {
    // 這張卡能不能當材料：可以回傳 ''，不行回傳原因
    whyNot(child, k) {
      const o = child.cards[k], c = DK.CARDS[k];
      if (!o || !c) return '還沒有這張卡';
      if (DK.isEgg(child, k)) return '還是蛋';
      if (c.rarity >= 5) return '王者卡不能合成';
      if (c.bossOnly || c.rarity >= 4) return '傳說卡不能合成';
      if (o.locked) return '上鎖了';
      if ((o.level || 1) < 2) return '要 Lv.2 以上';
      return '';
    },
    recipe(a, b) { return DK.RECIPES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a)) || null; },
    shards: (child) => child.magicShards || 0,
    // 放幾個魔法碎片就到上限了（再放也不會更容易）
    maxShards(child, a, b) {
      const base = this.recipe(a, b) ? DK.SYNTH_RATE.recipe : DK.SYNTH_RATE.other;
      return Math.min(this.shards(child), Math.max(0, Math.round((DK.SYNTH_RATE.max - base) / DK.SYNTH_RATE.perShard)));
    },
    chance(a, b, shards) { // 只給程式用，不顯示在畫面上
      const base = this.recipe(a, b) ? DK.SYNTH_RATE.recipe : DK.SYNTH_RATE.other;
      return Math.min(DK.SYNTH_RATE.max, base + DK.SYNTH_RATE.perShard * Math.max(0, shards || 0));
    },
    // 合成前檢查：{ ok, why, recipe, drop: [會降級的卡], up: 不是配方時會升級的卡, found: 這個配方發現過了嗎 }
    preview(child, a, b, up) {
      const out = { ok: false, why: '', recipe: null, drop: [], up: null, found: false };
      if (!a || !b) { out.why = '先選兩張卡'; return out; }
      if (a === b) { out.why = '要選兩張不一樣的卡'; return out; }
      const w = this.whyNot(child, a) || this.whyNot(child, b);
      if (w) { out.why = w; return out; }
      const r = this.recipe(a, b);
      if (r) {
        out.recipe = r; out.found = (child.recipesFound || []).includes(r.id); out.drop = [a, b];
        const got = child.cards[r.out];
        if (got && got.level >= DK.MAX_LEVEL) { out.why = `${DK.cardName(child, r.out)}已經 Lv.${DK.MAX_LEVEL} 了，換別的卡合成吧`; return out; }
      } else {
        if (up !== a && up !== b) { out.why = '選一張成功時要升級的卡'; return out; }
        if (child.cards[up].level >= DK.MAX_LEVEL) { out.why = `${DK.cardName(child, up)}已經 Lv.${DK.MAX_LEVEL} 了，選另一張升級`; return out; }
        out.up = up; out.drop = [up === a ? b : a];
      }
      out.ok = true; return out;
    },
    // 合成一次。rnd：0～1 的亂數（測試可以傳固定值）。回傳 { ok, success, recipe, newCard, how, up, drop, gotShard }
    run(child, a, b, up, shards, rnd) {
      const p = this.preview(child, a, b, up);
      if (!p.ok) return { ok: false, why: p.why };
      const use = Math.max(0, Math.min(shards || 0, this.maxShards(child, a, b)));
      const chance = this.chance(a, b, use);
      child.magicShards = this.shards(child) - use;
      const roll = typeof rnd === 'number' ? rnd : Math.random();
      const success = roll < chance;
      p.drop.forEach((k) => { const o = child.cards[k]; o.level = Math.max(1, o.level - 1); }); // 降 1 級，型態不變
      const res = { ok: true, success, recipe: p.recipe, newCard: null, how: null, up: p.up, drop: p.drop.slice(), gotShard: false };
      if (success) {
        if (p.recipe) {
          res.newCard = p.recipe.out; res.how = DK.Growth.addCard(child, p.recipe.out);
          if (!Array.isArray(child.recipesFound)) child.recipesFound = [];
          if (!child.recipesFound.includes(p.recipe.id)) child.recipesFound.push(p.recipe.id);
        } else { const o = child.cards[p.up]; o.level = Math.min(DK.MAX_LEVEL, o.level + 1); }
      } else { child.magicShards = this.shards(child) + 1; res.gotShard = true; }
      return res;
    },
    toggleLock(child, k) { const o = child.cards[k]; if (!o) return false; if (o.locked) delete o.locked; else o.locked = true; return !!o.locked; },
    // 圖鑑的「二上收集 X/48」：二上開放的學科卡（含墨水王的傳說卡）＋合成卡，不算大合成
    collect(child) {
      const ks = Object.keys(DK.CARDS).filter((k) => (DK.CARDS[k].grade || 'g2a') === 'g2a');
      return { have: ks.filter((k) => child.cards[k]).length, total: ks.length };
    },
  };
  // 卡牌強度：等級（重複抽到升級）＋屬性加成（那科答對越多越強）＋進化加成
  DK.cardPower = (child, cardId) => {
    const c = child.cards[cardId] || { level: 1 };
    const el = DK.CARDS[cardId].element;
    const by = child.stats.byElement || {};
    const correct = DK.CARDS[cardId].allSubjects ? Math.max(0, ...Object.values(by).map((n) => n || 0)) : by[el] || 0; // 全科的卡：用答對最多的那一科算（mbh-v50）
    const elBonus = Math.min(0.3, Math.floor(correct / 10) * 0.01);
    const stage = DK.cardStage(child, cardId), boost = DK.STAGE_BOOST[stage] || 0;
    return { mult: (1 + (c.level - 1) * 0.15 + elBonus) * (1 + boost), level: c.level, elBonus, stage, boost };
  };
})(window.DK);
