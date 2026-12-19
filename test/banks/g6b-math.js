// 六年級下學期數學題庫（題目產生器）— 測試版用，正式版不載入（由 qbank-tools/src/六下/grade6b-math.js 複製，不要手改）
// 六年級下學期數學題庫（題目產生器）— 測試版用，正式版不載入
// 對照 108 課綱第三學習階段數學「學習內容」，不分出版社。題目由程式隨機產生。課綱代碼待校對。
// 圓周率一律用 3.14。
(function (DK) {
  const R = DK.rand, P = DK.pick;
  const pickType = (list) => P(list)();
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const frac = (a, b) => `${b} 分之 ${a}`;
  const dec = (n, s) => String(Number((n / s).toFixed(4)));
  const show = (n, d) => {
    if (!(n > 0) || !(d > 0)) return null;
    const g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return String(n);
    const w = Math.floor(n / d), r = n % d;
    return w ? `${w} 又 ${d} 分之 ${r}` : frac(r, d);
  };
  const val = (s) => {
    s = String(s); let m;
    if ((m = s.match(/^(\d+) 又 (\d+) 分之 (\d+)$/))) return +m[1] + m[3] / m[2];
    if ((m = s.match(/^(\d+) 分之 (\d+)$/))) return m[2] / m[1];
    return Number(s);
  };
  const choiceOf = (answer, gen) => {
    const out = [String(answer)], seen = new Set([val(answer).toFixed(9)]);
    for (let g = 0; g < 300 && out.length < 4; g++) {
      const v = gen(); if (v == null) continue;
      const x = val(v); if (!(x > 0)) continue;
      const k = x.toFixed(9); if (seen.has(k)) continue;
      seen.add(k); out.push(String(v));
    }
    return DK.shuffle(out);
  };
  // 文字選項（例如「2 × 3 × 5」「2 : 3」）：選項彼此不重複
  const textOf = (answer, gen) => {
    const out = [String(answer)], seen = new Set(out);
    for (let g = 0; g < 300 && out.length < 4; g++) {
      const v = gen(); if (v == null || seen.has(String(v))) continue;
      seen.add(String(v)); out.push(String(v));
    }
    return DK.shuffle(out);
  };
  const co = (b) => { let a; do a = R(1, b - 1); while (gcd(a, b) !== 1); return a; };
  const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19];
  const pf = (n) => { const f = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };
  const pfText = (n) => pf(n).join(' × ');
  // 質因數都在 20 以內、至少兩個質因數的數
  const PF_NUMS = []; for (let n = 12; n <= 300; n++) { const f = pf(n); if (f.length >= 2 && f.every((p) => p <= 19) && f.length <= 5) PF_NUMS.push(n); }
  const ratioText = (a, b) => `${a} : ${b}`;
  const T = {};
  const pct = (n) => `${n}%`;

  // ==================== 速率 ====================
  T.speed = {
    name: '速率', code: 'N-6-7',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const v = R(30, 90), t = R(2, 6); return { skill: 'dist', prompt: `一輛車平均每小時走 ${v} 公里，${t} 小時走了幾公里？`, type: 'num', unit: '公里', answer: v * t, hint: `距離 = 速率 × 時間：${v} × ${t}。` }; },
        () => { const v = R(3, 15) * 10, t = R(2, 8); return { skill: 'rate', prompt: `小明騎腳踏車 ${t} 分鐘騎了 ${v * t} 公尺，平均分速是幾公尺？`, type: 'num', unit: '公尺', answer: v, hint: `速率 = 距離 ÷ 時間：${v * t} ÷ ${t}。` }; },
        () => { const v = R(40, 100), t = R(2, 7); return { skill: 'time', prompt: `火車時速 ${v} 公里，要走 ${v * t} 公里，需要幾小時？`, type: 'num', unit: '小時', answer: t, hint: `時間 = 距離 ÷ 速率：${v * t} ÷ ${v}。` }; },
        () => { const s = R(2, 9); const ans = `每秒走 ${s} 公尺`; return { skill: 'meaning', prompt: `「秒速 ${s} 公尺」是什麼意思？`, type: 'choice', answer: ans, options: DK.shuffle([ans, `每分鐘走 ${s} 公尺`, `每小時走 ${s} 公尺`, `${s} 秒走 1 公尺`]), hint: '秒速是每秒走多少距離。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const s = R(2, 20); return { skill: 'secToMin', prompt: `秒速 ${s} 公尺，等於分速幾公尺？`, type: 'num', unit: '公尺', answer: s * 60, hint: `1 分鐘 = 60 秒：${s} × 60。` }; },
        () => { const m = 50 * R(1, 8); return { skill: 'minToHourKm', prompt: `分速 ${m} 公尺，等於時速幾公里？`, type: 'num', unit: '公里', answer: m * 60 / 1000, hint: `${m} × 60 = ${m * 60} 公尺 = ${m * 60 / 1000} 公里。` }; },
        () => { const v = P([6, 12, 18, 24, 30, 36, 48, 60, 72]); return { skill: 'hourToMin', prompt: `時速 ${v} 公里，等於分速幾公尺？`, type: 'num', unit: '公尺', answer: v * 1000 / 60, hint: `${v} 公里 = ${v * 1000} 公尺，再除以 60。` }; },
        () => { const v = P([30, 40, 45, 60, 80, 90]), mins = P([20, 30, 40, 45, 90, 120]); const d = v * mins / 60; if (d % 1) return T.speed.gen(2); return { skill: 'minutes', prompt: `汽車時速 ${v} 公里，走 ${d} 公里要幾分鐘？`, type: 'num', unit: '分鐘', answer: mins, hint: `${d} ÷ ${v} 小時，再乘 60 變成分鐘。` }; },
      ]);
      return pickType([
        () => { const a = R(5, 9) * 10, b = R(5, 9) * 10, t = R(3, 12); return { skill: 'meet', prompt: `甲、乙兩人相距 ${(a + b) * t} 公尺，同時出發面對面走，甲分速 ${a} 公尺，乙分速 ${b} 公尺，幾分鐘後相遇？`, type: 'num', unit: '分鐘', answer: t, hint: `每分鐘一共靠近 ${a} + ${b} = ${a + b} 公尺。` }; },
        () => { const a = R(5, 8) * 10, b = a + R(1, 4) * 10, t = R(3, 12); return { skill: 'chase', prompt: `弟弟在哥哥前面 ${(b - a) * t} 公尺，兩人同時同方向出發，弟弟分速 ${a} 公尺，哥哥分速 ${b} 公尺，哥哥幾分鐘後追上弟弟？`, type: 'num', unit: '分鐘', answer: t, hint: `每分鐘哥哥追近 ${b} − ${a} = ${b - a} 公尺。` }; },
        () => { const p = P([[30, 60, 40], [40, 60, 48], [20, 30, 24], [60, 90, 72], [12, 24, 16], [45, 90, 60]]); const d = p[0] * p[1] / (p[1] - p[0]) * 2; if (d % 1) return T.speed.gen(3); return { skill: 'avg', prompt: `從家到外婆家，去程時速 ${p[0]} 公里，回程時速 ${p[1]} 公里，來回的平均時速是幾公里？`, type: 'num', unit: '公里', answer: p[2], hint: `平均速率 = 總距離 ÷ 總時間，不是把兩個速率相加除以 2。` }; },
        () => { const v = R(10, 25), t = R(10, 40), L = R(10, 30) * 10; const B = v * t - L; if (B <= 0) return T.speed.gen(3); return { skill: 'train', prompt: `一列火車長 ${L} 公尺，秒速 ${v} 公尺，完全通過一座長 ${B} 公尺的橋，要幾秒？`, type: 'num', unit: '秒', answer: t, hint: `要走的距離是橋長加車長：${B} + ${L} = ${v * t} 公尺。` }; },
      ]);
    },
  };

  // ==================== 基準量與比較量（百分率） ====================
  T.baseQty = {
    name: '基準量與比較量', code: 'N-6-8',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b = R(2, 15), k = R(2, 9); return { skill: 'times', prompt: `${b * k} 是 ${b} 的幾倍？`, type: 'num', unit: '倍', answer: k, hint: `比較量 ÷ 基準量：${b * k} ÷ ${b}。` }; },
        () => { const p = P([5, 8, 12, 25, 35, 40, 64, 75, 90]); return { skill: 'decToPct', prompt: `${dec(p, 100)} 等於百分之幾？（填數字）`, type: 'num', unit: '%', answer: p, hint: `小數乘 100 就是百分率：${dec(p, 100)} × 100 = ${p}。` }; },
        () => { const r = R(1, 20), p = P([10, 20, 25, 50, 75]); const b = 20 * r; return { skill: 'pctOf', prompt: `${b} 的 ${pct(p)} 是多少？`, type: 'num', answer: b * p / 100, hint: `${b} × ${dec(p, 100)}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const r = R(1, 20), p = P([10, 20, 25, 40, 50, 75]); const b = 20 * r, x = b * p / 100; return { skill: 'findBase', prompt: `一個數的 ${pct(p)} 是 ${x}，這個數是多少？`, type: 'num', answer: b, hint: `基準量 = 比較量 ÷ 百分率：${x} ÷ ${dec(p, 100)}。` }; },
        () => { const price = 10 * R(5, 60), k = R(5, 9); return { skill: 'discount', prompt: `一件衣服原價 ${price} 元，打 ${k} 折，要付幾元？`, type: 'num', unit: '元', answer: price * k / 10, hint: `打 ${k} 折就是原價的 ${k * 10}%：${price} × ${dec(k, 10)}。` }; },
        () => { const b = R(3, 12), a = R(1, b - 1); if (gcd(a, b) !== 1) return T.baseQty.gen(2); const ans = show(a, b); return { skill: 'fracOf', prompt: `${a * 3} 是 ${b * 3} 的幾分之幾？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(b, a), show(a + 1, b), show(a, b + 1), show(a * 3, b), show(Math.max(1, a - 1), b)])), hint: `${a * 3} ÷ ${b * 3} = ${ans}。` }; },
      ]);
      return pickType([
        () => { const price = 100 * R(1, 20), k = R(5, 9); return { skill: 'original', prompt: `一雙鞋打 ${k} 折後賣 ${price * k / 10} 元，原價是幾元？`, type: 'num', unit: '元', answer: price, hint: `原價 = 售價 ÷ ${dec(k, 10)}。` }; },
        () => { const r = R(5, 30), p = P([5, 10, 15, 20, 25]); const a = 20 * r; return { skill: 'increase', prompt: `去年有 ${a} 人參加運動會，今年比去年增加 ${pct(p)}，今年有幾人參加？`, type: 'num', unit: '人', answer: a + a * p / 100, hint: `增加 ${a} × ${dec(p, 100)} = ${a * p / 100} 人，再加上去年的人數。` }; },
        () => { const n = P([20, 25, 40, 50]), p = P([30, 40, 44, 45, 52, 55, 60, 64, 65, 70]); if ((n * p) % 100) return T.baseQty.gen(3); const w = n > 35 ? '全年級' : '全班'; return { skill: 'remainPct', prompt: `${w} ${n} 人，男生占${w}的 ${pct(p)}，女生有幾人？`, type: 'num', unit: '人', answer: n - n * p / 100, hint: `女生占 ${100 - p}%：${n} × ${dec(100 - p, 100)}。` }; },
      ]);
    },
  };

  // ==================== 正比 ====================
  const PROP_YES = ['正方形的邊長和周長', '買同一種筆的枝數和總價', '速率固定時的時間和距離', '圓的直徑和圓周長', '每盒蛋 10 顆時的盒數和蛋的總數'];
  const PROP_NO = ['人的年齡和身高', '長方形面積固定時的長和寬', '正方形的邊長和面積', '一天中白天和夜晚的時間', '班上人數和考試分數'];
  T.proportion = {
    name: '正比', code: 'R-6-3',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const k = R(2, 9), a = R(2, 6), c = R(2, 12); if (a === c) return T.proportion.gen(1); return { skill: 'table', prompt: `y 和 x 成正比，x = ${a} 時，y = ${k * a}；x = ${c} 時，y 是多少？`, type: 'num', answer: k * c, hint: `y 都是 x 的 ${k} 倍：${c} × ${k}。` }; },
        () => { const ans = P(PROP_YES); return { skill: 'pickYes', prompt: '下面哪一組數量成正比？', type: 'choice', answer: ans, options: DK.shuffle([ans, ...DK.shuffle(PROP_NO.slice()).slice(0, 3)]), hint: `${ans}：一個變成幾倍，另一個也變成幾倍。` }; },
        () => { const p = R(3, 25), a = R(2, 6), c = R(7, 15); return { skill: 'unitPrice', prompt: `買 ${a} 枝筆要 ${p * a} 元，同樣的筆買 ${c} 枝要幾元？`, type: 'num', unit: '元', answer: p * c, hint: `一枝 ${p} 元：${p} × ${c}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const k = R(2, 12), x = R(2, 15); return { skill: 'formula', prompt: `y = ${k} × x，當 x = ${x} 時，y 是多少？`, type: 'num', answer: k * x, hint: `把 x = ${x} 代進去：${k} × ${x}。` }; },
        () => { const k = R(2, 9), a = R(2, 8), m = R(3, 15); if (a === m) return T.proportion.gen(2); return { skill: 'reverse', prompt: `y 和 x 成正比，x = ${a} 時，y = ${k * a}；當 y = ${k * m} 時，x 是多少？`, type: 'num', answer: m, hint: `y 是 x 的 ${k} 倍，所以 x = ${k * m} ÷ ${k}。` }; },
        () => { const r = R(2, 9), a = R(2, 6), t = R(7, 20); return { skill: 'machine', prompt: `一台機器 ${a} 分鐘可以做 ${r * a} 個零件，照這樣的速度，${t} 分鐘可以做幾個？`, type: 'num', unit: '個', answer: r * t, hint: `每分鐘做 ${r} 個：${r} × ${t}。` }; },
      ]);
      return pickType([
        () => { const k = R(2, 15), a = R(2, 9); return { skill: 'findK', prompt: `y 和 x 成正比，寫成 y = □ × x。已知 x = ${a} 時 y = ${k * a}，□ 是多少？`, type: 'num', answer: k, hint: `□ = y ÷ x = ${k * a} ÷ ${a}。` }; },
        () => { const h = R(1, 3), s = R(2, 5), m = R(3, 8); if (h === s) return T.proportion.gen(3); return { skill: 'shadow', prompt: `同一時間，${h} 公尺高的竿子影子長 ${s} 公尺；一棵樹的影子長 ${s * m} 公尺，這棵樹高幾公尺？`, type: 'num', unit: '公尺', answer: h * m, hint: `樹的影子長是竿子影子的 ${m} 倍，樹高也是竿子高的 ${m} 倍：${h} × ${m}。` }; },
        () => { const r = R(2, 6), a = R(2, 5), t = R(6, 15); return { skill: 'tap', prompt: `一個水龍頭 ${a} 分鐘流出 ${r * a} 公升的水，要裝滿 ${r * t} 公升的水桶，需要幾分鐘？`, type: 'num', unit: '分鐘', answer: t, hint: `每分鐘流 ${r} 公升：${r * t} ÷ ${r}。` }; },
      ]);
    },
  };

  // ==================== 比例尺與縮放 ====================
  const SC = [100, 200, 500, 1000, 2000, 5000, 10000];
  T.scale = {
    name: '縮圖、放大圖與比例尺', code: 'S-6-2', codeBy: { enlarge: 'S-6-1', shrink: 'S-6-1', areaTimes: 'S-6-1' },
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const s = P(SC); return { skill: 'oneCm', prompt: `比例尺 1 : ${s} 的地圖上，1 公分代表實際的幾公尺？`, type: 'num', unit: '公尺', answer: s / 100, hint: `1 公分代表 ${s} 公分，${s} 公分 = ${s / 100} 公尺。` }; },
        () => { const s = P(SC), a = R(2, 9); return { skill: 'mapToReal', prompt: `比例尺 1 : ${s} 的地圖上，兩地相距 ${a} 公分，實際相距幾公尺？`, type: 'num', unit: '公尺', answer: a * s / 100, hint: `${a} × ${s} = ${a * s} 公分 = ${a * s / 100} 公尺。` }; },
        () => { const a = R(2, 9), b = R(2, 9), k = R(2, 5); if (a === b) return T.scale.gen(1); return { skill: 'enlarge', prompt: `把長 ${a} 公分、寬 ${b} 公分的長方形放大成 ${k} 倍的放大圖，放大圖的長是幾公分？`, type: 'num', unit: '公分', answer: a * k, hint: `放大圖每一邊都變成 ${k} 倍：${a} × ${k}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const s = P(SC), c = R(2, 12); return { skill: 'realToMap', prompt: `兩地實際相距 ${c * s / 100} 公尺，畫在比例尺 1 : ${s} 的地圖上，是幾公分？`, type: 'num', unit: '公分', answer: c, hint: `${c * s / 100} 公尺 = ${c * s} 公分，再除以 ${s}。` }; },
        () => { const s = P([100000, 200000, 500000]), a = R(2, 9); return { skill: 'km', prompt: `比例尺 1 : ${s} 的地圖上，兩地相距 ${a} 公分，實際相距幾公里？`, type: 'num', unit: '公里', answer: a * s / 100000, hint: `${a} × ${s} 公分 = ${a * s / 100000} 公里（1 公里 = 100000 公分）。` }; },
        () => { const a = R(4, 20) * 2; const k = 2; return { skill: 'shrink', prompt: `把邊長 ${a} 公分的正方形畫成 ${frac(1, k)} 的縮圖，縮圖的周長是幾公分？`, type: 'num', unit: '公分', answer: a / k * 4, hint: `縮圖邊長 ${a} ÷ ${k} = ${a / k} 公分，周長 × 4。` }; },
      ]);
      return pickType([
        () => { const s = P(SC), a = R(2, 9); return { skill: 'findScale', prompt: `地圖上 ${a} 公分代表實際 ${a * s / 100} 公尺，這張地圖的比例尺是 1 : 多少？`, type: 'num', answer: s, hint: `${a * s / 100} 公尺 = ${a * s} 公分，${a * s} ÷ ${a} = ${s}。` }; },
        () => { const k = R(2, 6); return { skill: 'areaTimes', prompt: `把一個圖形放大成 ${k} 倍的放大圖，面積會變成原來的幾倍？`, type: 'num', unit: '倍', answer: k * k, hint: `長和寬都變 ${k} 倍，面積變 ${k} × ${k} 倍。` }; },
        () => { const s = P([100, 200, 500, 1000]), a = R(2, 6), b = R(2, 6); return { skill: 'parkArea', prompt: `比例尺 1 : ${s} 的地圖上，一個長方形公園長 ${a} 公分、寬 ${b} 公分，實際面積是幾平方公尺？`, type: 'num', unit: '平方公尺', answer: (a * s / 100) * (b * s / 100), hint: `實際長 ${a * s / 100} 公尺、寬 ${b * s / 100} 公尺，再相乘。` }; },
      ]);
    },
  };

  // ==================== 柱體的體積與表面積 ====================
  T.prism = {
    name: '柱體的體積與表面積', code: 'S-6-4',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(2, 12), b = R(2, 10), c = R(2, 10); return { skill: 'cuboid', prompt: `長 ${a} 公分、寬 ${b} 公分、高 ${c} 公分的長方體，體積是幾立方公分？`, type: 'num', unit: '立方公分', answer: a * b * c, hint: `長 × 寬 × 高：${a} × ${b} × ${c}。` }; },
        () => { const a = R(2, 10); return { skill: 'cube', prompt: `邊長 ${a} 公分的正方體，體積是幾立方公分？`, type: 'num', unit: '立方公分', answer: a * a * a, hint: `${a} × ${a} × ${a}。` }; },
        () => { const A = R(5, 40), h = R(2, 15); return { skill: 'baseH', prompt: `一個柱體的底面積是 ${A} 平方公分，高 ${h} 公分，體積是幾立方公分？`, type: 'num', unit: '立方公分', answer: A * h, hint: `柱體體積 = 底面積 × 高：${A} × ${h}。` }; },
        () => { return { skill: 'formulaName', prompt: '柱體的體積 = 底面積 × 什麼？', type: 'choice', answer: '高', options: DK.shuffle(['高', '周長', '底邊', '對角線']), hint: '所有柱體的體積都是底面積乘以高。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const b = R(2, 12), h = R(2, 12), H = R(3, 15); if ((b * h) % 2) return T.prism.gen(2); return { skill: 'triPrism', prompt: `三角柱的底面是底 ${b} 公分、高 ${h} 公分的三角形，柱高 ${H} 公分，體積是幾立方公分？`, type: 'num', unit: '立方公分', answer: b * h / 2 * H, hint: `底面積 ${b} × ${h} ÷ 2 = ${b * h / 2}，再乘柱高 ${H}。` }; },
        () => { const r = R(1, 10), h = R(2, 12); const ans = dec(r * r * 314 * h, 100); return { skill: 'cylinder', prompt: `底面半徑 ${r} 公分、高 ${h} 公分的圓柱，體積是幾立方公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(r * 628 * h, 100), dec(r * r * 314, 100), dec(r * r * 314 * (h + 1), 100), dec(r * r * 4 * 314 * h, 100), dec(r * 314 * h, 100)])), hint: `底面積 ${r} × ${r} × 3.14，再乘高 ${h}。` }; },
        () => { const a = R(2, 10), b = R(2, 10), c = R(2, 10); return { skill: 'cuboidSA', prompt: `長 ${a} 公分、寬 ${b} 公分、高 ${c} 公分的長方體，表面積是幾平方公分？`, type: 'num', unit: '平方公分', answer: 2 * (a * b + b * c + a * c), hint: `(${a} × ${b} + ${b} × ${c} + ${a} × ${c}) × 2。` }; },
      ]);
      return pickType([
        () => { const a = R(2, 12); return { skill: 'cubeSA', prompt: `邊長 ${a} 公分的正方體，表面積是幾平方公分？`, type: 'num', unit: '平方公分', answer: 6 * a * a, hint: `正方體有 6 個一樣的正方形面：${a} × ${a} × 6。` }; },
        () => { const d = R(2, 10), h = R(2, 12); const ans = dec(d * 314 * h, 100); return { skill: 'lateral', prompt: `底面直徑 ${d} 公分、高 ${h} 公分的圓柱，側面積是幾平方公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(d * 157 * h, 100), dec(d * 628 * h, 100), dec(d * d * 314 * h, 400), dec(d * 314 * (h + 1), 100)])), hint: `側面展開是長方形：底面圓周長 ${d} × 3.14，乘高 ${h}。` }; },
        () => { const a = R(10, 30), b = R(10, 20), x = R(1, 5); return { skill: 'stone', prompt: `長方體水箱的底面長 ${a} 公分、寬 ${b} 公分，放入一顆石頭後，水面上升 ${x} 公分（水沒有溢出），石頭的體積是幾立方公分？`, type: 'num', unit: '立方公分', answer: a * b * x, hint: `上升的水的體積就是石頭的體積：${a} × ${b} × ${x}。` }; },
        () => { const A = R(6, 40), h = R(2, 15); return { skill: 'findH', prompt: `一個柱體的體積是 ${A * h} 立方公分，底面積是 ${A} 平方公分，高是幾公分？`, type: 'num', unit: '公分', answer: h, hint: `高 = 體積 ÷ 底面積：${A * h} ÷ ${A}。` }; },
      ]);
    },
  };

  // ==================== 圓形圖 ====================
  T.pieChart = {
    name: '圓形百分圖', code: 'D-6-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const p = P([5, 10, 15, 20, 25, 30, 40, 50, 75]); return { skill: 'pctToAngle', prompt: `圓形百分圖中，一個項目占 ${pct(p)}，它的扇形圓心角是幾度？`, type: 'num', unit: '度', answer: 360 * p / 100, hint: `整個圓是 360 度：360 × ${dec(p, 100)}。` }; },
        () => { const a = P([18, 36, 54, 72, 90, 108, 144, 180, 270]); return { skill: 'angleToPct', prompt: `圓形百分圖中，圓心角 ${a} 度的扇形，占全部的百分之幾？（填數字）`, type: 'num', unit: '%', answer: a * 100 / 360, hint: `${a} ÷ 360 × 100。` }; },
        () => { const a = R(10, 40), b = R(10, 40); return { skill: 'rest', prompt: `圓形百分圖分成三個部分，其中兩部分占 ${pct(a)} 和 ${pct(b)}，第三部分占百分之幾？（填數字）`, type: 'num', unit: '%', answer: 100 - a - b, hint: `全部是 100%：100 − ${a} − ${b}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const n = P([20, 25, 40, 50, 200]), p = R(1, 19) * 5; if ((n * p) % 100) return T.pieChart.gen(2); const w = n >= 200 ? '全校' : n > 35 ? '全年級' : '全班'; return { skill: 'people', prompt: `${w} ${n} 人，圓形百分圖顯示喜歡打球的人占 ${pct(p)}，喜歡打球的有幾人？`, type: 'num', unit: '人', answer: n * p / 100, hint: `${n} × ${dec(p, 100)}。` }; },
        () => { const n = P([20, 24, 30, 36, 40]), k = R(1, n - 1); if ((360 * k) % n) return T.pieChart.gen(2); return { skill: 'total', prompt: `圓形圖中，某一項有 ${k} 人，扇形的圓心角是 ${360 * k / n} 度，全部一共有幾人？`, type: 'num', unit: '人', answer: n, hint: `${k} 人占 ${360 * k / n} 度，360 度就是 ${k} × 360 ÷ ${360 * k / n} 人。` }; },
      ]);
      return pickType([
        () => { const n = P([360, 720, 1080, 1440]), x = P([30, 45, 60, 90, 120]); return { skill: 'fromAngle', prompt: `全校 ${n} 人，圓形圖中喜歡游泳的扇形圓心角是 ${x} 度，喜歡游泳的有幾人？`, type: 'num', unit: '人', answer: n * x / 360, hint: `${n} × ${x} ÷ 360。` }; },
        () => { const a = R(5, 30); return { skill: 'twice', prompt: `圓形百分圖中，甲占 ${pct(a)}，乙是甲的 2 倍，其餘是丙，丙占百分之幾？（填數字）`, type: 'num', unit: '%', answer: 100 - 3 * a, hint: `乙占 ${2 * a}%，100 − ${a} − ${2 * a}。` }; },
        () => { const m = P([360, 720, 1080, 1440]), x = P([30, 60, 90, 120, 150]); return { skill: 'money', prompt: `小華這個月的零用錢 ${m} 元，畫成圓形圖後，買書的扇形圓心角是 ${x} 度，買書花了幾元？`, type: 'num', unit: '元', answer: m * x / 360, hint: `${m} × ${x} ÷ 360。` }; },
      ]);
    },
  };

  // ==================== 用未知數列式與解題 ====================
  T.algebra = {
    name: '用未知數列式與解題', code: 'R-6-4',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const x = R(2, 60), a = R(2, 50); return { skill: 'add', prompt: `x + ${a} = ${x + a}，x 是多少？`, type: 'num', answer: x, hint: `x = ${x + a} − ${a}。` }; },
        () => { const x = R(2, 15), a = R(2, 9); return { skill: 'mul', prompt: `x × ${a} = ${x * a}，x 是多少？`, type: 'num', answer: x, hint: `x = ${x * a} ÷ ${a}。` }; },
        () => { const x = R(20, 90), a = R(2, 19); return { skill: 'sub', prompt: `x − ${a} = ${x - a}，x 是多少？`, type: 'num', answer: x, hint: `x = ${x - a} + ${a}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const x = R(2, 12), a = R(2, 9), b = R(1, 30); return { skill: 'twoStep', prompt: `${a} × x + ${b} = ${a * x + b}，x 是多少？`, type: 'num', answer: x, hint: `先減 ${b}，再除以 ${a}。` }; },
        () => { const b = R(2, 12), a = R(2, 9); return { skill: 'div', prompt: `x ÷ ${a} = ${b}，x 是多少？`, type: 'num', answer: a * b, hint: `x = ${b} × ${a}。` }; },
        () => { const a = R(20, 90), b = R(5, 60); const ans = `x − ${a} = ${b}`; return { skill: 'pickEq', prompt: `小明有 x 元，買了 ${a} 元的書，剩下 ${b} 元。哪一個式子正確？`, type: 'choice', answer: ans, options: DK.shuffle([ans, `x + ${a} = ${b}`, `${a} − x = ${b}`, `x × ${a} = ${b}`]), hint: `本來的錢 − 花掉的錢 = 剩下的錢。` }; },
      ]);
      return pickType([
        () => { const x = R(2, 20), a = R(2, 6), b = R(1, 20); return { skill: 'word', prompt: `一個數的 ${a} 倍再加上 ${b}，等於 ${a * x + b}，這個數是多少？`, type: 'num', answer: x, hint: `${a} × x + ${b} = ${a * x + b}，x = (${a * x + b} − ${b}) ÷ ${a}。` }; },
        () => { const x = R(8, 40), a = R(2, 6), r = R(1, 9) * 5; const cost = a * x, paid = cost < 100 ? 100 : cost < 500 ? 500 : 1000, ch = paid - cost; return { skill: 'change', prompt: `媽媽買了 ${a} 顆一樣的蘋果，付了 ${paid} 元，找回 ${ch} 元，每顆蘋果幾元？`, type: 'num', unit: '元', answer: x, hint: `${a} × x = ${paid} − ${ch}。` }; },
        () => { const x = R(3, 20), a = R(2, 6); return { skill: 'moreThan', prompt: `一個數的 ${a} 倍比這個數多 ${(a - 1) * x}，這個數是多少？`, type: 'num', answer: x, hint: `${a} 倍比 1 倍多了 ${a - 1} 倍：${(a - 1) * x} ÷ ${a - 1}。` }; },
      ]);
    },
  };

  // ---------- 對外介面 ----------
  const make = (topic, tier) => {
    const t = T[topic];
    const q = t.gen(DK.clamp(tier, 1, 3));
    q.topic = topic; q.tier = tier; q.element = 'math'; q.id = DK.uid();
    if (q.type === 'choice') q.answer = String(q.answer);
    q.sig = `${topic}|${q.prompt}|${q.answer}${q.sigKey ? '|' + q.sigKey : ''}${q.visualText ? '|' + q.visualText : ''}`;
    q.skill = q.skill || 'main';
    return q;
  };
  Object.values(T).forEach((t) => (t.subject = 'math'));
  DK.QB = DK.QB || {};
  DK.QB.math_6b = { topics: T, make, grade: 6, semester: '下', subject: 'math' };
})(window.DK);

// 測試版：主題代號加上 g6b-，才不會和其他年級的主題代號（multiply、fraction…）重複
(function (DK) {
  const m = DK.QB.math_6b, T2 = {}, make = m.make;
  Object.keys(m.topics).forEach((k) => (T2['g6b-' + k] = m.topics[k]));
  m.topics = T2;
  m.make = (topic, tier) => { const q = make(topic.replace(/^g6b-/, ''), tier); q.sig = topic + q.sig.slice(q.topic.length); q.topic = topic; return q; };
})(window.DK);
