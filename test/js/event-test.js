// 限時活動（活動表版）。聖誕：2026-12-17 確認 1A 12/18–1/1 照裝置日期、2A 答對 50 題、3A 生活屬性
// 冬至、元旦：2026-12-18 確認（聖誕加碼，選 1A 2A 3B）
// 1. 活動卡都不在神秘書頁的卡池裡，也不能拿去合成或大合成，也不算進書房的「整本收集完」
// 2. 一個活動一列：日期、卡、要答對幾題；after 寫的是「要先完成哪個活動，才開始算」
// 3. 冬至、元旦是聖誕加碼：同一季的聖誕 50 題答完以後，活動期間再答對 30 題才送卡；
//    還在算聖誕的那一題（包括第 50 題）只算聖誕；1/1 前沒答完聖誕的人拿不到元旦的卡（3B）
// 4. 送卡：沒有就送蛋（再答對 10 題孵化），已經有就 +1 級；每個活動每年只送一次
// 5. 存在小孩存檔的 events：{ xmas2026: {have, done}, dongzhi2026: {...}, yuandan2026: {...} }；舊存檔沒有時自動補上
// 6. 答題數是包住 DK.Quiz.prototype.report 來算（和每日任務一樣，不改 learning.js）
// 2027 整年節慶：2026-12-18 確認（選 1A 2A 3A 4A 5A）
// 8. 春節到萬聖節 9 個節日、10 張卡；每個活動答對 50 題送蛋（1A）
// 9. 春節另外有紅包：每天答對 10 題拿 1 個紅包，活動 15 天裡拿滿 7 個送福羊寶寶的蛋（2A），跟年獸的 50 題同時算
// 10. 防刷題小規則（3A）：元宵國語至少答對 10 題；春假、父親節玩過的每本書都要答對 5 題；教師節錯題複習答對一題算 2 題
// 11. 農曆節日每年日期不一樣，寫在 dates 表裡（香港天文台的農曆對照表核過 2027、2028）；表裡沒有那一年就不開
//     2028 春節的生肖是猴，還沒有圖，所以 2028 只有年獸、沒有紅包；2028 中秋和教師節各排一週（教師節 9/23–9/29、中秋 9/30–10/6），一週的活動答對 30 題
// 12. 新節慶卡的圖晚點下載（4A）：活動開始前 7 天到活動結束，或已經有這張卡、這顆蛋，才下載；沒下載到時先用暫代圖
// 7. 測試版專用：角落可以選「假裝今天是哪一天」，正式版沒有這個
(function (DK) {
  if (!DK || !DK.CARDS || !DK.Growth || !DK.Quiz) return;

  // ---------- 活動表 ----------
  // from/to 是「月-日」，兩天都算；from 比 to 大表示跨年（例如 12-18 到 01-01）
  const EVENTS = [
    { id: 'xmas', card: 'ev_reindeer', from: '12-18', to: '01-01', need: 50, title: '聖誕活動', range: '12/18～1/1', gift: '聖誕禮物', cls: 'xmas-btn', icon: 'bell' },
    { id: 'dongzhi', card: 'ev_tangyuanbear', from: '12-21', to: '12-27', need: 30, after: 'xmas', title: '冬至湯圓', range: '12/21～12/27', gift: '冬至禮物', cls: 'dongzhi-btn', icon: 'bowl' },
    { id: 'yuandan', card: 'ev_sunrooster', from: '12-30', to: '01-03', need: 30, after: 'xmas', title: '元旦日出', range: '12/30～1/3', gift: '元旦禮物', cls: 'yuandan-btn', icon: 'sun' },
    // 2027 整年節慶（mbh-v34）。dates：那一年的開始、結束（農曆節日每年不同）；rule mother：5 月第二個星期日的前 6 天到後 7 天
    { id: 'chunjie', card: 'ev_nian', dates: { 2027: ['01-30', '02-13'], 2028: ['01-19', '02-02'] }, need: 50, title: '春節', gift: '春節禮物', cls: 'chunjie-btn', icon: 'firecracker', lazy: true },
    { id: 'fuyang', card: 'ev_luckysheep', dates: { 2027: ['01-30', '02-13'] }, daily: 10, need: 7, title: '春節紅包', gift: '紅包禮物', cls: 'hongbao-btn', icon: 'hongbao', lazy: true },
    { id: 'yuanxiao', card: 'ev_lanternsparrow', dates: { 2027: ['02-14', '02-27'], 2028: ['02-03', '02-16'] }, need: 50, req: { chinese: 10 }, title: '元宵花燈', gift: '元宵禮物', cls: 'yuanxiao-btn', icon: 'lantern', lazy: true, note: '其中國語之書要答對至少 10 題。' },
    { id: 'chunjia', card: 'ev_giftpuppy', from: '03-29', to: '04-11', need: 50, perBook: 5, title: '春假', gift: '春假禮物', cls: 'chunjia-btn', icon: 'gift', lazy: true, note: '玩過的每一本書都要答對至少 5 題。' },
    { id: 'muqin', card: 'ev_carnationswan', rule: 'mother', need: 50, thanks: true, title: '母親節', gift: '母親節禮物', cls: 'muqin-btn', icon: 'flower', lazy: true, note: '孵出來會有一張「謝謝媽媽」小卡。' },
    { id: 'duanwu', card: 'ev_zongzidragon', dates: { 2027: ['06-03', '06-16'], 2028: ['05-22', '06-04'] }, need: 50, title: '端午龍舟', gift: '端午禮物', cls: 'duanwu-btn', icon: 'boat', lazy: true },
    { id: 'fuqin', card: 'ev_seahorse', from: '08-02', to: '08-15', need: 50, perBook: 5, title: '父親節', gift: '父親節禮物', cls: 'fuqin-btn', icon: 'gift', lazy: true, note: '玩過的每一本書都要答對至少 5 題。' },
    { id: 'zhongqiu', card: 'ev_moonrabbit', dates: { 2027: ['09-09', '09-22'], 2028: ['09-30', '10-06'] }, need: 50, needBy: { 2028: 30 }, title: '中秋賞月', gift: '中秋禮物', cls: 'zhongqiu-btn', icon: 'moon', lazy: true },
    { id: 'jiaoshi', card: 'ev_teachercaterpillar', from: '09-23', to: '10-06', only: { 2028: ['09-23', '09-29'] }, need: 50, needBy: { 2028: 30 }, reviewX: 2, title: '教師節', gift: '教師節禮物', cls: 'jiaoshi-btn', icon: 'apple', lazy: true, note: '錯題菁英怪複習答對，一題算 2 題！' },
    { id: 'wansheng', card: 'ev_pumpkinsprite', from: '10-25', to: '11-07', need: 50, hats: true, title: '萬聖節', gift: '萬聖節禮物', cls: 'wansheng-btn', icon: 'candy', lazy: true, note: '活動期間墨水怪會戴南瓜帽喔！' },
  ];

  // ---------- 活動卡 ----------
  // cards.js 載完時已經算好 PACK_POOL，這裡才加進 DK.CARDS，所以不會進卡池
  const NEW_CARDS = {
    ev_reindeer: {
      name: '鈴鐺小馴鹿', names: ['鈴鐺小馴鹿', '雪橇馴鹿', '星光馴鹿王'], art: 'c_reindeer',
      element: 'life', family: 'land', grade: 'event', rarity: 3, event: 'xmas',
      desc: '聖誕節限定！脖子上的小鈴鐺叮叮響，踩著雪花連續踢兩下。',
      td: { range: 160, rate: 0.3, dmg: 4, charge: 7 },
      battle: { kind: 'attack', power: 7, hits: 2, text: '連打 7×2' },
    },
    ev_tangyuanbear: {
      name: '湯圓小白熊', names: ['湯圓小白熊', '紅白湯圓熊', '暖暖湯圓熊王'], art: 'c_tangyuanbear',
      element: 'math', family: 'land', grade: 'event', rarity: 3, event: 'dongzhi',
      desc: '冬至限定！抱著一碗紅白湯圓，答對時補回 1 張書頁，也讓墨水怪走慢一點。',
      td: { range: 140, rate: 0.9, dmg: 3, slow: 0.7, heal: 1, charge: 6 },
      battle: { kind: 'heal', power: 16, text: '補血 16' },
    },
    ev_sunrooster: {
      name: '日出小公雞', names: ['日出小公雞', '晨光公雞', '金陽公雞王'], art: 'c_sunrooster',
      element: 'english', family: 'sky', grade: 'event', rarity: 3, event: 'yuandan',
      desc: '元旦限定！迎著第一道陽光喔喔叫，牠充能的時候，旁邊的塔都打得更快。',
      td: { range: 140, rate: 0.9, dmg: 2, aura: 1.25, auraR: 260, charge: 8 },
      battle: { kind: 'support', boost: 0.5, text: '下一張卡 +50%' },
    },
    // ---- 2027 整年節慶（mbh-v34），能力都是遊戲裡已經有的 ----
    ev_nian: {
      name: '年獸寶寶', names: ['年獸寶寶', '紅包年獸', '彩帶年獸王'], art: 'c_nian',
      element: 'chinese', family: 'myth', grade: 'event', rarity: 3, event: 'chunjie',
      desc: '春節限定！咬開紅包炸出彩帶，落地爆開打到一群墨水怪。',
      td: { range: 160, rate: 1.0, dmg: 6, splash: 70, charge: 7 },
      battle: { kind: 'attack', power: 13, text: '攻擊 13' },
    },
    ev_luckysheep: {
      name: '福羊寶寶', names: ['福羊寶寶', '吉祥福羊', '金角福羊'], art: 'c_luckysheep',
      element: 'math', family: 'land', grade: 'event', rarity: 2, event: 'fuyang',
      desc: '春節限定！掛著紅色中國結，用捲捲的羊角把墨水怪頂回去一段。',
      td: { range: 125, rate: 0.7, dmg: 3, knock: 32, charge: 9 },
      battle: { kind: 'shield', power: 16, text: '護盾 16' },
    },
    ev_lanternsparrow: {
      name: '燈謎小麻雀', names: ['燈謎小麻雀', '花燈麻雀', '燈海麻雀王'], art: 'c_lanternsparrow',
      element: 'chinese', family: 'sky', grade: 'event', rarity: 3, event: 'yuanxiao',
      desc: '元宵限定！提著小燈籠照亮路面，看得見隱形墨怪。',
      td: { range: 200, rate: 1.0, dmg: 9, seeGhost: true, charge: 7 },
      battle: { kind: 'attack', power: 13, text: '攻擊 13' },
    },
    ev_giftpuppy: {
      name: '禮物小狗', names: ['禮物小狗', '彩帶小狗', '驚喜禮物狗王'], art: 'c_giftpuppy',
      element: 'life', family: 'land', grade: 'event', rarity: 3, event: 'chunjia',
      desc: '春假限定！搖著尾巴送禮物，答對時補回 1 張書頁，也讓墨水怪走慢一點。',
      td: { range: 140, rate: 0.85, dmg: 3, slow: 0.65, heal: 1, charge: 7 },
      battle: { kind: 'heal', power: 16, text: '補血 16' },
    },
    ev_carnationswan: {
      name: '康乃馨小天鵝', names: ['康乃馨小天鵝', '花環天鵝', '溫柔天鵝'], art: 'c_carnationswan',
      element: 'life', family: 'water', grade: 'event', rarity: 3, event: 'muqin',
      desc: '母親節限定！叼著一朵康乃馨，答對時補回 2 張書頁。',
      td: { range: 140, rate: 0.9, dmg: 3, slow: 0.7, heal: 2, charge: 6 },
      battle: { kind: 'heal', power: 18, text: '補血 18' },
    },
    ev_zongzidragon: {
      name: '粽葉小龍', names: ['粽葉小龍', '龍舟小龍', '划槳龍王'], art: 'c_zongzidragon',
      element: 'math', family: 'water', grade: 'event', rarity: 3, event: 'duanwu',
      desc: '端午限定！划槳捲起旋風，打到一群墨水怪，還把牠們推回去一點。',
      td: { range: 150, rate: 1.0, dmg: 6, splash: 65, knock: 20, charge: 7 },
      battle: { kind: 'attack', power: 13, text: '攻擊 13' },
    },
    ev_seahorse: {
      name: '小海馬', names: ['小海馬', '海馬爸爸', '守護海馬王'], art: 'c_seahorse',
      element: 'life', family: 'water', grade: 'event', rarity: 3, event: 'fuqin',
      desc: '父親節限定！海馬爸爸保護寶寶，一下打掉 3 格書皮盾。',
      td: { range: 125, rate: 0.6, dmg: 3, slow: 0.4, guardBreak: 3, charge: 9 },
      battle: { kind: 'shield', power: 20, text: '護盾 20' },
    },
    ev_moonrabbit: {
      name: '月餅小玉兔', names: ['月餅小玉兔', '桂花玉兔', '月宮玉兔'], art: 'c_moonrabbit',
      element: 'chinese', family: 'land', grade: 'event', rarity: 3, event: 'zhongqiu',
      desc: '中秋限定！從月亮上丟月餅，射得特別遠，一發很痛。',
      td: { range: 250, rate: 1.2, dmg: 14, charge: 7 },
      battle: { kind: 'attack', power: 14, text: '攻擊 14' },
    },
    ev_teachercaterpillar: {
      name: '感謝小毛蟲', names: ['感謝小毛蟲', '金色小蛹', '彩蝶老師'], art: 'c_teachercaterpillar',
      element: 'english', family: 'sky', grade: 'event', rarity: 3, event: 'jiaoshi',
      desc: '教師節限定！戴著小眼鏡帶大家學習，牠充能的時候，旁邊的塔都打得更快。',
      td: { range: 140, rate: 0.9, dmg: 2, aura: 1.25, auraR: 260, charge: 8 },
      battle: { kind: 'support', boost: 0.5, text: '下一張卡 +50%' },
    },
    ev_pumpkinsprite: {
      name: '南瓜小精靈', names: ['南瓜小精靈', '燈籠南瓜精', '星光南瓜王'], art: 'c_pumpkinsprite',
      element: 'english', family: 'myth', grade: 'event', rarity: 3, event: 'wansheng',
      desc: '萬聖節限定！丟出糖果，打中的墨水怪會停下來吃糖，定住 1 秒。',
      td: { range: 160, rate: 0.6, dmg: 4, stun: 1, charge: 7 },
      battle: { kind: 'attack', power: 12, text: '攻擊 12' },
    },
  };
  Object.assign(DK.CARDS, NEW_CARDS);
  const isEventCard = (k) => !!(DK.CARDS[k] && DK.CARDS[k].event);
  if (Array.isArray(DK.PACK_POOL)) DK.PACK_POOL = DK.PACK_POOL.filter((k) => !isEventCard(k));
  if (DK.Synth && DK.Synth.whyNot && !DK.Synth.eventWrapped) {
    const whyNot0 = DK.Synth.whyNot.bind(DK.Synth);
    DK.Synth.whyNot = (child, k) => (isEventCard(k) ? '活動限定卡不能拿去合成' : whyNot0(child, k));
    DK.Synth.eventWrapped = true;
  }

  // ---------- 書房：活動卡不算進「整本收集完」 ----------
  if (DK.Room && DK.Room.bookFull) {
    DK.Room.bookFull = (c, el) => {
      const ks = Object.keys(DK.CARDS).filter((k) => DK.CARDS[k].element === el && !DK.CARDS[k].event);
      return ks.length > 0 && ks.every((k) => c.cards[k] && !DK.isEgg(c, k));
    };
  }

  // ---------- 日期 ----------
  const p2 = (n) => String(n).padStart(2, '0');
  const realToday = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  // 舊的四天只寫月-日；2027 節慶用完整日期
  const FAKE_KEY = 'eventFakeDay', FAKE_DAYS = ['12-20', '12-22', '12-31', '01-02', '2027-01-31', '2027-02-20', '2027-04-04', '2027-05-09', '2027-06-09', '2027-08-08', '2027-09-15', '2027-09-28', '2027-10-31', '2028-09-28', '2028-10-03'];
  const FAKE_NAME = { '2027-01-31': '春節', '2027-02-20': '元宵', '2027-04-04': '春假', '2027-05-09': '母親節', '2027-06-09': '端午', '2027-08-08': '父親節', '2027-09-15': '中秋', '2027-09-28': '教師節', '2027-10-31': '萬聖節', '2028-09-28': '2028 教師節', '2028-10-03': '2028 中秋' };
  const fakeMD = () => {
    try {
      const v = localStorage.getItem(FAKE_KEY);
      if (FAKE_DAYS.includes(v)) return v;
      if (localStorage.getItem('xmasFakeDay') === '1') return '12-20'; // 舊的「假裝 12/20」開關
    } catch (e) { /* 不能讀就不假裝 */ }
    return '';
  };
  // 一月到六月時，12 月算去年的；選 1/2 時算那一季的隔年；完整日期就照寫的
  const fakeDay = (md) => { if (md.length === 10) return md; const d = new Date(), y0 = d.getMonth() < 6 ? d.getFullYear() - 1 : d.getFullYear(); return `${md.startsWith('01') ? y0 + 1 : y0}-${md}`; };
  // 母親節：5 月第二個星期日，活動是前 6 天到後 7 天
  const motherWin = (y) => { const sun = 8 + ((7 - new Date(y, 4, 1).getDay()) % 7); return [`05-${p2(sun - 6)}`, `05-${p2(sun + 7)}`]; };
  // 那一年開始的那一次活動：[開始月-日, 結束月-日]；那一年沒有就是 null
  const winOf = (ev, y) => (ev.only && ev.only[y] ? ev.only[y] : ev.dates ? ev.dates[y] || null : ev.rule === 'mother' ? motherWin(y) : [ev.from, ev.to]);
  // 那一天在不在活動期間；在的話回傳這次活動的名字，例如 dongzhi2026（跨年的活動用開始那一年）
  const keyFor = (ev, day) => {
    const y = Number(day.slice(0, 4)), md = day.slice(5);
    if (ev.dates || ev.rule || (ev.only && ev.only[y])) { const w = winOf(ev, y); return w && md >= w[0] && md <= w[1] ? ev.id + y : ''; }
    if (ev.from <= ev.to) return md >= ev.from && md <= ev.to ? ev.id + y : '';
    if (md >= ev.from) return ev.id + y;
    if (md <= ev.to) return ev.id + (y - 1);
    return '';
  };
  const byId = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
  const md2txt = (md) => `${Number(md.slice(0, 2))}/${Number(md.slice(3))}`;
  // 顯示用的日期範圍，例如 1/30～2/13
  const rangeOf = (ev, key) => { if (ev.range) return ev.range; const w = winOf(ev, Number(key.slice(ev.id.length))); return w ? `${md2txt(w[0])}～${md2txt(w[1])}` : ''; };
  const dayNum = (s) => Date.UTC(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10))) / 864e5;
  // 活動開始前 7 天到活動結束（圖片晚點下載用）
  const nearEvent = (ev, day) => {
    const y = Number(day.slice(0, 4)), n = dayNum(day);
    for (const yy of [y - 1, y, y + 1]) {
      const w = winOf(ev, yy); if (!w) continue;
      const a = dayNum(`${yy}-${w[0]}`), b = dayNum(`${w[1] < w[0] ? yy + 1 : yy}-${w[1]}`);
      if (n >= a - 7 && n <= b) return true;
    }
    return false;
  };
  // 打開過的書：這個小孩答對過的科目
  const openedBooks = (c) => Object.keys((c && c.stats && c.stats.byElement) || {}).filter((el) => DK.ELEMENTS[el] && c.stats.byElement[el] > 0);
  // 還差哪些科目：[{ el, left }]
  const missing = (c, ev, e) => {
    const want = Object.assign({}, ev.req || {});
    if (ev.perBook) openedBooks(c).forEach((el) => { want[el] = Math.max(want[el] || 0, ev.perBook); });
    return Object.keys(want).map((el) => ({ el, left: want[el] - ((e.by && e.by[el]) || 0) })).filter((x) => x.left > 0);
  };
  // 那一次活動要答對幾題（某些年只有一週，題數比較少）
  const needOf = (ev, key) => (ev.needBy && ev.needBy[key.slice(ev.id.length)]) || ev.need;
  const complete = (c, ev, e, key) => e.have >= needOf(ev, key) && (!(ev.req || ev.perBook) || missing(c, ev, e).length === 0);

  const Events = {
    LIST: EVENTS,
   today: () => { const md = fakeMD(); return md ? fakeDay(md) : realToday(); },
    keyFor,
    winOf,
    rangeOf,
    nearEvent,
    needOf,
    missing: (c, ev, e) => missing(c, ev, e),
    // 今天開著的活動：[{ ev, key }]
    active(day) { day = day || Events.today(); return EVENTS.map((ev) => ({ ev, key: keyFor(ev, day) })).filter((x) => x.key); },
    // 這個活動要先完成的那一個（同一季），完成了沒
    afterKey: (ev, key) => (ev.after ? ev.after + key.slice(ev.id.length) : ''),
    unlocked(c, ev, key) {
      if (!ev.after) return true;
      const e = c && c.events && c.events[Events.afterKey(ev, key)];
      return !!(e && e.done);
    },
    get(c, key) {
      if (!c) return null;
      if (!c.events || typeof c.events !== 'object' || Array.isArray(c.events)) c.events = {};
      const e = c.events[key];
      if (!e || typeof e !== 'object') c.events[key] = { have: 0, done: false };
      else { if (typeof e.have !== 'number') e.have = 0; e.done = !!e.done; }
      return c.events[key];
    },
    // 送卡：沒有就送蛋，已經有就 +1 級
    give(c, ev, key, e) {
      e.done = true;
      const how = DK.Growth.addCard(c, ev.card);
      const name = DK.CARDS[ev.card].name;
      const msg = how === 'egg' ? `${ev.gift}！得到「${name}」的蛋，再答對 ${DK.EGG_HATCH} 題就會孵化！` : `${ev.gift}！「${name}」升到 Lv.${c.cards[ev.card].level}！`;
      if (ev.thanks && how !== 'egg') e.thanks = 1; // 母親節：已經有這張卡（沒有蛋可以孵），送的時候就給謝謝媽媽小卡
      if (DK.Store && DK.Store.touch) DK.Store.touch(c);
      if (DK.UI && DK.UI.flash) DK.UI.flash(msg);
      return { id: ev.id, how, msg };
    },
    // 答一題（不在這裡存檔，跟著關卡結束一起存；送禮物那一次才馬上存）
    // 規則：還有沒完成的「不用先完成別的」活動（聖誕）時，這一題只算它；不然算所有已解鎖的加碼活動
    // 紅包（daily）跟其他活動同時算：每天答對 daily 題拿 1 個，拿滿 need 個送卡
    onAnswer(c, ok, day, q) {
      if (!ok || !c) return [];
      day = day || Events.today();
      const act = Events.active(day);
      const out = [];
      for (const { ev, key } of act.filter((x) => x.ev.daily)) {
        const e = Events.get(c, key);
        if (e.done) continue;
        if (e.day !== day) { e.day = day; e.n = 0; }
        if (e.n >= ev.daily) continue;
        e.n++;
        if (e.n < ev.daily) continue;
        e.have = Math.min(needOf(ev, key), e.have + 1);
        if (e.have >= needOf(ev, key)) { out.push(Events.give(c, ev, key, e)); continue; }
        const msg = `拿到 1 個紅包！（${e.have}/${needOf(ev, key)}）明天再答對 ${ev.daily} 題還有一個。`;
        if (DK.Store && DK.Store.touch) DK.Store.touch(c);
        if (DK.UI && DK.UI.flash) DK.UI.flash(msg);
        out.push({ id: ev.id, how: 'packet', msg });
      }
      const main = act.filter((x) => !x.ev.daily);
      const base = main.filter(({ ev, key }) => !ev.after && !Events.get(c, key).done);
      const use = base.length ? base : main.filter(({ ev, key }) => ev.after && Events.unlocked(c, ev, key) && !Events.get(c, key).done);
      for (const { ev, key } of use) {
        const e = Events.get(c, key);
        e.have = Math.min(needOf(ev, key), e.have + (ev.reviewX && q && q.isReview ? ev.reviewX : 1));
        if ((ev.req || ev.perBook) && q && q.element) {
          if (!e.by || typeof e.by !== 'object') e.by = {};
          const cap = Math.max((ev.req && ev.req[q.element]) || 0, ev.perBook || 0);
          if (cap) e.by[q.element] = Math.min(cap, (e.by[q.element] || 0) + 1);
        }
        if (!complete(c, ev, e, key)) continue;
        out.push(Events.give(c, ev, key, e));
      }
      return out;
    },
  };
  DK.Events = Events;

  // 舊的 DK.Xmas（v31 的測試和程式用到）照樣能用
  const X = byId.xmas;
  DK.Xmas = {
    CARD: X.card, NEED: X.need,
    today: () => Events.today(),
    keyFor: (day) => keyFor(X, day),
    key: () => keyFor(X, Events.today()),
    ensure: (c) => { const k = keyFor(X, Events.today()); return c && k ? Events.get(c, k) : null; },
    onAnswer: (c, ok) => {
      const r = Events.onAnswer(c, ok).find((x) => x.id === 'xmas');
      return r ? { how: r.how, msg: r.msg } : null;
    },
  };

  // ---------- 舊存檔補欄位 ----------
  if (!DK.newChild.eventWrapped) {
    const newChild0 = DK.newChild;
    DK.newChild = (name, avatar) => { const c = newChild0(name, avatar); if (!c.events) c.events = {}; return c; };
    DK.newChild.eventWrapped = true;
  }

  // ---------- 算答對題數 ----------
  const P = DK.Quiz.prototype;
  if (!P.xmasWrapped) {
    const report0 = P.report;
    P.report = function (q, correct, ms) {
      const r = report0.call(this, q, correct, ms);
      try { Events.onAnswer(this.child, !!correct, undefined, q); } catch (e) { /* 活動出錯不影響答題 */ }
      return r;
    };
    P.xmasWrapped = true;
  }

  // ---------- 母親節：蛋孵出來時，給一張「謝謝媽媽」小卡 ----------
  const thanksCards = Object.keys(NEW_CARDS).filter((k) => EVENTS.some((ev) => ev.thanks && ev.card === k));
  if (DK.Growth && DK.Growth.onCorrect && !DK.Growth.eventWrapped) {
    const onCorrect0 = DK.Growth.onCorrect;
    DK.Growth.onCorrect = function (child) {
      const r = onCorrect0.call(this, child);
      try {
        if (r && r.hatched && r.hatched.some((k) => thanksCards.includes(k))) {
          const ks = Object.keys(child.events || {}).filter((k) => /^muqin\d+$/.test(k) && child.events[k].done).sort();
          const k = ks[ks.length - 1] || ('muqin' + Events.today().slice(0, 4));
          Events.get(child, k).thanks = 1;
        }
      } catch (e) { /* 小卡出錯不影響答題 */ }
      return r;
    };
    DK.Growth.eventWrapped = true;
  }

  // ---------- 新節慶卡的圖：晚點下載，沒下載到先用暫代圖（4A） ----------
  const Art = DK.Art;
 const ART_DIR = 'test/art/';
  const TINT = { math: ['#8b6cff', '#f1ebff'], chinese: ['#e09b00', '#fff4d6'], english: ['#3a8fd0', '#e6f4ff'], life: ['#5aa03a', '#eefae4'] };
  const STAND_CH = { ev_nian: '年', ev_luckysheep: '羊', ev_lanternsparrow: '燈', ev_giftpuppy: '禮', ev_carnationswan: '花', ev_zongzidragon: '粽', ev_seahorse: '馬', ev_moonrabbit: '月', ev_teachercaterpillar: '謝', ev_pumpkinsprite: '南' };
  const LAZY = EVENTS.filter((ev) => ev.lazy);
  const stand = {}, real = {}, realImg = {}, standImg = {}, tried = {};
  LAZY.forEach((ev) => {
    const card = DK.CARDS[ev.card], t = TINT[card.element] || TINT.math;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="52" r="40" fill="${t[1]}" stroke="${t[0]}" stroke-width="5" stroke-dasharray="9 6"/><text x="50" y="67" font-size="40" font-weight="700" text-anchor="middle" font-family="sans-serif" fill="${t[0]}">${STAND_CH[ev.card] || '節'}</text></svg>`;
    stand[card.art] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
  if (Art && !Art.eventWrapped) {
    const url0 = Art.url, has0 = Art.has, img0 = Art.img.bind(Art);
    Art.url = (k) => real[k] || url0(k) || stand[k];
    Art.has = (k) => !!real[k] || has0(k) || !!stand[k];
    Art.img = (k) => {
      if (realImg[k]) return realImg[k];
      const im = img0(k); if (im) return im;
      if (stand[k] && !standImg[k]) { standImg[k] = new Image(); standImg[k].src = stand[k]; }
      return standImg[k];
    };
    Art.eventWrapped = true;
    Art.eventArt = { stand, real, has0 };
  }
  const child = () => (DK.Store && DK.Store.child ? DK.Store.child() : null);
  // 現在要下載哪幾張卡的圖：活動前 7 天到結束，或已經有這張卡、這顆蛋
  const wantArt = (c, day) => LAZY.filter((ev) => (c && c.cards && c.cards[ev.card]) || nearEvent(ev, day)).map((ev) => ev.card);
  let artBusy = 0;
  const loadArt = (cardIds) => {
    if (!Art || DK.SINGLE_FILE) return;
    cardIds.forEach((id) => {
      const a = DK.CARDS[id].art;
      [a, a + '_2', a + '_3'].forEach((k) => {
        if (tried[k] || real[k] || (Art.eventArt && Art.eventArt.has0(k))) return;
        tried[k] = 1; artBusy++;
        const im = new Image();
        im.onload = () => { real[k] = im.src; realImg[k] = im; Art.custom[k] = true; if (Art.clearSprites) Art.clearSprites(); done(); };
        im.onerror = () => { delete tried[k]; done(); }; // 沒網路：下次打開地圖再試
        im.src = ART_DIR + k + '.png';
      });
    });
  };
  const done = () => {
    if (--artBusy > 0) return;
    const UI = DK.UI; // 圖都回來了：重畫一次目前的畫面
    if (UI && UI.render && ['map', 'cards', 'room'].includes(UI.cur) && UI.render[UI.cur]) { try { UI.render[UI.cur](); } catch (e) { /* 重畫失敗就等下次 */ } }
  };
  const checkArt = () => { try { loadArt(wantArt(child(), Events.today())); } catch (e) { /* 圖片出錯不影響遊戲 */ } };
  Events.wantArt = wantArt;
  Events.checkArt = checkArt;

  // ---------- 萬聖節：墨水怪戴南瓜帽（只是換裝，不會變難） ----------
  let hatOn = false;
  const hatCache = {};
  const MON_KEYS = Art ? new Set(Object.values(Art.monster || {}).concat(['glutton'])) : new Set();
  const hatsNow = () => Events.active().some((x) => x.ev.hats);
  const setHats = () => { const on = hatsNow(); if (on !== hatOn) { hatOn = on; Object.keys(hatCache).forEach((k) => delete hatCache[k]); } return hatOn; };
  const drawHat = (g, cx, by, w) => { // 小南瓜帽：橘色南瓜、綠色蒂頭
    const h = w * 0.78, cy = by - h / 2;
    g.fillStyle = '#ff8c1a'; g.strokeStyle = '#a84a00'; g.lineWidth = Math.max(1, w * 0.05);
    g.beginPath(); g.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(cx, cy, w / 5, h / 2, 0, 0, 7); g.stroke();
    g.fillStyle = '#3f8f2a'; g.fillRect(cx - w * 0.05, cy - h / 2 - w * 0.16, w * 0.1, w * 0.2);
    g.beginPath(); g.ellipse(cx + w * 0.12, cy - h / 2 - w * 0.08, w * 0.11, w * 0.05, -0.5, 0, 7); g.fill();
  };
  const hatSprite = (k, px, white, sprite0) => {
    px = Math.max(8, Math.min(512, Math.ceil(px)));
    const ck = `${k}@${px}${white ? 'w' : ''}`;
    if (hatCache[ck]) return hatCache[ck];
    const base = sprite0(k, px); if (!base || typeof document === 'undefined') return null;
    const cv = document.createElement('canvas'); cv.width = cv.height = px;
    const g = cv.getContext && cv.getContext('2d'); if (!g || !g.drawImage) return null;
    let top = 0.12, cx = 0.5; // 找頭頂：最上面不透明的那一排
    try {
      const d = base.getContext('2d').getImageData(0, 0, px, px).data;
      outer: for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) if (d[(y * px + x) * 4 + 3] > 60) {
        let s = 0, n = 0; for (let xx = 0; xx < px; xx++) if (d[(Math.min(px - 1, y + Math.round(px * 0.04)) * px + xx) * 4 + 3] > 60) { s += xx; n++; }
        top = y / px; cx = n ? s / n / px : x / px; break outer;
      }
    } catch (e) { /* 讀不到像素就用預設位置 */ }
    const sc = 0.82, ox = px * (1 - sc) / 2, oy = px * (1 - sc);
    g.drawImage(base, ox, oy, px * sc, px * sc);
    const hw = px * 0.3;
    drawHat(g, ox + cx * px * sc, oy + top * px * sc + hw * 0.3, hw);
    if (white) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, px, px); }
    hatCache[ck] = cv;
    return cv;
  };
  if (Art && Art.sprite && !Art.hatWrapped) {
    const sprite0 = Art.sprite.bind(Art), white0 = Art.white ? Art.white.bind(Art) : null;
    Art.sprite = (k, px) => (hatOn && MON_KEYS.has(k) && hatSprite(k, px, false, sprite0)) || sprite0(k, px);
    if (white0) Art.white = (k, px) => (hatOn && MON_KEYS.has(k) && hatSprite(k, px, true, sprite0)) || white0(k, px);
    Art.hatWrapped = true;
  }
  if (DK.TD && DK.TD.start && !DK.TD.hatWrapped) {
    const start0 = DK.TD.start;
    DK.TD.start = function (opts) { try { setHats(); } catch (e) { /* 帽子出錯不影響遊戲 */ } return start0.call(this, opts); };
    DK.TD.hatWrapped = true;
  }
  Events.hats = () => hatOn;
  Events.setHats = setHats;

  // ---------- 畫面 ----------
  const css = document.createElement('style');
  css.textContent = '.map-foot .ev-btn{flex:none;white-space:nowrap;display:inline-flex;align-items:center;gap:4px}'
    + '.map-foot .ev-btn svg{width:22px;height:22px;flex:none}'
    + '.map-foot .xmas-btn{background:#c0392b;color:#fff;border-color:#2e7d32}'
    + '.map-foot .dongzhi-btn{background:#fff3f6;color:#ad1457;border-color:#ad1457}'
    + '.map-foot .yuandan-btn{background:#fff3e0;color:#e65100;border-color:#ef6c00}'
    + '.map-foot .chunjie-btn,.map-foot .hongbao-btn{background:#d62828;color:#ffe08a;border-color:#a4161a}'
    + '.map-foot .yuanxiao-btn{background:#fff6d6;color:#b5179e;border-color:#e09b00}'
    + '.map-foot .chunjia-btn{background:#eefae4;color:#2d6a1f;border-color:#5aa03a}'
    + '.map-foot .muqin-btn{background:#ffeef4;color:#c2185b;border-color:#f06292}'
    + '.map-foot .duanwu-btn{background:#e8f5e9;color:#1b5e20;border-color:#2e7d32}'
    + '.map-foot .fuqin-btn{background:#e6f4ff;color:#1d4f7a;border-color:#3a86c8}'
    + '.map-foot .zhongqiu-btn{background:#2b2d5c;color:#ffe08a;border-color:#ffb703}'
    + '.map-foot .jiaoshi-btn{background:#fffbe6;color:#7a5200;border-color:#e09b00}'
    + '.map-foot .wansheng-btn{background:#3d2c5e;color:#ffb36b;border-color:#ff8c1a}'
    + '.ev-thanks{position:fixed;inset:0;z-index:9000;background:rgba(61,44,94,.45);display:grid;place-items:center}'
    + '.ev-thanks .tc{width:min(78vw,340px);background:#fff8fb;border:6px solid #f48fb1;border-radius:22px;padding:16px 18px 14px;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.25);color:#7a1f4a}'
    + '.ev-thanks .tc img{width:46%;max-width:160px;display:block;margin:0 auto 6px}'
    + '.ev-thanks .tc h3{margin:4px 0;font-size:1.7em;color:#c2185b}'
    + '.ev-thanks .tc p{margin:4px 0 12px}'
   + '#xmasFake{position:fixed;left:6px;bottom:6px;z-index:9999;font-size:11px;padding:2px 6px;border-radius:10px;border:2px solid #c0392b;background:#fff8f0;color:#c0392b;font-weight:700}'
    + '';
  document.head.appendChild(css);
  const UI = DK.UI;

  // 小圖示（f 是 0～1）：湯圓碗裝滿、太陽升起、紅包、花燈點亮、龍舟往前划、月亮變圓、糖果裝滿
  const icon = (kind, f) => {
    if (kind === 'bowl') {
      const h = Math.round(9 * f), balls = Math.round(4 * f);
      const b = [[7, 9], [11, 8], [15, 9], [11, 5]].slice(0, balls).map(([x, y], i) => `<circle cx="${x}" cy="${y + 2}" r="2.6" fill="${i % 2 ? '#fff' : '#f48fb1'}" stroke="#ad1457" stroke-width=".6"/>`).join('');
      return `<svg viewBox="0 0 22 22"><clipPath id="evBowl"><path d="M2 11h18a9 9 0 0 1-18 0z"/></clipPath><rect x="2" y="${20 - h}" width="18" height="${h}" fill="#ffe0b2" clip-path="url(#evBowl)"/>${b}<path d="M2 11h18a9 9 0 0 1-18 0z" fill="none" stroke="#ad1457" stroke-width="1.4"/></svg>`;
    }
    if (kind === 'sun') {
      const cy = 20 - Math.round(12 * f);
      return `<svg viewBox="0 0 22 22"><clipPath id="evSky"><rect x="0" y="0" width="22" height="17"/></clipPath><circle cx="11" cy="${cy}" r="5.5" fill="#ffb300" clip-path="url(#evSky)"/><path d="M1 17h20" stroke="#e65100" stroke-width="1.6"/></svg>`;
    }
    if (kind === 'hongbao') { // 紅包從下面慢慢變紅
      const h = Math.round(18 * f);
      return `<svg viewBox="0 0 22 22"><rect x="4" y="2" width="14" height="18" rx="2" fill="#fff2f2"/><rect x="4" y="${20 - h}" width="14" height="${h}" fill="#e63946"/><rect x="4" y="2" width="14" height="18" rx="2" fill="none" stroke="#ffd166" stroke-width="1.4"/><path d="M4 7l7 4 7-4" fill="none" stroke="#ffd166" stroke-width="1.2"/><circle cx="11" cy="11" r="2.2" fill="#ffd166"/></svg>`;
    }
    if (kind === 'firecracker') { // 鞭炮一節一節變紅
      const n = Math.round(4 * f);
      return `<svg viewBox="0 0 22 22"><path d="M11 1v3" stroke="#ffd166" stroke-width="1.4"/>${[0, 1, 2, 3].map((i) => `<rect x="${i % 2 ? 11 : 6}" y="${4 + i * 4.3}" width="5" height="4" rx="1" fill="${i < n ? '#ffd166' : '#7a1a1a'}" stroke="#ffd166" stroke-width=".6"/>`).join('')}</svg>`;
    }
    if (kind === 'lantern') { // 花燈慢慢點亮
      return `<svg viewBox="0 0 22 22"><path d="M11 1v3" stroke="#7a5200" stroke-width="1.2"/><rect x="8" y="3.5" width="6" height="2" fill="#7a5200"/><ellipse cx="11" cy="12" rx="7.5" ry="6.5" fill="#d62828" opacity="${0.25 + 0.75 * f}"/><ellipse cx="11" cy="12" rx="4" ry="4" fill="#ffe08a" opacity="${f}"/><ellipse cx="11" cy="12" rx="7.5" ry="6.5" fill="none" stroke="#a4161a" stroke-width="1.2"/><path d="M11 18.5v3" stroke="#e09b00" stroke-width="1.4"/></svg>`;
    }
    if (kind === 'boat') { // 龍舟在格子跑道上往前划
      const x = 2 + Math.round(13 * f);
      return `<svg viewBox="0 0 22 22">${[0, 1, 2, 3, 4].map((i) => `<rect x="${1 + i * 4}" y="13" width="4" height="6" fill="${i % 2 ? '#bde0fe' : '#e3f2ff'}" stroke="#3a86c8" stroke-width=".5"/>`).join('')}<path d="M21 9v10" stroke="#d62828" stroke-width="1.4"/><path d="M${x} 13h7l-1.5 3h-4.5z" fill="#2e7d32"/><circle cx="${x + 7}" cy="12" r="1.6" fill="#2e7d32"/></svg>`;
    }
    if (kind === 'moon') { // 月亮從彎月慢慢變圓
      const dx = (2 + 13 * f).toFixed(1);
      return `<svg viewBox="0 0 22 22"><clipPath id="evMoon"><circle cx="11" cy="11" r="7"/></clipPath><circle cx="11" cy="11" r="7" fill="#ffd166"/><circle cx="${(11 - Number(dx)).toFixed(1)}" cy="11" r="7" fill="#2b2d5c" clip-path="url(#evMoon)"/><circle cx="11" cy="11" r="7" fill="none" stroke="#e09b00" stroke-width="1"/></svg>`;
    }
    if (kind === 'candy') { // 糖果從左邊慢慢裝滿
      const w = Math.round(12 * f);
      return `<svg viewBox="0 0 22 22"><path d="M5 11l-4-4v8z M17 11l4-4v8z" fill="#ff8c1a"/><clipPath id="evCandy"><ellipse cx="11" cy="11" rx="6" ry="5"/></clipPath><ellipse cx="11" cy="11" rx="6" ry="5" fill="#fff3e0"/><rect x="5" y="5" width="${w}" height="12" fill="#ff8c1a" clip-path="url(#evCandy)"/><ellipse cx="11" cy="11" rx="6" ry="5" fill="none" stroke="#a84a00" stroke-width="1.2"/></svg>`;
    }
    return '';
  };

  // 謝謝媽媽小卡
  const showThanks = (c) => {
    if (typeof document === 'undefined' || document.querySelector('.ev-thanks')) return;
    const k = 'ev_carnationswan';
    const box = document.createElement('div'); box.className = 'ev-thanks';
    const name = String((c && c.name) || '').replace(/[<>&"]/g, '');
    box.innerHTML = `<div class="tc"><img src="${DK.Art.url(DK.cardArt ? DK.cardArt(c, k) : 'c_carnationswan')}" alt=""><h3>謝謝媽媽！</h3><p>${name ? name + ' ' : ''}送給媽媽一朵康乃馨。<br>媽媽辛苦了，我愛您！</p><button class="btn primary" type="button">收好了</button></div>`;
    box.querySelector('button').onclick = () => { if (DK.Sound) DK.Sound.tap(); box.remove(); };
    document.body.appendChild(box);
  };
  const pendingThanks = (c) => {
    if (!c || !c.events) return;
    const k = Object.keys(c.events).find((x) => /^muqin\d+$/.test(x) && c.events[x] && c.events[x].thanks === 1);
    if (!k) return;
    c.events[k].thanks = 2;
    if (DK.Store && DK.Store.touch) DK.Store.touch(c);
    showThanks(c);
  };
  Events.showThanks = showThanks;

  // 聖誕按鈕沿用 v31 的 id
  const btnId = (ev) => (ev.id === 'xmas' ? 'btnXmas' : 'btnEv_' + ev.id);
  const elName = (el) => (DK.ELEMENTS[el] ? DK.ELEMENTS[el].name : el);
  const mapButtons = () => {
    checkArt();
    const foot = document.querySelector('.map-foot'); if (!foot) return;
    const c = child();
    pendingThanks(c);
    const act = c ? Events.active() : [];
    const show = act.filter(({ ev, key }) => Events.unlocked(c, ev, key));
    const want = new Set(show.map(({ ev }) => btnId(ev)));
    foot.querySelectorAll('.ev-btn').forEach((b) => { if (!want.has(b.id)) b.remove(); });
    let prev = document.getElementById('btnDaily');
    for (const { ev, key } of show) {
      const id = btnId(ev);
      let b = document.getElementById(id);
      if (!b) { b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = `btn small ev-btn ${ev.cls}`; }
      if (prev && prev.parentNode === foot) prev.after(b); else foot.appendChild(b);
      prev = b;
      const e = Events.get(c, key);
      let txt;
      if (e.done) txt = `${ev.title} 禮物已送出`;
      else if (ev.daily) txt = `${ev.title} ${e.have}/${needOf(ev, key)} 個（今天 ${e.day === Events.today() ? e.n || 0 : 0}/${ev.daily} 題）`;
      else {
        txt = `${ev.title} 答對 ${e.have}/${needOf(ev, key)} 題`;
        const m = e.have >= needOf(ev, key) ? missing(c, ev, e) : [];
        if (m.length) txt += `（還差${m.map((x) => `${elName(x.el)} ${x.left} 題`).join('、')}）`;
      }
      b.innerHTML = icon(ev.icon, e.done ? 1 : e.have / needOf(ev, key)) + `<span>${txt}</span>`;
      b.onclick = () => {
        if (DK.Sound) DK.Sound.tap();
        const now = Events.get(child(), key), name = DK.CARDS[ev.card].name, range = rangeOf(ev, key);
        let msg;
        if (now && now.done) {
          if (ev.thanks && child().cards[ev.card] && !DK.isEgg(child(), ev.card)) { showThanks(child()); return; }
          msg = `${ev.gift}已經送出了！「${name}」在卡牌圖鑑裡。`;
        } else if (ev.after) msg = `${ev.title}（${range}）：再答對 ${needOf(ev, key)} 題，就送限定卡「${name}」的蛋！`;
        else if (ev.daily) msg = `${ev.title}（${range}）：每天答對 ${ev.daily} 題拿 1 個紅包，拿滿 ${needOf(ev, key)} 個就送限定卡「${name}」的蛋！`;
        else {
          msg = `${ev.title}（${range}）：答對 ${needOf(ev, key)} 題，就送限定卡「${name}」的蛋！` + (ev.note || '');
          const more = act.filter((x) => x.ev.after === ev.id).map((x) => `答完以後，${x.ev.range} 再答對 ${needOf(x.ev, x.key)} 題還送「${DK.CARDS[x.ev.card].name}」`);
          if (more.length) msg += more.join('；') + '！';
        }
        if (UI && UI.flash) UI.flash(msg);
      };
    }
  };
  if (UI && UI.render && UI.render.map) {
    const map0 = UI.render.map;
    UI.render.map = () => { map0(); mapButtons(); };
  }
  // 卡牌圖鑑：還沒拿到的活動卡，說明改成活動限定（原本會寫成「打開神秘書頁可能得到」）
  const HOW = {
    xmas: '聖誕活動限定：活動期間答對 50 題就送牠的蛋',
    dongzhi: '冬至活動限定：聖誕 50 題答完後，冬至期間再答對 30 題就送牠的蛋',
    yuandan: '元旦活動限定：聖誕 50 題答完後，元旦期間再答對 30 題就送牠的蛋',
    chunjie: '春節活動限定：活動期間答對 50 題就送牠的蛋',
    fuyang: '春節活動限定：每天答對 10 題拿 1 個紅包，拿滿 7 個就送牠的蛋',
    yuanxiao: '元宵活動限定：答對 50 題（國語至少 10 題）就送牠的蛋',
    chunjia: '春假活動限定：答對 50 題，玩過的每本書都答對 5 題，就送牠的蛋',
    muqin: '母親節活動限定：答對 50 題就送牠的蛋，孵出來有「謝謝媽媽」小卡',
    duanwu: '端午活動限定：龍舟划 50 格（答對 50 題）就送牠的蛋',
    fuqin: '父親節活動限定：答對 50 題，玩過的每本書都答對 5 題，就送牠的蛋',
    zhongqiu: '中秋活動限定：答對 50 題、月亮變圓就送牠的蛋',
    jiaoshi: '教師節活動限定：答對 50 題就送牠的蛋，錯題複習答對算 2 題',
    wansheng: '萬聖節活動限定：收集 50 顆糖果（答對 50 題）就送牠的蛋',
  };
  if (UI && UI.render && UI.render.cards) {
    const cards0 = UI.render.cards;
    UI.render.cards = () => {
      checkArt();
      cards0();
      const c = child(); if (!c) return;
      document.querySelectorAll('#screen-cards .collection .card.unknown').forEach((el) => {
        const img = el.querySelector('img'), src = img ? img.getAttribute('src') || '' : '';
        for (const ev of EVENTS) {
          const art = DK.CARDS[ev.card].art;
          if (!c.cards[ev.card] && (new RegExp(art + '\\.png').test(src) || src === DK.Art.url(art))) { const p = el.querySelector('p'); if (p) p.textContent = HOW[ev.id]; }
        }
      });
    };
  }
  if (typeof setTimeout === 'function') setTimeout(checkArt, 0);
  // 測試用：選假裝今天是哪一天
  const fakeSel = () => {
    let s = document.getElementById('xmasFake');
    if (!s) {
      s = document.createElement('select'); s.id = 'xmasFake';
      s.innerHTML = '<option value="">測試：用今天的日期</option>' + FAKE_DAYS.map((d) => d.length === 10
        ? `<option value="${d}">測試：假裝今天是 ${d.slice(0, 4)}/${Number(d.slice(5, 7))}/${Number(d.slice(8))}（${FAKE_NAME[d]}）</option>`
        : `<option value="${d}">測試：假裝今天是 ${Number(d.slice(0, 2))}/${Number(d.slice(3))}</option>`).join('');
      s.onchange = () => {
        try { localStorage.removeItem('xmasFakeDay'); if (s.value) localStorage.setItem(FAKE_KEY, s.value); else localStorage.removeItem(FAKE_KEY); } catch (e) { /* 不能存就算了 */ }
        if (UI && UI.cur === 'map' && UI.render.map) UI.render.map();
      };
      document.body.appendChild(s);
    }
    s.value = fakeMD();
  };
  if (document.body) fakeSel(); else document.addEventListener('DOMContentLoaded', fakeSel);
})(window.DK);
