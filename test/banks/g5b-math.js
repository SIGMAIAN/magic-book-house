// 五年級下學期數學題庫（題目產生器）— 測試版用，正式版不載入（由 qbank-tools/src/五下/grade5b-math.js 複製，不要手改）
// 五年級下學期數學題庫（題目產生器）— 測試版用，正式版不載入
// 對照 108 課綱第三學習階段數學「學習內容」，不分出版社。題目由程式隨機產生。課綱代碼待校對。
(function (DK) {
  const R = DK.rand, P = DK.pick;
  const pickType = (list) => P(list)();
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const frac = (a, b) => `${b} 分之 ${a}`;
  // 小數：用整數記，再除以 10、100… 顯示；去掉多餘的 0
  const dec = (n, s) => String(Number((n / s).toFixed(4)));
  const val = (s) => { s = String(s); let m;
    if ((m = s.match(/^(\d+) 又 (\d+) 分之 (\d+)$/))) return +m[1] + m[3] / m[2];
    if ((m = s.match(/^(\d+) 分之 (\d+)$/))) return m[2] / m[1];
    return Number(s.replace(/[%,]/g, '')); };
  // 選項：數值不能和答案一樣（避免第二個正確答案），彼此也不重複，不能是 0 或負數
  const choiceOf = (answer, gen) => {
    const out = [String(answer)], seen = new Set([val(answer).toFixed(6)]);
    for (let g = 0; g < 300 && out.length < 4; g++) {
      const v = gen(); if (v == null) continue;
      const x = val(v); if (!(x > 0)) continue;
      const k = x.toFixed(6); if (seen.has(k)) continue;
      seen.add(k); out.push(String(v));
    }
    return DK.shuffle(out);
  };
  const T = {};

  // ==================== 小數的乘法 ====================
  T.decimalMul = {
    name: '小數的乘法', code: 'N-5-8',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(11, 99), n = R(2, 9); const ans = dec(a * n, 10); return { skill: 'd1xInt', prompt: `${dec(a, 10)} × ${n} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(a * n, 100), dec(a * n, 1), dec(a * n + P([10, -10, 1, -1]), 10)])), hint: `先算 ${a} × ${n} = ${a * n}，再點上一位小數。` }; },
        () => { const a = R(101, 999), n = R(2, 9); if (a % 10 === 0) return T.decimalMul.gen(1); const ans = dec(a * n, 100); return { skill: 'd2xInt', prompt: `${dec(a, 100)} × ${n} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(a * n, 10), dec(a * n, 1000), dec(a * n + P([10, -10, 100, -100]), 100)])), hint: `先算 ${a} × ${n} = ${a * n}，再點上兩位小數。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(11, 99), b = R(11, 99); if (a % 10 === 0 || b % 10 === 0) return T.decimalMul.gen(2); const ans = dec(a * b, 100); return { skill: 'd1xd1', prompt: `${dec(a, 10)} × ${dec(b, 10)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(a * b, 10), dec(a * b, 1000), dec(a * b + P([10, -10, 100]), 100)])), hint: `${a} × ${b} = ${a * b}，兩個因數共有兩位小數，積也點兩位。` }; },
        () => { const a = R(11, 99), n = P([10, 100, 1000]); const ans = dec(a * n, 10); return { skill: 'x10', prompt: `${dec(a, 10)} × ${n} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(a * n, 100), dec(a * n, 1), dec(a * n * 10, 10), dec(a, 100)])), hint: `乘 ${n}，小數點往右移 ${String(n).length - 1} 位。` }; },
        () => { const a = R(101, 999), b = R(11, 99); if (a % 10 === 0 || b % 10 === 0) return T.decimalMul.gen(2); const ans = dec(a * b, 1000); return { skill: 'd2xd1', prompt: `${dec(a, 100)} × ${dec(b, 10)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(a * b, 100), dec(a * b, 10000), dec(a * b + P([10, -10, 100]), 1000)])), hint: `${a} × ${b} = ${a * b}，共有三位小數。` }; },
      ]);
      return pickType([
        () => { const p = R(21, 95), l = R(12, 49); if (l % 10 === 0) return T.decimalMul.gen(3); const ans = dec(p * l, 10); return { skill: 'clothWord', prompt: `一公尺布賣 ${p} 元，買 ${dec(l, 10)} 公尺要多少元？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(p * l, 100), dec(p * l, 1), dec(p * l + P([10, -10, 5]), 10)])), hint: `${p} × ${dec(l, 10)}。` }; },
        () => { const w = R(12, 98), n = R(3, 12); if (w % 10 === 0) return T.decimalMul.gen(3); const ans = dec(w * n, 100); return { skill: 'weightWord', prompt: `一個罐頭重 ${dec(w, 100)} 公斤，${n} 個罐頭共重幾公斤？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(w * n, 10), dec(w * n, 1000), dec(w * n + P([1, -1, 10]), 100)])), hint: `${dec(w, 100)} × ${n}。` }; },
        () => { const l = R(21, 99), w = R(3, 15); if (l % 10 === 0) return T.decimalMul.gen(3); const ans = dec(l * w, 10); return { skill: 'areaDec', prompt: `長方形花圃長 ${dec(l, 10)} 公尺、寬 ${w} 公尺，面積是多少平方公尺？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(l * w, 100), dec(l * w, 1), dec((l + w * 10) * 2, 10), dec(l * w + P([10, -10]), 10)])), hint: `長 × 寬：${dec(l, 10)} × ${w}。` }; },
      ]);
    },
  };

  // ==================== 小數的除法 ====================
  T.decimalDiv = {
    name: '小數的除法', code: 'N-5-9',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const d = P([2, 4, 5, 8]), a = R(1, 30); if (a % d === 0) return T.decimalDiv.gen(1); const ans = String(a / d); return { skill: 'intDivDec', prompt: `${a} ÷ ${d} = ？（算到整除）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([String(Math.floor(a / d)), dec(a * 1000 / d, 100), String(Math.floor(a / d) + 1), dec(Math.round(a * 1000 / d) + 10, 1000)])), hint: `${a} 除以 ${d} 除不盡時，在被除數後面補 0 繼續除。` }; },
        () => { const n = R(2, 9), q = R(11, 99); const a = n * q; const ans = dec(q, 10); return { skill: 'd1DivInt', prompt: `${dec(a, 10)} ÷ ${n} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(q, 100), String(q), dec(q + P([1, -1, 10]), 10)])), hint: `${a} ÷ ${n} = ${q}，商的小數點和被除數對齊。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const n = R(2, 9), q = R(101, 999); if (q % 10 === 0) return T.decimalDiv.gen(2); const ans = dec(q, 100); return { skill: 'd2DivInt', prompt: `${dec(n * q, 100)} ÷ ${n} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(q, 10), dec(q, 1000), dec(q + P([1, -1, 10, -10]), 100)])), hint: `${n * q} ÷ ${n} = ${q}，再點上兩位小數。` }; },
        () => { const a = R(11, 999), n = P([10, 100]); const ans = dec(a, n); return { skill: 'div10', prompt: `${a} ÷ ${n} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(a, n * 10), dec(a, n / 10), String(a * n), dec(a + 1, n)])), hint: `除以 ${n}，小數點往左移 ${String(n).length - 1} 位。` }; },
      ]);
      return pickType([
        () => { const d = P([4, 5, 8]), L = R(1, 39); if (L % d === 0) return T.decimalDiv.gen(3); const ans = String(L / d); return { skill: 'juiceWord', prompt: `${L} 公升果汁平分到 ${d} 個瓶子，每瓶裝幾公升？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([String(L * d), dec(L * 1000 / d, 100), String(Math.floor(L / d) + 1), dec(L * 1000 / d + 250, 1000), dec(L * 1000 / d - 125, 1000)])), hint: `${L} ÷ ${d}。` }; },
        () => { const n = R(3, 9), each = R(15, 295); if (each % 5) return T.decimalDiv.gen(3); const tot = each * n; const ans = dec(each, 10); return { skill: 'ropeWord', prompt: `一條 ${dec(tot, 10)} 公尺長的繩子，平分成 ${n} 段，每段長幾公尺？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(each, 100), String(each), dec(each + P([5, -5, 10]), 10)])), hint: `${dec(tot, 10)} ÷ ${n}。` }; },
        () => { const xs = [R(120, 160), R(120, 160), R(120, 160), R(120, 160)]; const sum = xs[0] + xs[1] + xs[2] + xs[3]; const ans = dec(sum * 100 / 4, 100); return { skill: 'avgWord', prompt: `4 位同學的身高是 ${xs.join('、')} 公分，平均身高是幾公分？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([String(sum), dec(sum * 25 + P([25, -25, 50, -50, 100, -100]), 100)])), hint: `先加起來是 ${sum}，再除以 4。` }; },
      ]);
    },
  };

  // ==================== 體積與容積 ====================
  T.volume = {
    name: '體積與容積', code: 'S-5-5',
    codeBy: { ccToLiter: 'N-5-15', literToCc: 'N-5-15', tankWater: 'N-5-15', rise: 'N-5-15', m3: 'N-5-14' },
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const l = R(2, 12), w = R(2, 10), h = R(2, 10); return { skill: 'cuboid', prompt: `長方體長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分，體積是多少立方公分？`, type: 'num', unit: '立方公分', answer: l * w * h, hint: `長 × 寬 × 高：${l} × ${w} × ${h}。` }; },
        () => { const s = R(2, 12); return { skill: 'cube', prompt: `正方體邊長 ${s} 公分，體積是多少立方公分？`, type: 'num', unit: '立方公分', answer: s * s * s, hint: `邊長 × 邊長 × 邊長：${s} × ${s} × ${s}。` }; },
        () => { const a = R(2, 6), b = R(2, 6), c = R(2, 5); return { skill: 'cubes', prompt: `用 1 立方公分的小積木排成長 ${a} 個、寬 ${b} 個、高 ${c} 層的長方體，體積是多少立方公分？`, type: 'num', unit: '立方公分', answer: a * b * c, hint: `一層 ${a} × ${b} 個，共 ${c} 層。` }; },
        () => { const L = R(2, 40); return { skill: 'ccToLiter', prompt: `${L * 1000} 立方公分是多少公升？`, type: 'num', unit: '公升', answer: L, hint: '1000 立方公分 = 1 公升。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const l = R(3, 15), w = R(2, 10), h = R(2, 10); return { skill: 'findH', prompt: `長方體體積是 ${l * w * h} 立方公分，長 ${l} 公分、寬 ${w} 公分，高是多少公分？`, type: 'num', unit: '公分', answer: h, hint: `體積 ÷ (長 × 寬)：${l * w * h} ÷ ${l * w}。` }; },
        () => { const L = R(2, 9); return { skill: 'literToCc', prompt: `${L} 公升等於多少立方公分？`, type: 'num', unit: '立方公分', answer: L * 1000, hint: '1 公升 = 1000 立方公分。' }; },
        () => { const m = R(2, 9); return { skill: 'm3', prompt: `${m} 立方公尺是多少立方公分？`, type: 'num', unit: '立方公分', answer: m * 1000000, hint: '1 立方公尺 = 100 × 100 × 100 = 1000000 立方公分。' }; },
      ]);
      return pickType([
        () => { const l = R(10, 30), w = R(10, 20), h = R(5, 20); return { skill: 'tankWater', prompt: `一個長方體水箱，裡面長 ${l} 公分、寬 ${w} 公分，水深 ${h} 公分，水有多少立方公分？`, type: 'num', unit: '立方公分', answer: l * w * h, hint: `水的體積 = 長 × 寬 × 水深。` }; },
        () => { const l = R(10, 20), w = R(10, 20), rise = R(2, 6); return { skill: 'rise', prompt: `長方體水箱裡面長 ${l} 公分、寬 ${w} 公分。放進一顆石頭後，水面上升 ${rise} 公分，石頭的體積是多少立方公分？`, type: 'num', unit: '立方公分', answer: l * w * rise, hint: `上升的水的體積就是石頭的體積：${l} × ${w} × ${rise}。` }; },
        () => { const a = R(3, 8), b = R(3, 8), c = R(2, 6), d = R(2, 6), e = R(2, 6), f = R(2, 6); return { skill: 'twoBlocks', prompt: `一個立體由兩個長方體組成：一個長 ${a}、寬 ${b}、高 ${c} 公分，另一個長 ${d}、寬 ${e}、高 ${f} 公分。總體積是多少立方公分？`, type: 'num', unit: '立方公分', answer: a * b * c + d * e * f, hint: `分開算再相加：${a}×${b}×${c} + ${d}×${e}×${f}。` }; },
      ]);
    },
  };

  // ==================== 百分率 ====================
  T.percent = {
    name: '比率與百分率', code: 'N-5-10',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const p = R(1, 99); return { skill: 'pctTo100', prompt: `${p}% 是 100 分之多少？`, type: 'num', answer: p, hint: `百分之 ${p} 就是 100 分之 ${p}。` }; },
        () => { const p = R(1, 99); return { skill: 'decToPct', prompt: `${dec(p, 100)} 寫成百分率是百分之多少？`, type: 'num', unit: '%', answer: p, hint: `小數乘 100 就是百分率：${dec(p, 100)} = ${p}%。` }; },
        () => { const p = R(1, 99); const ans = dec(p, 100); return { skill: 'pctToDec', prompt: `${p}% 寫成小數是多少？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(p, 10), dec(p, 1000), String(p), dec(p + P([1, -1, 10]), 100)])), hint: `${p}% = 100 分之 ${p} = ${ans}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const f = P([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [1, 25], [3, 25], [1, 50]]); return { skill: 'fracToPct', prompt: `${frac(f[0], f[1])} 寫成百分率是百分之多少？`, type: 'num', unit: '%', answer: f[0] * 100 / f[1], hint: `把分母擴分成 100：${frac(f[0] * 100 / f[1], 100)}。` }; },
        () => { const tot = P([20, 25, 40, 50, 200, 400, 500]), k = R(1, tot - 1); if ((k * 100) % tot) return T.percent.gen(2); return { skill: 'classPct', prompt: `全班有 ${tot} 人，其中 ${k} 人戴眼鏡，戴眼鏡的人占全班的百分之多少？`, type: 'num', unit: '%', answer: k * 100 / tot, hint: `${k} ÷ ${tot} = ${dec(k * 100 / tot, 100)} = ${k * 100 / tot}%。` }; },
      ]);
      return pickType([
        () => { const price = R(2, 20) * 100, off = P([9, 8, 7, 6, 5]); return { skill: 'discount', prompt: `一件衣服原價 ${price} 元，打 ${off} 折出售，售價是多少元？`, type: 'num', unit: '元', answer: price * off / 10, hint: `打 ${off} 折就是原價的 ${off * 10}%：${price} × ${dec(off, 10)}。` }; },
        () => { const tot = P([200, 300, 400, 500, 600, 800, 1000]), p = P([10, 20, 25, 30, 40, 50, 60, 75]); if ((tot * p) % 100) return T.percent.gen(3); return { skill: 'pctOf', prompt: `${tot} 個的 ${p}% 是多少個？`, type: 'num', unit: '個', answer: tot * p / 100, hint: `${tot} × ${dec(p, 100)}。` }; },
        () => { const tot = P([20, 40, 50, 80, 100]), win = R(1, tot - 1); if ((win * 100) % tot) return T.percent.gen(3); return { skill: 'winRate', prompt: `球隊比賽 ${tot} 場，贏了 ${win} 場，勝率是百分之多少？`, type: 'num', unit: '%', answer: win * 100 / tot, hint: `勝率 = 贏的場數 ÷ 總場數：${win} ÷ ${tot}。` }; },
      ]);
    },
  };

  // ==================== 單位換算 ====================
  T.unitConv = {
    name: '面積與重量的大單位', code: 'N-5-12',
    codeBy: { ton: 'N-5-13', kgToTon: 'N-5-13', tonKg: 'N-5-13' },
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(2, 999); return { skill: 'are', prompt: `${a} 公畝是多少平方公尺？`, type: 'num', unit: '平方公尺', answer: a * 100, hint: '1 公畝 = 100 平方公尺。' }; },
        () => { const t = R(2, 99); return { skill: 'ton', prompt: `${t} 公噸是多少公斤？`, type: 'num', unit: '公斤', answer: t * 1000, hint: '1 公噸 = 1000 公斤。' }; },
        () => { const a = R(2, 99); return { skill: 'm2ToAre', prompt: `${a * 100} 平方公尺是多少公畝？`, type: 'num', unit: '公畝', answer: a, hint: '100 平方公尺 = 1 公畝。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const h = R(2, 50); return { skill: 'hectare', prompt: `${h} 公頃是多少公畝？`, type: 'num', unit: '公畝', answer: h * 100, hint: '1 公頃 = 100 公畝。' }; },
        () => { const k = R(2, 20); return { skill: 'km2', prompt: `${k} 平方公里是多少公頃？`, type: 'num', unit: '公頃', answer: k * 100, hint: '1 平方公里 = 100 公頃。' }; },
        () => { const kg = R(2, 99) * 1000; return { skill: 'kgToTon', prompt: `${kg} 公斤是多少公噸？`, type: 'num', unit: '公噸', answer: kg / 1000, hint: '1000 公斤 = 1 公噸。' }; },
      ]);
      return pickType([
        () => { const l = R(2, 20) * 10, w = R(2, 10) * 10; if ((l * w) % 100) return T.unitConv.gen(3); return { skill: 'fieldAre', prompt: `一塊長方形田地長 ${l} 公尺、寬 ${w} 公尺，面積是多少公畝？`, type: 'num', unit: '公畝', answer: l * w / 100, hint: `${l} × ${w} = ${l * w} 平方公尺，再除以 100。` }; },
        () => { const h = R(2, 9); return { skill: 'haToM2', prompt: `${h} 公頃是多少平方公尺？`, type: 'num', unit: '平方公尺', answer: h * 10000, hint: '1 公頃 = 100 公畝 = 10000 平方公尺。' }; },
        () => { const t = R(2, 9), kg = R(1, 9) * 100; return { skill: 'tonKg', prompt: `一輛卡車載了 ${t} 公噸 ${kg} 公斤的貨，共是多少公斤？`, type: 'num', unit: '公斤', answer: t * 1000 + kg, hint: `${t} 公噸 = ${t * 1000} 公斤，再加 ${kg} 公斤。` }; },
      ]);
    },
  };

  // ==================== 長方體與正方體 ====================
  const SOLID = [['長方體有幾個面？', 6], ['長方體有幾個頂點？', 8], ['長方體有幾條邊（稜）？', 12], ['正方體有幾個面？', 6], ['正方體有幾個頂點？', 8], ['正方體有幾條邊（稜）？', 12], ['長方體中，和一個面平行的面有幾個？', 1, '和一個面平行的只有相對的那一個面。'], ['正方體中，和一個面垂直的面有幾個？', 4, '和一個面平行的只有相對的那一個面，其餘 4 個面都和它垂直。']];
  T.solid = {
    name: '長方體與正方體', code: 'S-5-5',
    codeBy: { faceRel: 'S-5-6' },
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const s = P(SOLID); return { skill: s[2] ? 'faceRel' : 'parts', prompt: s[0], type: 'num', answer: s[1], hint: s[2] || '拿一個盒子數一數：6 個面、8 個頂點、12 條邊。' }; },
        () => { const s = R(2, 199); return { skill: 'cubeEdge', prompt: `正方體的邊長是 ${s} 公分，12 條邊的總長是多少公分？`, type: 'num', unit: '公分', answer: s * 12, hint: `${s} × 12。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const l = R(3, 15), w = R(2, 12), h = R(2, 12); return { skill: 'cuboidEdge', prompt: `長方體長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分，12 條邊的總長是多少公分？`, type: 'num', unit: '公分', answer: (l + w + h) * 4, hint: `長、寬、高各有 4 條：(${l} + ${w} + ${h}) × 4。` }; },
        () => { const s = R(2, 12); return { skill: 'cubeFace', prompt: `正方體的邊長是 ${s} 公分，一個面的面積是多少平方公分？`, type: 'num', unit: '平方公分', answer: s * s, hint: `每個面都是正方形：${s} × ${s}。` }; },
        () => { const l = R(6, 15), w = R(3, l - 1), h = R(2, w - 1); return { skill: 'bigFace', prompt: `長方體長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分，最大的一個面面積是多少平方公分？`, type: 'num', unit: '平方公分', answer: l * w, hint: `最大的面是長 × 寬：${l} × ${w}。` }; },
      ]);
      return pickType([
        () => { const s = R(2, 12); return { skill: 'cubeSurface', prompt: `正方體的邊長是 ${s} 公分，6 個面的面積總和是多少平方公分？`, type: 'num', unit: '平方公分', answer: s * s * 6, hint: `一個面 ${s * s}，6 個面：${s * s} × 6。` }; },
        () => { const s = R(2, 20); return { skill: 'edgeToSide', prompt: `一個正方體 12 條邊的總長是 ${s * 12} 公分，它的邊長是多少公分？`, type: 'num', unit: '公分', answer: s, hint: `${s * 12} ÷ 12。` }; },
        () => { const l = R(4, 12), w = R(3, 10), h = R(2, 8); return { skill: 'cuboidSurface', prompt: `長方體長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分，6 個面的面積總和是多少平方公分？`, type: 'num', unit: '平方公分', answer: (l * w + l * h + w * h) * 2, hint: `相對的面一樣大：(${l}×${w} + ${l}×${h} + ${w}×${h}) × 2。` }; },
      ]);
    },
  };

  // ==================== 四則運算 ====================
  T.order = {
    name: '四則運算', code: 'R-5-2',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(10, 99), b = R(2, 9), c = R(2, 9); return { skill: 'mulFirst', prompt: `${a} + ${b} × ${c} = ？`, type: 'num', answer: a + b * c, hint: `先乘後加：${b} × ${c} = ${b * c}，再加 ${a}。` }; },
        () => { const b = R(2, 9), q = R(2, 12), a = R(b * q + 5, 200); return { skill: 'divFirst', prompt: `${a} − ${b * q} ÷ ${b} = ？`, type: 'num', answer: a - q, hint: `先除後減：${b * q} ÷ ${b} = ${q}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(2, 20), b = R(2, 20), c = R(2, 9); return { skill: 'paren', prompt: `(${a} + ${b}) × ${c} = ？`, type: 'num', answer: (a + b) * c, hint: `先算括號：${a} + ${b} = ${a + b}。` }; },
        () => { const a = R(11, 99), c = R(2, 9); const b = R(2, 9) * 10 - a % 10; if (b <= 0) return T.order.gen(2); return { skill: 'distrib', prompt: `${c} × ${a} + ${c} × ${b} = ${c} × (${a} + ${b}) = ？`, type: 'num', answer: c * (a + b), hint: `${a} + ${b} = ${a + b}，再乘 ${c}。` }; },
        () => { const c = R(2, 9), q = R(3, 20), a = R(1, c * q - 1); return { skill: 'parenDiv', prompt: `(${a} + ${c * q - a}) ÷ ${c} = ？`, type: 'num', answer: q, hint: `先算括號：${c * q}，再除以 ${c}。` }; },
      ]);
      return pickType([
        () => { const n = R(2, 9), x = R(2, 15), k = R(1, Math.min(50, x * n - 1)); return { skill: 'unknown', prompt: `□ × ${n} − ${k} = ${x * n - k}，□是多少？`, type: 'num', answer: x, hint: `先加回 ${k}：${x * n}，再除以 ${n}。` }; },
        () => { const price = R(15, 60), n = R(2, 6), m = R(2, 6), pen = R(5, 20); return { skill: 'shopWord', prompt: `買 ${n} 本 ${price} 元的筆記本和 ${m} 枝 ${pen} 元的筆，共要付多少元？`, type: 'num', unit: '元', answer: price * n + pen * m, hint: `${price} × ${n} + ${pen} × ${m}。` }; },
        () => { const a = R(25, 99), b = 100 - a, c = R(2, 9); return { skill: 'smart', prompt: `用簡便的方法算：${a} × ${c} + ${b} × ${c} = ？`, type: 'num', answer: 100 * c, hint: `(${a} + ${b}) × ${c} = 100 × ${c}。` }; },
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
  DK.QB.math_5b = { topics: T, make, grade: 5, semester: '下', subject: 'math' };
})(window.DK);

// 測試版：主題代號加上 g5b-，才不會和其他年級的主題代號（multiply、fraction…）重複
(function (DK) {
  const m = DK.QB.math_5b, T2 = {}, make = m.make;
  Object.keys(m.topics).forEach((k) => (T2['g5b-' + k] = m.topics[k]));
  m.topics = T2;
  m.make = (topic, tier) => { const q = make(topic.replace(/^g5b-/, ''), tier); q.sig = topic + q.sig.slice(q.topic.length); q.topic = topic; return q; };
})(window.DK);
