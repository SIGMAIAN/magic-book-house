// (由 qbank-tools/src/一下/grade1b-math.js 複製，不要手改)
// 一年級下學期數學題庫（題目產生器）— 測試版用，正式版不載入
// 對照 108 課綱第一學習階段數學「學習內容」，不分出版社。題目由程式隨機產生。Claude 撰寫，待校對。
// 每個主題分三級：1 基礎、2 熟練、3 挑戰。每個產生器回傳一題：
// { skill, prompt, type:'num'|'choice', answer, options?, unit?, visual?(HTML/SVG), visualText?(給校對看的圖示文字), hint, speak? }
// 一年級的題目會自動唸出來，所以有算式符號的題目都另外寫 speak（唸法）。
(function (DK) {
  const R = DK.rand, P = DK.pick;
  const pickType = (list) => P(list)();
  const choiceOf = (answer, gen) => DK.distractors(answer, gen, 3);
  const names = ['小兔', '小熊', '小貓', '小狗', '小鹿'];
  const ZD = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const zh = (n) => {
    if (n === 100) return '一百';
    const t = Math.floor(n / 10), o = n % 10;
    if (!t) return ZD[o];
    return (t === 1 ? '' : ZD[t]) + '十' + (o ? ZD[o] : '');
  };

  // ---------- 圖示 ----------
  const V = {};
  const box = (inner, extra = '') => `<div style="font-size:30px;line-height:1.3;letter-spacing:2px;text-align:center;max-width:440px;${extra}">${inner}</div>`;
  // 十條和一個
  V.tens = (t, o) => {
    let s = '', x = 6;
    for (let i = 0; i < t; i++) { for (let j = 0; j < 10; j++) s += `<rect x="${x}" y="${6 + j * 12}" width="14" height="12" fill="#9ad0f5" stroke="#3a86c8" stroke-width="1.5"/>`; x += 22; }
    x += 8;
    for (let j = 0; j < o; j++) s += `<rect x="${x + (j % 5) * 18}" y="${114 - Math.floor(j / 5) * 18 - 12}" width="14" height="12" fill="#ffd166" stroke="#c9a227" stroke-width="1.5"/>`;
    const W = x + (o ? 96 : 0) + 6;
    return `<svg viewBox="0 0 ${W} 132" class="qv" style="max-width:${Math.min(W * 1.4, 480)}px">${s}</svg>`;
  };
  // 時鐘（整點、半點）
  V.clock = (h, m) => {
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    let nums = '', ticks = '';
    for (let i = 1; i <= 12; i++) {
      const a = (i * 30 - 90) * Math.PI / 180;
      nums += `<text x="${(60 + Math.cos(a) * 40).toFixed(1)}" y="${(60 + Math.sin(a) * 40 + 5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#5a3825">${i}</text>`;
    }
    for (let i = 0; i < 60; i += 5) {
      const a = (i * 6 - 90) * Math.PI / 180;
      ticks += `<line x1="${(60 + Math.cos(a) * 48).toFixed(1)}" y1="${(60 + Math.sin(a) * 48).toFixed(1)}" x2="${(60 + Math.cos(a) * 54).toFixed(1)}" y2="${(60 + Math.sin(a) * 54).toFixed(1)}" stroke="#5a3825" stroke-width="2"/>`;
    }
    return `<svg viewBox="0 0 120 120" class="qv" style="max-width:170px"><circle cx="60" cy="60" r="57" fill="#fff" stroke="#ff8fab" stroke-width="5"/>${ticks}${nums}<line x1="60" y1="60" x2="60" y2="34" stroke="#d6577a" stroke-width="5" stroke-linecap="round" transform="rotate(${ha} 60 60)"/><line x1="60" y1="60" x2="60" y2="16" stroke="#3a86c8" stroke-width="3" stroke-linecap="round" transform="rotate(${ma} 60 60)"/><circle cx="60" cy="60" r="4" fill="#5a3825"/></svg>`;
  };
  // 錢幣：1 元、5 元、10 元、50 元
  V.coins = (list) => {
    let x = 6, parts = [];
    list.forEach(({ v, n }) => {
      for (let i = 0; i < n; i++) {
        const r = v === 50 ? 22 : v === 10 ? 19 : v === 5 ? 16 : 13;
        parts.push(`<g transform="translate(${x + r},35)"><circle r="${r}" fill="${v === 1 ? '#e0a96d' : v === 50 ? '#f2d16b' : '#d9d9d9'}" stroke="${v === 1 ? '#a8692b' : v === 50 ? '#b8901c' : '#8f8f8f'}" stroke-width="2"/><text y="5" text-anchor="middle" font-size="${r > 15 ? 13 : 11}" font-weight="700" fill="#444">${v}</text></g>`);
        x += r * 2 + 6;
      }
      x += 8;
    });
    return `<svg viewBox="0 0 ${x + 4} 70" class="qv" style="max-width:${Math.min(x + 4, 560)}px">${parts.join('')}</svg>`;
  };
  const coinText = (list) => list.filter((c) => c.n).map((c) => `${c.v} 元 ${c.n} 個`).join('、');
  // 長條比長短：甲、乙兩條，left=true 時左邊對齊
  V.bars = (a, b, aligned = true) => {
    const u = 22, offB = aligned ? 0 : R(1, 2) * u;
    const bar = (y, len, off, c, lab) => `<text x="4" y="${y + 18}" font-size="16" font-weight="700" fill="#5a3825">${lab}</text><rect x="${30 + off}" y="${y}" width="${len * u}" height="24" rx="5" fill="${c}" stroke="#5a3825" stroke-width="2"/>`;
    const W = 40 + Math.max(a * u, b * u + offB);
    return `<svg viewBox="0 0 ${W} 70" class="qv" style="max-width:${Math.min(W * 1.3, 520)}px">${bar(6, a, 0, '#ffb3c6', '甲')}${bar(40, b, offB, '#a0e7d8', '乙')}</svg>`;
  };
  // 用方塊量長度
  V.cubes = (n, item) => box(`<div>${item}</div><div style="font-size:24px">${'🟨'.repeat(n)}</div>`);
  // 統計表
  V.table = (rows, unit) => `<table class="qtable"><tr>${rows.map((r) => `<th>${r[0]}</th>`).join('')}</tr><tr>${rows.map((r) => `<td>${r[1]}${unit}</td>`).join('')}</tr></table>`;

  const T = {};

  // ==================== 100 以內的數 ====================
  T.num100 = {
    name: '100 以內的數', code: 'N-1-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const t = R(2, 9), o = R(0, 9), n = t * 10 + o; return { skill: 'blocks', prompt: '這些方塊一共有幾個？（一條是 10 個）', type: 'num', unit: '個', answer: n, visual: V.tens(t, o), visualText: `${t} 條十、${o} 個一`, hint: `${t} 條是 ${t * 10}，再加 ${o} 個是 ${n}。` }; },
        () => { const t = R(2, 9), o = R(0, 9), n = t * 10 + o; return { skill: 'compose', prompt: `${t} 個十和 ${o} 個一合起來是多少？`, type: 'num', answer: n, hint: `十位寫 ${t}，個位寫 ${o}。` }; },
        () => { const n = R(20, 99); return { skill: 'next', prompt: `${n} 的下一個數是多少？`, type: 'num', answer: n + 1, hint: n % 10 === 9 ? `個位 9 再多 1 會變成 10，要進到十位，所以是 ${n + 1}。` : `比 ${n} 多 1 是 ${n + 1}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const n = R(21, 99), which = P(['十', '個']), ans = which === '十' ? Math.floor(n / 10) : n % 10; return { skill: 'digit', prompt: `${n} 的${which}位是多少？`, type: 'num', answer: ans, hint: `${n} 左邊的 ${Math.floor(n / 10)} 在十位，右邊的 ${n % 10} 在個位。` }; },
        () => { const n = R(21, 99), ans = zh(n); return { skill: 'zh', prompt: `${n} 的國字怎麼寫？`, type: 'choice', answer: ans, options: choiceOf(ans, () => zh(DK.clamp(n + P([-10, -1, 1, 10, 9, -9]), 21, 99))), hint: `${n} 寫成國字是「${ans}」。` }; },
        () => { let a = R(21, 99), b = R(21, 99); while (b === a) b = R(21, 99); const ans = a > b ? '>' : '<'; return { skill: 'sym', prompt: `${a}（　）${b}，要填大於還是小於？`, speak: `${a} 和 ${b}，要填大於還是小於？`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: Math.floor(a / 10) !== Math.floor(b / 10) ? '先比十位，十位大的就比較大。' : '十位一樣，再比個位。' }; },
      ]);
      return pickType([
        () => { const step = P([2, 5, 10]), start = step === 10 ? R(1, 5) : step * R(5, 12), seq = [0, 1, 2, 3, 4].map((i) => start + i * step), hole = R(1, 3), ans = seq[hole]; const shown = seq.map((v, i) => (i === hole ? '（　）' : v)).join('、'); return { skill: 'skip', prompt: `${step} 個 ${step} 個數：${shown}，（　）裡是多少？`, speak: `${step} 個 ${step} 個數，空格裡是多少？`, type: 'num', answer: ans, hint: `每次多 ${step}。` }; },
        () => { const n = R(30, 89), k = 10, more = Math.random() < 0.5, ans = more ? n + k : n - k; return { skill: 'pm10', prompt: `比 ${n} ${more ? '多' : '少'} 10 的數是多少？`, type: 'num', answer: ans, hint: `${more ? '多' : '少'} 10 就是十位${more ? '加' : '減'} 1，個位不變。` }; },
        () => { const nums = DK.shuffle([R(20, 45), R(46, 70), R(71, 99)]), big = Math.random() < 0.5, ans = big ? Math.max(...nums) : Math.min(...nums); return { skill: big ? 'max3' : 'min3', prompt: `${nums.join('、')} 裡，最${big ? '大' : '小'}的是哪一個？`, type: 'choice', answer: ans, options: nums.map(String), hint: '先比十位，十位一樣再比個位。' }; },
      ]);
    },
  };

  // 進位加法的「湊十」解說：8 + 5 → 8 + 2 = 10，再加 3
  const make10Hint = (a, b) => { const big = Math.max(a, b), sm = Math.min(a, b), need = 10 - big; return `${big} 先湊 ${need} 變成 10，${sm} 分成 ${need} 和 ${sm - need}，10 + ${sm - need} = ${a + b}。`; };
  // 退位減法的「先減到 10」解說：13 − 5 → 13 − 3 = 10，再減 2
  const back10Hint = (a, b) => { const o = a - 10; return o >= b ? `${a} − ${b}：個位 ${o} 夠減，${o} − ${b} = ${o - b}，答案是 ${a - b}。` : `${a} 先減 ${o} 變成 10，${b} 分成 ${o} 和 ${b - o}，10 − ${b - o} = ${a - b}。`; };

  // ==================== 20 以內的加法 ====================
  T.add20 = {
    name: '20 以內的加法', code: 'N-1-2、N-1-3、R-1-1',
    gen(tier) {
      const carry = () => { const a = R(2, 9); const b = R(11 - a, 9); return [a, b]; };
      if (tier === 1) return pickType([
        () => { const a = 10, b = R(1, 9); return { skill: 'ten', prompt: `10 + ${b} = ？`, speak: `10 加 ${b} 等於多少？`, type: 'num', answer: 10 + b, hint: `10 再加 ${b}，就是十幾：${10 + b}。` }; },
        () => { const a = R(11, 15), b = R(1, 19 - a > 4 ? 4 : 19 - a); return { skill: 'teenAdd', prompt: `${a} + ${b} = ？`, speak: `${a} 加 ${b} 等於多少？`, type: 'num', answer: a + b, hint: `個位 ${a % 10} + ${b} = ${a % 10 + b}，十位還是 1。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const [a, b] = carry(); return { skill: 'carry', prompt: `${a} + ${b} = ？`, speak: `${a} 加 ${b} 等於多少？`, type: 'num', answer: a + b, hint: make10Hint(a, b) }; },
        () => { const [a, b] = carry(), x = P(names); return { skill: 'story', prompt: `${x}有 ${a} 張貼紙，又得到 ${b} 張，現在一共有幾張？`, type: 'num', unit: '張', answer: a + b, hint: `又得到是變多，用加法。${make10Hint(a, b)}` }; },
      ]);
      return pickType([
        () => { const [a, b] = carry(); return { skill: 'missing', prompt: `${a} + （　）= ${a + b}，（　）裡是多少？`, speak: `${a} 加多少等於 ${a + b}？`, type: 'num', answer: b, hint: `從 ${a} 數到 10 要 ${10 - a}，再數到 ${a + b} 要 ${a + b - 10}，一共 ${b}。` }; },
        () => { const a = R(3, 7), b = R(3, 7), c = R(2, 6); return { skill: 'three', prompt: `${a} + ${b} + ${c} = ？`, speak: `${a} 加 ${b} 加 ${c} 等於多少？`, type: 'num', answer: a + b + c, hint: `先算 ${a} + ${b} = ${a + b}，再加 ${c}。` }; },
        () => { const [a, b] = carry(), ans = `${b} + ${a}`; const opts = choiceOf(ans, () => { const x = R(2, 9), y = R(2, 9); return x + y !== a + b ? `${x} + ${y}` : null; }); return { skill: 'swap', prompt: `${a} + ${b} 和哪一個算式的答案一樣？`, speak: `${a} 加 ${b}，和哪一個算式的答案一樣？`, type: 'choice', answer: ans, options: opts, hint: '兩個數交換位置相加，答案不會變。' }; },
      ]);
    },
  };

  // ==================== 20 以內的減法 ====================
  T.sub20 = {
    name: '20 以內的減法', code: 'N-1-2、N-1-3、R-1-1',
    gen(tier) {
      const borrow = () => { const a = R(11, 18), b = R(a - 9, 9); return [a, Math.max(b, a % 10 + 1)]; };
      if (tier === 1) return pickType([
        () => { const b = R(1, 9), a = 10 + b; return { skill: 'minus10', prompt: `${a} − 10 = ？`, speak: `${a} 減 10 等於多少？`, type: 'num', answer: b, hint: `${a} 是 10 和 ${b}，拿走 10 剩 ${b}。` }; },
        () => { const a = R(13, 19), b = R(1, a % 10); return { skill: 'noBorrow', prompt: `${a} − ${b} = ？`, speak: `${a} 減 ${b} 等於多少？`, type: 'num', answer: a - b, hint: back10Hint(a, b) }; },
      ]);
      if (tier === 2) return pickType([
        () => { const [a, b] = borrow(); return { skill: 'borrow', prompt: `${a} − ${b} = ？`, speak: `${a} 減 ${b} 等於多少？`, type: 'num', answer: a - b, hint: back10Hint(a, b) }; },
        () => { const [a, b] = borrow(), x = P(names); return { skill: 'story', prompt: `${x}有 ${a} 顆彈珠，送給朋友 ${b} 顆，還剩幾顆？`, type: 'num', unit: '顆', answer: a - b, hint: `送給別人是變少，用減法。${back10Hint(a, b)}` }; },
      ]);
      return pickType([
        () => { const [a, b] = borrow(); return { skill: 'missing', prompt: `${a} − （　）= ${a - b}，（　）裡是多少？`, speak: `${a} 減多少等於 ${a - b}？`, type: 'num', answer: b, hint: `想一想：${a - b} 加多少會是 ${a}？是 ${b}。` }; },
        () => { const [a, b] = borrow(), [x, y] = DK.shuffle(names).slice(0, 2); return { skill: 'diff', prompt: `${x}跳了 ${a} 下，${y}跳了 ${b} 下。${x}比${y}多跳幾下？`, type: 'num', unit: '下', answer: a - b, hint: `比多幾下，用減法：${a} − ${b} = ${a - b}。` }; },
        () => { const [a, b] = borrow(), c = a - b, ans = `${c} + ${b} = ${a}`; const opts = choiceOf(ans, () => { const x = R(2, 9); return x !== b ? `${c} + ${x} = ${c + x}` : null; }); return { skill: 'check', prompt: `${a} − ${b} = ${c}，可以用哪一個加法算式來檢查？`, speak: `${a} 減 ${b} 等於 ${c}，可以用哪一個加法算式來檢查？`, type: 'choice', answer: ans, options: opts, hint: '減法的答案加回減掉的數，要變回原來的數。' }; },
      ]);
    },
  };

  // ==================== 二位數的加減（不進位、不退位） ====================
  T.addsub2d = {
    name: '二位數加減', code: 'N-1-2、R-1-1',
    gen(tier) {
      const addPair = (big) => { const a = R(2, 7) * 10 + R(0, 5), b = big ? R(1, 9 - Math.floor(a / 10)) * 10 + R(0, 9 - (a % 10)) : R(1, 9 - (a % 10)); return [a, b]; };
      const subPair = (big) => { const a = R(3, 9) * 10 + R(3, 9), b = big ? R(1, Math.floor(a / 10) - 1) * 10 + R(0, a % 10) : R(1, a % 10); return [a, b]; };
      if (tier === 1) return pickType([
        () => { const a = R(1, 6) * 10, b = R(1, 9 - a / 10) * 10; return { skill: 'tensAdd', prompt: `${a} + ${b} = ？`, speak: `${a} 加 ${b} 等於多少？`, type: 'num', answer: a + b, hint: `${a / 10} 個十加 ${b / 10} 個十是 ${(a + b) / 10} 個十。` }; },
        () => { const a = R(3, 9) * 10, b = R(1, a / 10 - 1) * 10; return { skill: 'tensSub', prompt: `${a} − ${b} = ？`, speak: `${a} 減 ${b} 等於多少？`, type: 'num', answer: a - b, hint: `${a / 10} 個十減 ${b / 10} 個十是 ${(a - b) / 10} 個十。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const [a, b] = addPair(false); return { skill: 'add1d', prompt: `${a} + ${b} = ？`, speak: `${a} 加 ${b} 等於多少？`, type: 'num', answer: a + b, hint: `個位 ${a % 10} + ${b} = ${a % 10 + b}，十位不變。` }; },
        () => { const [a, b] = subPair(false); return { skill: 'sub1d', prompt: `${a} − ${b} = ？`, speak: `${a} 減 ${b} 等於多少？`, type: 'num', answer: a - b, hint: `個位 ${a % 10} − ${b} = ${a % 10 - b}，十位不變。` }; },
      ]);
      return pickType([
        () => { const [a, b] = addPair(true); return { skill: 'add2d', prompt: `${a} + ${b} = ？`, speak: `${a} 加 ${b} 等於多少？`, type: 'num', answer: a + b, hint: `十位加十位：${Math.floor(a / 10)} + ${Math.floor(b / 10)}，個位加個位：${a % 10} + ${b % 10}。` }; },
        () => { const [a, b] = subPair(true); return { skill: 'sub2d', prompt: `${a} − ${b} = ？`, speak: `${a} 減 ${b} 等於多少？`, type: 'num', answer: a - b, hint: `十位減十位：${Math.floor(a / 10)} − ${Math.floor(b / 10)}，個位減個位：${a % 10} − ${b % 10}。` }; },
        () => { const [a, b] = addPair(true), x = P(names); return { skill: 'story', prompt: `${x}的書架上有 ${a} 本書，又買了 ${b} 本，現在有幾本？`, type: 'num', unit: '本', answer: a + b, hint: `又買是變多，用加法：${a} + ${b} = ${a + b}。` }; },
      ]);
    },
  };

  // ==================== 比長短 ====================
  T.length = {
    name: '比長短', code: 'N-1-5',
    gen(tier) {
      const ITEMS = [['✏️', '鉛筆'], ['🖍️', '蠟筆'], ['🥢', '筷子'], ['📏', '尺'], ['🪥', '牙刷']];
      if (tier === 1) return pickType([
        () => { let a = R(3, 9), b = R(3, 9); while (b === a) b = R(3, 9); const ans = a > b ? '甲' : '乙'; return { skill: 'longer', sigKey: `${a},${b}`, prompt: '甲、乙兩條緞帶，左邊對齊，哪一條比較長？', type: 'choice', answer: ans, options: ['甲', '乙'], visual: V.bars(a, b, true), visualText: `甲 ${a} 格長、乙 ${b} 格長，左邊對齊`, hint: '一邊對齊，看另一邊誰比較突出來，突出來的比較長。' }; },
        () => { const n = R(3, 9), [e, nm] = P(ITEMS); return { skill: 'cubes', prompt: `${nm}和幾個小方塊一樣長？`, type: 'num', unit: '個', answer: n, visual: V.cubes(n, e), visualText: `${nm}、${n} 個方塊`, hint: '數一數排了幾個方塊。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { let a = R(3, 8), b = R(3, 8); while (b === a) b = R(3, 8); const ans = a < b ? '甲' : '乙'; return { skill: 'shorter', sigKey: `${a},${b}`, prompt: '甲、乙兩條緞帶，左邊對齊，哪一條比較短？', type: 'choice', answer: ans, options: ['甲', '乙'], visual: V.bars(a, b, true), visualText: `甲 ${a} 格長、乙 ${b} 格長，左邊對齊`, hint: '一邊對齊，另一邊比較靠裡面的，比較短。' }; },
        () => { const SIZE = { 鉛筆: [5, 8], 蠟筆: [3, 4], 筷子: [8, 9], 尺: [7, 9], 牙刷: [6, 8] }; let [x, y] = DK.shuffle(ITEMS).slice(0, 2), a = R(...SIZE[x[1]]), b = R(...SIZE[y[1]]); while (a === b) { a = R(...SIZE[x[1]]); b = R(...SIZE[y[1]]); } if (a < b) { [x, y] = [y, x]; [a, b] = [b, a]; } return { skill: 'diffCubes', prompt: `${x[1]}和 ${a} 個方塊一樣長，${y[1]}和 ${b} 個方塊一樣長。${x[1]}比${y[1]}長幾個方塊？`, type: 'num', unit: '個', answer: a - b, hint: `${a} − ${b} = ${a - b}。` }; },
      ]);
      return pickType([
        () => { const a = R(4, 7); const b = a; return { skill: 'notAligned', sigKey: `${a}`, prompt: '甲、乙兩條緞帶沒有對齊。用格子數一數，哪一條比較長？', type: 'choice', answer: '一樣長', options: ['甲', '乙', '一樣長'], visual: V.bars(a, b, false), visualText: `甲 ${a} 格、乙 ${b} 格，乙往右移`, hint: '沒有對齊時，不能只看哪一條比較突出去，要數一數有幾格。兩條都一樣多格。' }; },
        () => { const ans = '要一端對齊'; return { skill: 'how', prompt: '兩枝鉛筆直接比長短，要先怎麼做？', type: 'choice', answer: ans, options: DK.shuffle([ans, '要拿高一點', '要先削尖', '要放在不同桌子']), hint: '直接比長短，要把一端對齊，再看另一端。' }; },
        () => { const [x, y, z] = DK.shuffle(names).slice(0, 3), sv = DK.shuffle([R(8, 10), R(5, 7), R(3, 4)]); const L = { [x]: sv[0], [y]: sv[1], [z]: sv[2] }; const ans = Object.keys(L).sort((p, q) => L[q] - L[p])[0]; const vals = Object.values(L); if (new Set(vals).size < 3) return T.length.gen(3); return { skill: 'longest3', sigKey: vals.join(','), prompt: `${x}的跳繩和 ${L[x]} 個方塊一樣長，${y}的跳繩和 ${L[y]} 個一樣長，${z}的跳繩和 ${L[z]} 個一樣長。誰的跳繩最長？`, type: 'choice', answer: ans, options: [x, y, z], hint: '方塊數最多的最長。' }; },
      ]);
    },
  };

  // ==================== 認識時鐘 ====================
  T.clock = {
    name: '認識時鐘', code: 'N-1-6',
    gen(tier) {
      const say = (h, m) => (m === 0 ? `${h} 點` : `${h} 點半`);
      if (tier === 1) { const h = R(1, 12), ans = say(h, 0); return { skill: 'oclock', sigKey: `${h}:0`, prompt: '時鐘上是幾點？', type: 'choice', answer: ans, options: choiceOf(ans, () => say(DK.clamp(h + P([-1, 1, 2, -2]), 1, 12), P([0, 30]))), visual: V.clock(h, 0), visualText: `${h}:00`, hint: `長針指著 12，短針指著 ${h}，是 ${h} 點。` }; }
      if (tier === 2) return pickType([
        () => { const h = R(1, 12), ans = say(h, 30); return { skill: 'half', sigKey: `${h}:30`, prompt: '時鐘上是幾點？', type: 'choice', answer: ans, options: choiceOf(ans, () => { const k = P([-1, 1, 0]); return say(DK.clamp(h + k, 1, 12), k === 0 ? 0 : P([0, 30])); }), visual: V.clock(h, 30), visualText: `${h}:30`, hint: `長針指著 6 是半點；短針走過 ${h}，還沒到 ${h === 12 ? 1 : h + 1}，是 ${h} 點半。` }; },
        () => { const ans = '12'; return { skill: 'longHand', prompt: '整點的時候，長針指著哪一個數字？', type: 'choice', answer: ans, options: ['12', '6', '3', '9'], hint: '整點時，長針指著 12。' }; },
      ]);
      return pickType([
        () => { const h = R(6, 9), ans = say(h + 1, 0); return { skill: 'later', prompt: `現在是 ${h} 點，再過 1 小時是幾點？`, type: 'choice', answer: ans, options: choiceOf(ans, () => say(h + P([-1, 0, 2]), P([0, 30]))), visual: V.clock(h, 0), visualText: `${h}:00`, hint: '過 1 小時，短針往前走一個數字，長針轉一圈回到 12。' }; },
        () => { const h = R(1, 11), ans = say(h, 30); return { skill: 'halfLater', prompt: `現在是 ${h} 點，再過半小時是幾點？`, type: 'choice', answer: ans, options: choiceOf(ans, () => say(h + P([0, 1]), P([0, 30]))), visual: V.clock(h, 0), visualText: `${h}:00`, hint: '過半小時，長針從 12 走到 6。' }; },
        () => { const ACT = [['吃早餐', 7], ['上學', 8], ['吃午餐', 12], ['睡覺', 9]]; const [act, h] = P(ACT); const ans = act === '睡覺' ? '晚上' : h === 12 ? '中午' : '早上'; return { skill: 'dayPart', prompt: `${h} 點${act}，是早上、中午還是晚上？`, type: 'choice', answer: ans, options: ['早上', '中午', '晚上'], hint: `想一想平常什麼時候${act}：${ans}。` }; },
      ]);
    },
  };

  // ==================== 認識錢幣 ====================
  T.money = {
    name: '認識錢幣', code: 'N-1-4',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const n = R(2, 9); const list = [{ v: 1, n }]; return { skill: 'ones', prompt: '一共有多少元？', type: 'num', unit: '元', answer: n, visual: V.coins(list), visualText: coinText(list), hint: `${n} 個 1 元是 ${n} 元。` }; },
        () => { const t = R(1, 5), o = R(0, 4), list = [{ v: 10, n: t }, { v: 1, n: o }]; return { skill: 'tenOne', prompt: '一共有多少元？', type: 'num', unit: '元', answer: t * 10 + o, visual: V.coins(list), visualText: coinText(list), hint: o ? `${t} 個 10 元是 ${t * 10} 元，再加 ${o} 元。` : `${t} 個 10 元是 ${t * 10} 元。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const f = R(1, 3), o = R(0, 4), list = [{ v: 5, n: f }, { v: 1, n: o }]; return { skill: 'fives', prompt: '一共有多少元？', type: 'num', unit: '元', answer: f * 5 + o, visual: V.coins(list), visualText: coinText(list), hint: `5 元 5 元數：${Array.from({ length: f }, (_, i) => (i + 1) * 5).join('、')}${o ? `，再加 ${o} 元` : ''}。` }; },
        () => { return { skill: 'exch5', prompt: '1 個 10 元可以換幾個 5 元？', type: 'num', unit: '個', answer: 2, hint: '5 元 + 5 元 = 10 元，所以是 2 個。' }; },
        () => { const t = R(1, 3), f = R(0, 1), o = R(0, 4), list = [{ v: 10, n: t }, { v: 5, n: f }, { v: 1, n: o }]; return { skill: 'mix', prompt: '一共有多少元？', type: 'num', unit: '元', answer: t * 10 + f * 5 + o, visual: V.coins(list), visualText: coinText(list), hint: '先數大的錢，再數小的錢。' }; },
      ]);
      return pickType([
        () => { const list = [{ v: 50, n: 1 }, { v: 10, n: R(0, 3) }, { v: 5, n: R(0, 1) }, { v: 1, n: R(0, 3) }], total = list.reduce((s, c) => s + c.v * c.n, 0); return { skill: 'fifty', prompt: '一共有多少元？', type: 'num', unit: '元', answer: total, visual: V.coins(list), visualText: coinText(list), hint: (() => { const rest = list.slice(1).filter((c) => c.n).map((c) => `${c.v} 元`); return rest.length ? `先數 50 元，再數 ${rest.length > 1 ? rest.slice(0, -1).join('、') + '和' + rest[rest.length - 1] : rest[0]}，往上加。` : '只有 1 個 50 元，就是 50 元。'; })() }; },
        () => { const price = R(12, 38), pay = price <= 20 ? 20 : price <= 30 ? 30 : 40, x = P(names); return { skill: 'change', prompt: `${x}買一枝 ${price} 元的筆，付了 ${pay} 元，要找回多少元？`, type: 'num', unit: '元', answer: pay - price, hint: `${pay} − ${price} = ${pay - price}，也可以從 ${price} 往上數到 ${pay}。` }; },
        () => { const price = R(11, 29), have = price + P([-3, -1, 2, 5]), ok = have >= price ? '夠' : '不夠'; return { skill: 'enough', prompt: `一個玩具 ${price} 元，你有 ${have} 元，錢夠不夠買？`, type: 'choice', answer: ok, options: ['夠', '不夠'], hint: ok === '夠' ? `${have} 比 ${price} 大，錢夠。` : `${have} 比 ${price} 小，錢不夠。` }; },
      ]);
    },
  };

  // ==================== 分類和數數 ====================
  T.sortcount = {
    name: '分類和數數', code: 'D-1-1',
    gen(tier) {
      const KINDS = [['🍎', '蘋果'], ['🍌', '香蕉'], ['🍇', '葡萄'], ['🍊', '橘子']];
      if (tier === 1) { const [ka, kb] = DK.shuffle(KINDS).slice(0, 2), a = R(2, 6), b = R(2, 6), list = DK.shuffle([...Array(a).fill(ka[0]), ...Array(b).fill(kb[0])]), ask = P([ka, kb]); const ans = ask === ka ? a : b; return { skill: 'count1', sigKey: list.join(''), prompt: `籃子裡有幾個${ask[1]}？`, type: 'num', unit: '個', answer: ans, visual: box(list.join('')), visualText: list.join(''), hint: `只數${ask[1]}，數過的用手指點一下。` }; }
      if (tier === 2) return pickType([
        () => { const rows = DK.shuffle(KINDS).slice(0, 3).map(([, n]) => [n, R(2, 9)]); if (new Set(rows.map((r) => r[1])).size < 3) return T.sortcount.gen(2); const top = rows.slice().sort((p, q) => q[1] - p[1])[0][0]; return { skill: 'tableMax', sigKey: rows.map((r) => r.join('')).join(','), prompt: '看統計表，哪一種水果最多？', type: 'choice', answer: top, options: rows.map((r) => r[0]), visual: V.table(rows, '個'), visualText: rows.map((r) => `${r[0]} ${r[1]}`).join('、'), hint: '比一比表格裡的數字，最大的就是最多。' }; },
        () => { const ans = '會動的動物'; return { skill: 'rule', prompt: '小貓、小狗、小鳥放一起，石頭、桌子、杯子放一起。這樣是依什麼分的？', type: 'choice', answer: ans, options: DK.shuffle([ans, '顏色', '大小', '名字長短']), hint: '小貓、小狗、小鳥都是會動的動物，另外三樣不是。' }; },
      ]);
      return pickType([
        () => { const rows = DK.shuffle(KINDS).slice(0, 3).map(([, n]) => [n, R(2, 9)]); const tot = rows.reduce((s, r) => s + r[1], 0); return { skill: 'tableSum', sigKey: rows.map((r) => r.join('')).join(','), prompt: '看統計表，水果一共有幾個？', type: 'num', unit: '個', answer: tot, visual: V.table(rows, '個'), visualText: rows.map((r) => `${r[0]} ${r[1]}`).join('、'), hint: `${rows.map((r) => r[1]).join(' + ')} = ${tot}。` }; },
        () => { let rows = DK.shuffle(KINDS).slice(0, 2).map(([, n]) => [n, R(2, 9)]); while (rows[0][1] === rows[1][1]) rows[1][1] = R(2, 9); const [a, b] = rows; const big = a[1] > b[1] ? a : b, sm = a[1] > b[1] ? b : a; return { skill: 'tableDiff', sigKey: rows.map((r) => r.join('')).join(','), prompt: `看統計表，${big[0]}比${sm[0]}多幾個？`, type: 'num', unit: '個', answer: big[1] - sm[1], visual: V.table(rows, '個'), visualText: rows.map((r) => `${r[0]} ${r[1]}`).join('、'), hint: `${big[1]} − ${sm[1]} = ${big[1] - sm[1]}。` }; },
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
  DK.QB.math_1b = { topics: T, make, grade: 1, semester: '下', subject: 'math' };
})(window.DK);

// 測試版：主題代號加上 g1b-，才不會和二年級的主題代號（clock、length、shapes…）重複
(function (DK) {
  const m = DK.QB.math_1b, T2 = {}, make = m.make;
  Object.keys(m.topics).forEach((k) => (T2['g1b-' + k] = m.topics[k]));
  m.topics = T2;
  m.make = (topic, tier) => { const q = make(topic.replace(/^g1b-/, ''), tier); q.sig = topic + q.sig.slice(q.topic.length); q.topic = topic; return q; };
})(window.DK);
