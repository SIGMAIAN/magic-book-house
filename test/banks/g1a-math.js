// (由 qbank-tools/src/一上/grade1a-math.js 複製，不要手改)
// 一年級上學期數學題庫（題目產生器）— 測試版用，正式版不載入
// 對照 108 課綱第一學習階段數學「學習內容」，不分出版社。題目由程式隨機產生。Claude 撰寫，待校對。
// 每個主題分三級：1 基礎、2 熟練、3 挑戰。每個產生器回傳一題：
// { skill, prompt, type:'num'|'choice', answer, options?, unit?, visual?(HTML/SVG), visualText?(給校對看的圖示文字), hint, speak? }
// 一年級的題目會自動唸出來，所以有算式符號的題目都另外寫 speak（唸法）。
(function (DK) {
  const R = DK.rand, P = DK.pick;
  const pickType = (list) => P(list)();
  const choiceOf = (answer, gen) => DK.distractors(answer, gen, 3);
  const EMO = ['🍎', '🍓', '🐟', '⭐', '🌸', '🍬', '🐥', '🎈', '🍪', '🐞'];
  const EMO_NAME = { '🍎': '蘋果', '🍓': '草莓', '🐟': '小魚', '⭐': '星星', '🌸': '花', '🍬': '糖果', '🐥': '小雞', '🎈': '氣球', '🍪': '餅乾', '🐞': '瓢蟲' };
  const EMO_UNIT = { '🍎': '個', '🍓': '顆', '🐟': '條', '⭐': '顆', '🌸': '朵', '🍬': '顆', '🐥': '隻', '🎈': '個', '🍪': '片', '🐞': '隻' };
  const names = ['小兔', '小熊', '小貓', '小狗', '小鹿'];
  const ZD = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  const zh = (n) => (n <= 10 ? ZD[n] : n < 20 ? '十' + (n % 10 ? ZD[n % 10] : '') : ZD[Math.floor(n / 10)] + '十' + (n % 10 ? ZD[n % 10] : ''));

  // ---------- 圖示 ----------
  const V = {};
  const box = (inner, extra = '') => `<div style="font-size:30px;line-height:1.3;letter-spacing:2px;text-align:center;max-width:440px;${extra}">${inner}</div>`;
  // 一排東西，5 個一組，數起來比較容易
  const groups5 = (n, e) => { const out = []; for (let i = 0; i < n; i += 5) out.push(e.repeat(Math.min(5, n - i))); return out.join('&nbsp;&nbsp;'); };
  V.emo = (n, e) => box(groups5(n, e));
  V.two = (a, ea, b, eb) => box(`<div>${groups5(a, ea)}</div><div>${groups5(b, eb)}</div>`);
  // 十格框：上下兩排各 5 格
  V.ten = (n, color = '#ef476f') => {
    let s = '';
    for (let i = 0; i < 10; i++) {
      const x = 6 + (i % 5) * 44, y = 6 + Math.floor(i / 5) * 44;
      s += `<rect x="${x}" y="${y}" width="44" height="44" fill="#fffaf0" stroke="#5a3825" stroke-width="2"/>`;
      if (i < n) s += `<circle cx="${x + 22}" cy="${y + 22}" r="15" fill="${color}"/>`;
    }
    return `<svg viewBox="0 0 232 100" class="qv" style="max-width:240px">${s}</svg>`;
  };
  // 十條和一個：一條 10 個方塊，加上單獨的小方塊
  V.tens = (t, o) => {
    let s = '', x = 6;
    for (let i = 0; i < t; i++) { for (let j = 0; j < 10; j++) s += `<rect x="${x}" y="${6 + j * 12}" width="14" height="12" fill="#9ad0f5" stroke="#3a86c8" stroke-width="1.5"/>`; x += 22; }
    x += 8;
    for (let j = 0; j < o; j++) s += `<rect x="${x + (j % 5) * 18}" y="${114 - Math.floor(j / 5) * 18 - 12}" width="14" height="12" fill="#ffd166" stroke="#c9a227" stroke-width="1.5"/>`;
    const W = x + (o ? 96 : 0) + 6;
    return `<svg viewBox="0 0 ${W} 132" class="qv" style="max-width:${Math.min(W * 1.4, 420)}px">${s}</svg>`;
  };
  // 形狀
  const SHAPE = {
    圓形: (c) => `<circle cx="40" cy="40" r="30" fill="${c}" stroke="#5a3825" stroke-width="3"/>`,
    三角形: (c) => `<polygon points="40,8 74,70 6,70" fill="${c}" stroke="#5a3825" stroke-width="3"/>`,
    正方形: (c) => `<rect x="10" y="10" width="60" height="60" fill="${c}" stroke="#5a3825" stroke-width="3"/>`,
    長方形: (c) => `<rect x="2" y="20" width="76" height="40" fill="${c}" stroke="#5a3825" stroke-width="3"/>`,
  };
  const COLORS = ['#ffb3c6', '#a0e7d8', '#ffd166', '#9ad0f5', '#c9b6ff'];
  V.shape = (name, c = P(COLORS)) => `<svg viewBox="0 0 80 80" class="qv" style="max-width:120px">${SHAPE[name](c)}</svg>`;
  V.shapes = (list) => `<svg viewBox="0 0 ${list.length * 90} 80" class="qv" style="max-width:${list.length * 100}px">${list.map((n, i) => `<g transform="translate(${i * 90 + 5},0)">${SHAPE[n](COLORS[i % COLORS.length])}</g>`).join('')}</svg>`;
  // 排隊：從左邊數過來
  V.line = (list) => box(list.join(' '), 'font-size:34px;letter-spacing:6px');

  const T = {};

  // ==================== 10 以內的數 ====================
  T.num10 = {
    name: '10 以內的數', code: 'N-1-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const n = R(1, 10), e = P(EMO); return { skill: 'count', prompt: `數一數，有幾${EMO_UNIT[e]}${EMO_NAME[e]}？`, type: 'num', unit: EMO_UNIT[e], answer: n, visual: V.emo(n, e), visualText: `${n} 個 ${e}`, hint: n < 5 ? '一個一個點著數，數過的不要再數。' : '一個一個點著數，數過的不要再數。5 個一組數起來比較快。' }; },
        () => { const n = R(1, 10); return { skill: 'tenframe', prompt: '十格框裡有幾個圓點？', type: 'num', unit: '個', answer: n, visual: V.ten(n), visualText: `十格框 ${n} 點`, hint: n < 5 ? '一個一個點著數，數過的不要再數。' : '上面一排是 5 個，再數下面一排。' }; },
        () => { const n = R(0, 10), ans = zh(n); return { skill: 'zh', prompt: `${n} 的國字怎麼寫？`, type: 'choice', answer: ans, options: choiceOf(ans, () => zh(DK.clamp(n + P([-2, -1, 1, 2]), 0, 10))), hint: `${n} 寫成國字是「${ans}」。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const n = R(1, 9); return { skill: 'next', prompt: `${n} 的下一個數是多少？`, type: 'num', answer: n + 1, hint: `數數時 ${n} 後面是 ${n + 1}，比 ${n} 多 1。` }; },
        () => { const n = R(1, 10); return { skill: 'prev', prompt: `${n} 的前一個數是多少？`, type: 'num', answer: n - 1, hint: `數數時 ${n} 前面是 ${n - 1}，比 ${n} 少 1。` }; },
        () => { const n = R(1, 9), k = 10 - n; return { skill: 'fill10', prompt: `十格框裡有 ${n} 個圓點，還要幾個才會滿 10？`, type: 'num', unit: '個', answer: k, visual: V.ten(n), visualText: `十格框 ${n} 點`, hint: `數一數空的格子，有 ${k} 格。${n} 和 ${k} 合起來是 10。` }; },
      ]);
      return pickType([
        () => { const a = R(0, 6), seq = [a, a + 1, a + 2, a + 3, a + 4], hole = R(1, 3), ans = seq[hole]; const shown = seq.map((v, i) => (i === hole ? '（　）' : v)).join('、'); return { skill: 'seq', prompt: `按照順序數：${shown}，（　）裡是多少？`, speak: `按照順序數，空格裡是多少？`, type: 'num', answer: ans, hint: '一個一個往上數，每次多 1。' }; },
        () => { const a = R(2, 5), seq = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].slice(10 - a - 4, 10 - a + 1).slice(0, 5); const hole = R(1, 3), ans = seq[hole]; const shown = seq.map((v, i) => (i === hole ? '（　）' : v)).join('、'); return { skill: 'seqDown', prompt: `倒著數：${shown}，（　）裡是多少？`, speak: '倒著數，空格裡是多少？', type: 'num', answer: ans, hint: '倒著數，每次少 1。' }; },
        () => { const n = R(2, 9); return { skill: 'between', prompt: `比 ${n - 1} 大、比 ${n + 1} 小的數是多少？`, type: 'num', answer: n, hint: `${n - 1} 和 ${n + 1} 中間只有 ${n}。` }; },
      ]);
    },
  };

  // ==================== 比多少 ====================
  T.compare = {
    name: '比多少', code: 'N-1-1、R-1-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { let a = R(2, 9), b = R(2, 9); while (b === a) b = R(2, 9); const ea = P(EMO); let eb = P(EMO); while (eb === ea) eb = P(EMO); const ans = a > b ? EMO_NAME[ea] : EMO_NAME[eb]; return { skill: 'more', prompt: `${EMO_NAME[ea]}和${EMO_NAME[eb]}，哪一種比較多？`, type: 'choice', answer: ans, options: [EMO_NAME[ea], EMO_NAME[eb]], visual: V.two(a, ea, b, eb), visualText: `${a} 個 ${ea}、${b} 個 ${eb}`, hint: `${EMO_NAME[ea]}有 ${a} 個，${EMO_NAME[eb]}有 ${b} 個，${Math.max(a, b)} 比較多。` }; },
        () => { let a = R(0, 10), b = R(0, 10); while (b === a) b = R(0, 10); const big = Math.max(a, b); return { skill: 'bigger', prompt: `${a} 和 ${b}，哪一個比較大？`, type: 'choice', answer: big, options: [a, b].map(String), hint: '數數時越後面的數越大。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(0, 10), b = R(0, 10), ans = a > b ? '>' : a < b ? '<' : '='; return { skill: 'sym', prompt: `${a}（　）${b}，要填大於、小於還是等於？`, speak: `${a} 和 ${b}，要填大於、小於還是等於？`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: '大的那邊開口：「>」是大於，「<」是小於，一樣大用「=」。' }; },
        () => { let a = R(3, 9), b = R(1, 8); while (b >= a) b = R(1, 8); const e = P(EMO); return { skill: 'howMany', prompt: `${names[0]}有 ${a} ${EMO_UNIT[e]}${EMO_NAME[e]}，${names[1]}有 ${b} ${EMO_UNIT[e]}。${names[0]}比${names[1]}多幾${EMO_UNIT[e]}？`, type: 'num', unit: EMO_UNIT[e], answer: a - b, visual: V.two(a, e, b, e), visualText: `${a} 個和 ${b} 個 ${e}`, hint: `一個對一個排好，多出來的有 ${a - b} 個。` }; },
      ]);
      return pickType([
        () => { const nums = DK.shuffle([R(0, 3), R(4, 6), R(7, 10)]); const ans = Math.max(...nums); return { skill: 'max3', prompt: `${nums.join('、')} 裡，最大的是哪一個？`, type: 'choice', answer: ans, options: nums.map(String), hint: '一個一個比，數數越後面的越大。' }; },
        () => { const nums = DK.shuffle([R(0, 3), R(4, 6), R(7, 10)]); const ans = Math.min(...nums); return { skill: 'min3', prompt: `${nums.join('、')} 裡，最小的是哪一個？`, type: 'choice', answer: ans, options: nums.map(String), hint: '數數越前面的越小。' }; },
        () => { const n = R(3, 9), ans = String(n - 1), opts = choiceOf(ans, () => String(DK.clamp(n + P([0, 1, 2, -2]), 0, 10))); return { skill: 'less1', prompt: `哪一個數比 ${n} 小 1？`, type: 'choice', answer: ans, options: opts, hint: `比 ${n} 小 1，就是 ${n} 的前一個數。` }; },
      ]);
    },
  };

  // ==================== 合成和分解 ====================
  T.split = {
    name: '合成和分解', code: 'N-1-3',
    gen(tier) {
      const max = tier === 1 ? 5 : tier === 2 ? 8 : 10;
      return pickType([
        () => { const n = R(2, max), a = R(1, n - 1); return { skill: 'part', prompt: `${n} 可以分成 ${a} 和多少？`, type: 'num', answer: n - a, hint: `${a} 再加 ${n - a} 就是 ${n}。` }; },
        () => { const a = R(1, max - 1), b = R(1, max - a); return { skill: 'whole', prompt: `${a} 和 ${b} 合起來是多少？`, type: 'num', answer: a + b, hint: `從 ${a} 往後數 ${b} 個：${a + b}。` }; },
        () => { const n = R(3, max), a = R(1, n - 1), e = P(EMO), b = n - a; return { skill: 'hidden', prompt: `一共有 ${n} ${EMO_UNIT[e]}${EMO_NAME[e]}，看得到 ${a} ${EMO_UNIT[e]}，藏起來幾${EMO_UNIT[e]}？`, type: 'num', unit: EMO_UNIT[e], answer: b, visual: V.emo(a, e), visualText: `看得到 ${a} 個 ${e}`, hint: `${a} 和幾合起來是 ${n}？是 ${b}。` }; },
        ...(tier === 3 ? [() => { const n = R(6, 10), a = R(1, n - 1), ans = `${a} 和 ${n - a}`; const opts = choiceOf(ans, () => { const x = R(1, n - 1), y = DK.clamp(n - x + P([-1, 1]), 0, 10); return `${x} 和 ${y}`; }); return { skill: 'pair', prompt: `哪一組合起來是 ${n}？`, type: 'choice', answer: ans, options: opts, hint: '把兩個數合起來算一算，看是不是剛好等於這個數。' }; }] : []),
      ]);
    },
  };

  // ==================== 第幾個和位置 ====================
  T.position = {
    name: '第幾個和位置', code: 'N-1-1',
    gen(tier) {
      const ANIM = ['🐶', '🐱', '🐰', '🐻', '🐸', '🐷', '🐵'];
      const AN = { '🐶': '小狗', '🐱': '小貓', '🐰': '兔子', '🐻': '小熊', '🐸': '青蛙', '🐷': '小豬', '🐵': '猴子' };
      const n = tier === 1 ? 4 : tier === 2 ? 5 : 6;
      const row = DK.shuffle(ANIM).slice(0, n);
      return pickType([
        () => { const k = R(1, n); const ans = AN[row[k - 1]]; return { skill: 'nth', sigKey: row.join(''), prompt: `從左邊數過來，第 ${k} 個是誰？`, type: 'choice', answer: ans, options: choiceOf(ans, () => AN[P(row)]), visual: V.line(row), visualText: row.join(' '), hint: '從左邊開始，一個一個數：第 1、第 2、第 3……' }; },
        () => { const k = R(1, n), who = row[k - 1]; return { skill: 'which', sigKey: row.join(''), prompt: `從左邊數過來，${AN[who]}排第幾個？`, type: 'num', answer: k, visual: V.line(row), visualText: row.join(' '), hint: `從左邊開始數，數到${AN[who]}是第 ${k} 個。` }; },
        ...(tier >= 2 ? [() => { const k = R(1, n), who = row[k - 1], fromR = n - k + 1; return { skill: 'right', sigKey: row.join(''), prompt: `從右邊數過來，${AN[who]}排第幾個？`, type: 'num', answer: fromR, visual: V.line(row), visualText: row.join(' '), hint: `這次從右邊開始數，數到${AN[who]}是第 ${fromR} 個。` }; }] : []),
        ...(tier === 3 ? [() => { const k = R(2, n - 1), who = row[k - 1], ans = AN[row[k]]; return { skill: 'rightOf', sigKey: row.join(''), prompt: `${AN[who]}的右邊緊緊挨著的是誰？`, type: 'choice', answer: ans, options: choiceOf(ans, () => AN[P(row)]), visual: V.line(row), visualText: row.join(' '), hint: `先找到${AN[who]}，再看它右手邊的那一個。` }; }] : []),
      ]);
    },
  };

  // ==================== 10 以內的加法 ====================
  T.add10 = {
    name: '10 以內的加法', code: 'N-1-2、N-1-3、R-1-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(1, 5), b = R(1, 5 - Math.min(a, 4)), e = P(EMO); return { skill: 'picAdd', prompt: `${a} ${EMO_UNIT[e]}${EMO_NAME[e]}，再來 ${b} ${EMO_UNIT[e]}，一共有幾${EMO_UNIT[e]}？`, type: 'num', unit: EMO_UNIT[e], answer: a + b, visual: V.two(a, e, b, e), visualText: `${a} 個和 ${b} 個 ${e}`, hint: `${a} 再往後數 ${b} 個，就是 ${a + b}。` }; },
        () => { const a = R(1, 5), b = R(0, 5); return { skill: 'eq', prompt: `${a} + ${b} = ？`, speak: `${a} 加 ${b} 等於多少？`, type: 'num', answer: a + b, hint: b === 0 ? '加 0 就是沒有多，答案不變。' : `從 ${a} 往後數 ${b} 個。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(2, 8), b = R(1, 10 - a); return { skill: 'eq', prompt: `${a} + ${b} = ？`, speak: `${a} 加 ${b} 等於多少？`, type: 'num', answer: a + b, hint: `從大的數 ${Math.max(a, b)} 往後數 ${Math.min(a, b)} 個。` }; },
        () => { const a = R(1, 7), b = R(1, 10 - a), [x, y] = DK.shuffle(names).slice(0, 2); return { skill: 'story', prompt: `${x}有 ${a} 顆糖，${y}又給他 ${b} 顆，${x}現在有幾顆？`, type: 'num', unit: '顆', answer: a + b, hint: `又給他，是變多，用加法：${a} + ${b} = ${a + b}。` }; },
      ]);
      return pickType([
        () => { const a = R(1, 8), b = R(1, 10 - a); return { skill: 'missing', prompt: `${a} + （　）= ${a + b}，（　）裡是多少？`, speak: `${a} 加多少等於 ${a + b}？`, type: 'num', answer: b, hint: `從 ${a} 往後數到 ${a + b}，數了 ${b} 個。` }; },
        () => { const a = R(1, 8), b = R(1, 10 - a), ans = `${a} + ${b}`; const opts = choiceOf(ans, () => { const x = R(1, 8), y = R(1, 10 - x); return x + y !== a + b ? `${x} + ${y}` : null; }); return { skill: 'which', prompt: `哪一個算式的答案是 ${a + b}？`, type: 'choice', answer: ans, options: opts, hint: '把每個算式算一算，找出等於這個數的。' }; },
        () => { const a = R(2, 6), b = R(1, 9 - a), c = R(1, 10 - a - b); return { skill: 'three', prompt: `${a} + ${b} + ${c} = ？`, speak: `${a} 加 ${b} 加 ${c} 等於多少？`, type: 'num', answer: a + b + c, hint: `先算 ${a} + ${b} = ${a + b}，再加 ${c}。` }; },
      ]);
    },
  };

  // ==================== 10 以內的減法 ====================
  T.sub10 = {
    name: '10 以內的減法', code: 'N-1-2、N-1-3、R-1-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(3, 6), b = R(1, a - 1), e = P(EMO); return { skill: 'picSub', prompt: `有 ${a} ${EMO_UNIT[e]}${EMO_NAME[e]}，拿走 ${b} ${EMO_UNIT[e]}，還剩幾${EMO_UNIT[e]}？`, type: 'num', unit: EMO_UNIT[e], answer: a - b, visual: V.emo(a, e), visualText: `${a} 個 ${e}`, hint: `把 ${b} 個遮起來，數剩下的：${a - b}。` }; },
        () => { const a = R(2, 6), b = R(0, a); return { skill: 'eq', prompt: `${a} − ${b} = ？`, speak: `${a} 減 ${b} 等於多少？`, type: 'num', answer: a - b, hint: b === 0 ? '減 0 就是沒有拿走，答案不變。' : `從 ${a} 往前數 ${b} 個。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(4, 10), b = R(1, a - 1); return { skill: 'eq', prompt: `${a} − ${b} = ？`, speak: `${a} 減 ${b} 等於多少？`, type: 'num', answer: a - b, hint: `想一想：${b} 加多少會是 ${a}？是 ${a - b}。` }; },
        () => { const a = R(4, 10), b = R(1, a - 1), x = P(names); return { skill: 'story', prompt: `${x}有 ${a} 顆氣球，飛走了 ${b} 顆，還剩幾顆？`, type: 'num', unit: '顆', answer: a - b, hint: `飛走是變少，用減法：${a} − ${b} = ${a - b}。` }; },
      ]);
      return pickType([
        () => { const a = R(4, 10), b = R(1, a - 1); return { skill: 'missing', prompt: `${a} − （　）= ${a - b}，（　）裡是多少？`, speak: `${a} 減多少等於 ${a - b}？`, type: 'num', answer: b, hint: `從 ${a} 往前數到 ${a - b}，數了 ${b} 個。` }; },
        () => { const a = R(5, 10), b = R(1, a - 1), [x, y] = DK.shuffle(names).slice(0, 2); return { skill: 'diff', prompt: `${x}有 ${a} 張貼紙，${y}有 ${b} 張。${x}比${y}多幾張？`, type: 'num', unit: '張', answer: a - b, hint: `比多幾張，用減法：${a} − ${b} = ${a - b}。` }; },
        () => { const a = R(3, 9), b = R(1, a - 1), c = a - b, ans = `${a} − ${b}`; const opts = choiceOf(ans, () => { const x = R(2, 10), y = R(1, x - 1); return x - y !== c ? `${x} − ${y}` : null; }); return { skill: 'which', prompt: `哪一個算式的答案是 ${c}？`, type: 'choice', answer: ans, options: opts, hint: '把每個算式算一算，找出等於這個數的。' }; },
      ]);
    },
  };

  // ==================== 認識形狀 ====================
  T.shapes = {
    name: '認識形狀', code: 'S-1-2',
    gen(tier) {
      const NAMES = ['圓形', '三角形', '正方形', '長方形'];
      const REAL = { 圓形: ['🍪 餅乾', '🕒 時鐘的鐘面', '🪙 硬幣'], 長方形: ['🚪 門', '📱 手機', '📘 書本的封面'], 三角形: ['🍙 三角飯糰', '🔺 交通三角錐的側面'], 正方形: ['🧇 方形鬆餅', '🎲 骰子的一面'] };
      if (tier === 1) return pickType([
        () => { const n = P(NAMES); return { skill: 'name', sigKey: n, prompt: '這是什麼形狀？', type: 'choice', answer: n, options: DK.shuffle(NAMES.slice()), visual: V.shape(n), visualText: n, hint: { 圓形: '圓圓的，沒有角。', 三角形: '有 3 個角、3 條邊。', 正方形: '有 4 個角，4 條邊一樣長。', 長方形: '有 4 個角，兩條長邊、兩條短邊。' }[n] }; },
        () => { const n = P(['三角形', '正方形', '長方形']), ans = n === '三角形' ? 3 : 4; return { skill: 'corners', prompt: `${n}有幾個角？`, type: 'num', unit: '個', answer: ans, visual: V.shape(n), visualText: n, hint: `用手指點一點每一個角，${n}有 ${ans} 個角。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const n = P(Object.keys(REAL)), item = P(REAL[n]); return { skill: 'real', sigKey: item, prompt: `「${item.slice(item.indexOf(' ') + 1)}」最像什麼形狀？`, type: 'choice', answer: n, options: DK.shuffle(NAMES.slice()), visualText: item, visual: box(item.split(' ')[0], 'font-size:64px'), hint: `想想${item.slice(item.indexOf(' ') + 1)}的樣子：${n}。` }; },
        () => { const n = P(['圓形', '三角形', '正方形', '長方形']), ans = n === '圓形' ? 0 : n === '三角形' ? 3 : 4; return { skill: 'sides', prompt: `${n}有幾條直直的邊？`, type: 'num', unit: '條', answer: ans, visual: V.shape(n), visualText: n, hint: n === '圓形' ? '圓形是彎彎的，沒有直直的邊，所以是 0。' : `沿著邊摸一圈，${n}有 ${ans} 條邊。` }; },
      ]);
      return pickType([
        () => { const list = []; const want = P(NAMES); const k = R(2, 4); for (let i = 0; i < k; i++) list.push(want); while (list.length < 6) { const o = P(NAMES); if (o !== want) list.push(o); } const sh = DK.shuffle(list); return { skill: 'countShape', sigKey: sh.join(','), prompt: `下面有幾個${want}？`, type: 'num', unit: '個', answer: k, visual: V.shapes(sh), visualText: sh.join('、'), hint: `只數${want}，數過的用手指點一下。` }; },
        () => { const ans = '球'; return { skill: 'roll', prompt: '哪一樣東西最容易滾來滾去？', type: 'choice', answer: ans, options: DK.shuffle(['球', '書本', '積木', '盒子']), hint: '圓圓的球沒有角，放在地上一推就會滾。' }; },
        () => { const ans = '三角形'; return { skill: 'fold', prompt: '一張正方形的紙，從一個角摺到對面的角，會變成什麼形狀？', type: 'choice', answer: ans, options: DK.shuffle(['三角形', '圓形', '正方形', '長方形']), hint: '從一個角摺到對面的角，會變成三角形。' }; },
      ]);
    },
  };

  // ==================== 30 以內的數 ====================
  T.num30 = {
    name: '30 以內的數', code: 'N-1-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const t = R(1, 2), o = R(0, 9), n = t * 10 + o; return { skill: 'blocks', prompt: '這些方塊一共有幾個？（一條是 10 個）', type: 'num', unit: '個', answer: n, visual: V.tens(t, o), visualText: `${t} 條十、${o} 個一`, hint: `${t} 條是 ${t * 10}，再加 ${o} 個是 ${n}。` }; },
        () => { const n = R(11, 29); return { skill: 'next', prompt: `${n} 的下一個數是多少？`, type: 'num', answer: n + 1, hint: `比 ${n} 多 1 是 ${n + 1}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const t = R(1, 2), o = R(0, 9), n = t * 10 + o; return { skill: 'compose', prompt: `${t} 個十和 ${o} 個一合起來是多少？`, type: 'num', answer: n, hint: `十位寫 ${t}，個位寫 ${o}。` }; },
        () => { const n = R(11, 29), which = P(['十', '個']), ans = which === '十' ? Math.floor(n / 10) : n % 10; return { skill: 'digit', prompt: `${n} 的${which}位是多少？`, type: 'num', answer: ans, hint: `${n} 左邊的 ${Math.floor(n / 10)} 在十位，右邊的 ${n % 10} 在個位。` }; },
        () => { const n = R(11, 30), ans = zh(n); return { skill: 'zh', prompt: `${n} 的國字怎麼寫？`, type: 'choice', answer: ans, options: choiceOf(ans, () => zh(DK.clamp(n + P([-10, -1, 1, 9, 10]), 11, 30))), hint: `${n} 寫成國字是「${ans}」。` }; },
      ]);
      return pickType([
        () => { let a = R(11, 30), b = R(11, 30); while (b === a) b = R(11, 30); const ans = a > b ? '>' : '<'; return { skill: 'sym', prompt: `${a}（　）${b}，要填大於、小於還是等於？`, speak: `${a} 和 ${b}，要填大於、小於還是等於？`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: Math.floor(a / 10) !== Math.floor(b / 10) ? '先比十位，十位大的就比較大。' : '十位一樣，再比個位。' }; },
        () => { const step = P([2, 5]), start = step === 2 ? P([2, 4, 6, 10, 12]) : 5, seq = [0, 1, 2, 3, 4].map((i) => start + i * step), hole = R(1, 3), ans = seq[hole]; const shown = seq.map((v, i) => (i === hole ? '（　）' : v)).join('、'); return { skill: 'skip', prompt: `${step} 個 ${step} 個數：${shown}，（　）裡是多少？`, speak: `${step} 個 ${step} 個數，空格裡是多少？`, type: 'num', answer: ans, hint: `每次多 ${step}。` }; },
        () => { const n = R(12, 28); return { skill: 'between', prompt: `比 ${n - 1} 大、比 ${n + 1} 小的數是多少？`, type: 'num', answer: n, hint: `${n - 1} 和 ${n + 1} 中間是 ${n}。` }; },
      ]);
    },
  };

  // ---------- 對外介面 ----------
  const make = (topic, tier) => {
    const t = T[topic];
    const q = t.gen(DK.clamp(tier, 1, 3));
    q.topic = topic; q.tier = tier; q.element = 'math'; q.id = DK.uid();
    if (q.type === 'choice') { q.answer = String(q.answer); q.options = q.options.map(String); }
    q.sig = `${topic}|${q.prompt}|${q.answer}${q.sigKey ? '|' + q.sigKey : ''}`;
    q.skill = q.skill || 'main';
    return q;
  };
  Object.values(T).forEach((t) => (t.subject = 'math'));
  DK.QB = DK.QB || {};
  DK.QB.math_1a = { topics: T, make, grade: 1, semester: '上', subject: 'math' };
})(window.DK);

// 測試版：主題代號加上 g1a-，才不會和二年級的主題代號（clock、length、shapes…）重複
(function (DK) {
  const m = DK.QB.math_1a, T2 = {}, make = m.make;
  Object.keys(m.topics).forEach((k) => (T2['g1a-' + k] = m.topics[k]));
  m.topics = T2;
  m.make = (topic, tier) => { const q = make(topic.replace(/^g1a-/, ''), tier); q.sig = topic + q.sig.slice(q.topic.length); q.topic = topic; return q; };
})(window.DK);
