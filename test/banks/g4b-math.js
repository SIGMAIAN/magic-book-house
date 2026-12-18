// 四年級下學期數學題庫（題目產生器）— 測試版用，正式版不載入（由 qbank-tools/src/四下/grade4b-math.js 複製，不要手改）
// 四年級下學期數學題庫（題目產生器）— 測試版用，正式版不載入
// 對照 108 課綱第二學習階段數學「學習內容」，不分出版社。題目由程式隨機產生。課綱代碼待校對。
(function (DK) {
  const R = DK.rand, P = DK.pick;
  const pickType = (list) => P(list)();
  const choiceOf = (answer, gen) => DK.distractors(answer, gen, 3);
  const frac = (a, b) => `${b} 分之 ${a}`;
  // 整數部分是 0 時只寫分數（不寫「0 又」）
  const mixed = (w, a, b) => (a ? (w ? `${w} 又 ${b} 分之 ${a}` : frac(a, b)) : `${w}`);
  const d2 = (n) => (n / 100).toFixed(2);
  const dTrim = (n) => String(Number((n / 100).toFixed(2)));
  const T = {};

  // ==================== 二位小數 ====================
  T.decimal = {
    name: '二位小數', code: 'N-4-7',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const n = R(101, 999); if (n % 10 === 0) return T.decimal.gen(1); return { skill: 'read', prompt: `${n} 個 0.01 是多少？`, type: 'choice', answer: d2(n), options: choiceOf(d2(n), () => P([(n / 10).toFixed(1), String(n), d2(n + P([1, 10, -1, -10]))])), hint: `100 個 0.01 是 1，${n} 個 0.01 是 ${d2(n)}。` }; },
        () => { const n = R(101, 999); if (n % 10 === 0) return T.decimal.gen(1); const pos = P([['十分位', Math.floor(n / 10) % 10], ['百分位', n % 10]]); return { skill: 'place', prompt: `${d2(n)} 的${pos[0]}數字是多少？`, type: 'num', answer: pos[1], hint: '小數點後第一位是十分位，第二位是百分位。' }; },
        () => { const yuan = R(1, 9), jiao = R(1, 99); return { skill: 'money', prompt: `${yuan} 元 ${jiao} 分，用元表示是幾元？（1 元 = 100 分）`, type: 'choice', answer: d2(yuan * 100 + jiao), options: choiceOf(d2(yuan * 100 + jiao), () => d2(yuan * 100 + P([jiao * 10 % 1000, R(1, 99)])) ), hint: `1 分是 0.01 元，${jiao} 分是 ${d2(jiao)} 元。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(101, 999), b = R(101, 999); if (a === b) return T.decimal.gen(2); return { skill: 'compare', prompt: `在□填入 >、< 或 =：　${d2(a)} □ ${d2(b)}`, type: 'choice', answer: a > b ? '>' : '<', options: ['>', '<', '='], hint: '先比整數，再比十分位，最後比百分位。' }; },
        () => { const a = R(101, 899), b = R(11, 99); return { skill: 'add', prompt: `${d2(a)} + ${d2(b)} = ？`, type: 'choice', answer: d2(a + b), options: choiceOf(d2(a + b), () => d2(a + b + P([10, -10, 1, -1, 100]))), hint: '小數點對齊，再相加。' }; },
        () => { const a = R(301, 999), b = R(11, 299); return { skill: 'sub', prompt: `${d2(a)} − ${d2(b)} = ？`, type: 'choice', answer: d2(a - b), options: choiceOf(d2(a - b), () => { const v = a - b + P([10, -10, 1, -1, 100]); return v > 0 ? d2(v) : undefined; }), hint: '小數點對齊，再相減，不夠減要借位。' }; },
      ]);
      return pickType([
        () => { const m = R(101, 999); return { skill: 'meter', prompt: `${m} 公分是幾公尺？`, type: 'choice', answer: dTrim(m), options: choiceOf(dTrim(m), () => P([String(m / 10), dTrim(m * 10), dTrim(m + 10), String(m)])), hint: `1 公分 = 0.01 公尺，${m} 公分 = ${dTrim(m)} 公尺。` }; },
        () => { const a = R(12, 95), n = R(2, 9); return { skill: 'mul', prompt: `${d2(a)} × ${n} = ？`, type: 'choice', answer: d2(a * n), options: choiceOf(d2(a * n), () => P([(a * n / 10).toFixed(1), d2(a * n + 10), d2(a * n - 1), String(a * n)])), hint: `先算 ${a}×${n}=${a * n}，再點上兩位小數。` }; },
        () => { const pay = P([500, 1000]), a = R(12000, pay * 100 - 100); return { skill: 'change', prompt: `買了 ${d2(a)} 元的東西，付 ${pay} 元，要找回幾元？`, type: 'choice', answer: d2(pay * 100 - a), options: choiceOf(d2(pay * 100 - a), () => d2(pay * 100 - a + P([100, -100, 10, -10]))), hint: `${pay}−${d2(a)}。` }; },
      ]);
    },
  };

  // ==================== 同分母分數加減 ====================
  T.fracAdd = {
    name: '分數的加減', code: 'N-4-5',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b = R(3, 12), a = R(1, b - 1), c = R(1, b - 1); return { skill: 'addNum', prompt: `${frac(a, b)} + ${frac(c, b)} = ${b} 分之□，□是多少？`, type: 'num', answer: a + c, hint: '分母一樣，分子相加。' }; },
        () => { const b = R(3, 12), a = R(2, b * 2), c = R(1, a - 1); return { skill: 'subNum', prompt: `${frac(a, b)} − ${frac(c, b)} = ${b} 分之□，□是多少？`, type: 'num', answer: a - c, hint: '分母一樣，分子相減。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const b = R(3, 9), a = R(1, b - 1), c = R(1, b - 1), w1 = R(1, 4), w2 = R(1, 4); let s = (w1 + w2) * b + a + c; const W = Math.floor(s / b), A = s % b; return { skill: 'mixedAdd', prompt: `${mixed(w1, a, b)} + ${mixed(w2, c, b)} = ？`, type: 'choice', answer: mixed(W, A, b), options: choiceOf(mixed(W, A, b), () => mixed(W + P([-1, 1, 0]), R(1, b - 1), b)), hint: '整數加整數，分數加分數，分子滿分母要進位成 1。' }; },
        () => { const b = R(3, 9), a = R(1, b - 1); const w = R(1, 5); return { skill: 'fromWhole', prompt: `${w} − ${frac(a, b)} = ？`, type: 'choice', answer: mixed(w - 1, b - a, b), options: choiceOf(mixed(w - 1, b - a, b), () => mixed(w - P([0, 1]), R(1, b - 1), b)), hint: `把 1 換成 ${frac(b, b)} 再減。` }; },
      ]);
      return pickType([
        () => { const b = R(4, 10), used = R(1, b - 2), more = R(1, b - 1 - used); return { skill: 'remain', prompt: `一條繩子，第一次用掉全長的 ${frac(used, b)}，第二次用掉 ${frac(more, b)}，還剩下全長的 ${b} 分之□？`, type: 'num', answer: b - used - more, hint: `全部是 ${frac(b, b)}，${b}−${used}−${more}。` }; },
        () => { const b = R(3, 8), w1 = R(2, 5), a = R(1, b - 1), w2 = R(1, w1 - 1), c = R(1, b - 1); const tot = (w1 * b + a) - (w2 * b + c); if (tot <= 0) return T.fracAdd.gen(3); return { skill: 'mixedSub', prompt: `${mixed(w1, a, b)} − ${mixed(w2, c, b)} = ？`, type: 'choice', answer: mixed(Math.floor(tot / b), tot % b, b), options: choiceOf(mixed(Math.floor(tot / b), tot % b, b), () => { const w = Math.floor(tot / b) + P([-1, 1, 0]); return w < 0 ? undefined : mixed(w, R(1, b - 1), b); }), hint: '分子不夠減時，從整數借 1 換成分數。' }; },
      ]);
    },
  };

  // ==================== 周長與面積 ====================
  T.area = {
    name: '周長與面積', code: 'S-4-3',
    codeBy: { sqm: 'N-4-11' },
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const l = R(3, 20), w = R(2, l - 1); return { skill: 'rectArea', prompt: `長方形長 ${l} 公分、寬 ${w} 公分，面積是多少平方公分？`, type: 'num', unit: '平方公分', answer: l * w, hint: `長×寬：${l}×${w}。` }; },
        () => { const s = R(2, 15); return { skill: 'squareArea', prompt: `正方形邊長 ${s} 公分，面積是多少平方公分？`, type: 'num', unit: '平方公分', answer: s * s, hint: `邊長×邊長：${s}×${s}。` }; },
        () => { const l = R(3, 20), w = R(2, l - 1); return { skill: 'rectPerim', prompt: `長方形長 ${l} 公分、寬 ${w} 公分，周長是多少公分？`, type: 'num', unit: '公分', answer: (l + w) * 2, hint: `(長+寬)×2：(${l}+${w})×2。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const w = R(2, 12), l = R(w + 1, 20); return { skill: 'findSide', prompt: `長方形面積是 ${l * w} 平方公分，寬是 ${w} 公分，長是多少公分？`, type: 'num', unit: '公分', answer: l, hint: `面積÷寬：${l * w}÷${w}。` }; },
        () => { const s = R(3, 25); return { skill: 'perimToSide', prompt: `正方形周長是 ${s * 4} 公分，邊長是多少公分？`, type: 'num', unit: '公分', answer: s, hint: `${s * 4}÷4。` }; },
        () => { const m = R(2, 9); return { skill: 'sqm', prompt: `${m} 平方公尺是多少平方公分？`, type: 'num', unit: '平方公分', answer: m * 10000, hint: '1 平方公尺 = 100 公分×100 公分 = 10000 平方公分。' }; },
      ]);
      return pickType([
        () => { const L = R(8, 16), W = R(6, Math.min(12, L - 1)), l = R(3, L - 3), w = R(2, Math.min(W - 3, l - 1)); return { skill: 'cutOut', prompt: `一張長 ${L} 公分、寬 ${W} 公分的長方形紙，剪掉一個長 ${l} 公分、寬 ${w} 公分的長方形，剩下的面積是多少平方公分？`, type: 'num', unit: '平方公分', answer: L * W - l * w, hint: `${L}×${W}−${l}×${w}。` }; },
        () => { const a = R(4, 9), b = R(3, a - 1), c = R(3, 6), d = R(2, c - 1); return { skill: 'Lshape', prompt: `一個 L 形由兩個長方形拼成：一個長 ${a} 公尺、寬 ${b} 公尺，另一個長 ${c} 公尺、寬 ${d} 公尺，總面積是多少平方公尺？`, type: 'num', unit: '平方公尺', answer: a * b + c * d, hint: `分成兩塊算：${a}×${b}+${c}×${d}。` }; },
        () => { const s = R(4, 12), l = s + R(2, 6), w = s * 4 / 2 - l; if (w <= 0 || w === l) return T.area.gen(3); return { skill: 'samePerim', prompt: `一個長方形的長是 ${l} 公分，它的周長和邊長 ${s} 公分的正方形一樣，長方形的寬是多少公分？`, type: 'num', unit: '公分', answer: w, hint: `周長 ${s * 4}，長+寬=${s * 2}，寬=${s * 2}−${l}。` }; },
      ]);
    },
  };

  // ==================== 時間的計算 ====================
  T.time = {
    name: '時間的計算', code: 'N-4-13',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const h = R(1, 5); return { skill: 'h2m', prompt: `${h} 小時是幾分鐘？`, type: 'num', unit: '分鐘', answer: h * 60, hint: `1 小時 = 60 分鐘，${h}×60。` }; },
        () => { const m = R(2, 9); return { skill: 'm2s', prompt: `${m} 分鐘是幾秒？`, type: 'num', unit: '秒', answer: m * 60, hint: `1 分鐘 = 60 秒。` }; },
        () => { const d = R(2, 6); return { skill: 'd2h', prompt: `${d} 天是幾小時？`, type: 'num', unit: '小時', answer: d * 24, hint: `1 天 = 24 小時，${d}×24。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const h = R(1, 4), m = R(5, 55); return { skill: 'hm2m', prompt: `${h} 小時 ${m} 分鐘是幾分鐘？`, type: 'num', unit: '分鐘', answer: h * 60 + m, hint: `${h}×60+${m}。` }; },
        () => { const t = R(61, 299); return { skill: 'm2hm', prompt: `${t} 分鐘是幾小時又幾分鐘？`, type: 'choice', answer: `${Math.floor(t / 60)} 小時 ${t % 60} 分鐘`, options: choiceOf(`${Math.floor(t / 60)} 小時 ${t % 60} 分鐘`, () => { const h = Math.floor(t / 60) + P([-1, 1, 0]), m = P([t % 60, (t % 60 + 10) % 60, t % 100]); return h < 1 || h * 60 + m === t ? undefined : `${h} 小時 ${m} 分鐘`; }), hint: `${t}÷60=${Math.floor(t / 60)}…${t % 60}。` }; },
        () => { const sh = R(8, 15), sm = P([0, 10, 20, 30, 40, 50]), dur = R(25, 150); const e = sh * 60 + sm + dur; const fmt = (x) => `${Math.floor(x / 60)} 時 ${String(x % 60).padStart(2, '0')} 分`; return { skill: 'endTime', prompt: `電影 ${fmt(sh * 60 + sm)} 開始，演了 ${dur} 分鐘，幾點幾分結束？`, type: 'choice', answer: fmt(e), options: choiceOf(fmt(e), () => fmt(e + P([10, -10, 60, -60, 30]))), hint: `從開始時間往後加 ${dur} 分鐘，滿 60 分進 1 小時。` }; },
      ]);
      return pickType([
        () => { const sh = R(7, 10), sm = R(0, 59), eh = R(sh + 1, sh + 5), em = R(0, 59); const d = (eh * 60 + em) - (sh * 60 + sm); return { skill: 'duration', prompt: `從上午 ${sh} 時 ${sm} 分到 ${eh > 12 ? '下午 ' + (eh - 12) : (eh === 12 ? '中午 12' : '上午 ' + eh)} 時 ${em} 分，經過了幾分鐘？`, type: 'num', unit: '分鐘', answer: d, hint: '把兩個時刻都換成分鐘再相減。' }; },
        () => { const h = R(13, 23), m = R(0, 59); const ans = `下午 ${h - 12} 時 ${m} 分`; return { skill: 'h24', prompt: `${h}:${String(m).padStart(2, '0')} 是下午幾時幾分？`, type: 'choice', answer: ans, options: choiceOf(ans, () => `${P(['上午', '下午'])} ${P([h - 12, h - 10, h - 2])} 時 ${m} 分`), hint: `24 時制減 12 就是下午的時。` }; },
        () => { const a = R(1, 3), am = R(20, 55), b = R(1, 3), bm = R(20, 55); const tot = (a + b) * 60 + am + bm; return { skill: 'addTime', prompt: `練琴 ${a} 小時 ${am} 分，寫作業 ${b} 小時 ${bm} 分，一共幾分鐘？`, type: 'num', unit: '分鐘', answer: tot, hint: `都換成分鐘：${a * 60 + am}+${b * 60 + bm}。` }; },
      ]);
    },
  };

  // ==================== 四邊形 ====================
  T.quad = {
    name: '四邊形', code: 'S-4-8',
    codeBy: { perpendicular: 'S-4-5', parallel: 'S-4-5' },
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const k = P([['兩組對邊都平行', '平行四邊形'], ['只有一組對邊平行', '梯形'], ['四個角都是直角，四邊一樣長', '正方形'], ['四邊一樣長，但角不一定是直角', '菱形']]); return { skill: 'name', prompt: `一個四邊形「${k[0]}」，最適合叫做什麼？`, type: 'choice', answer: k[1], options: ['平行四邊形', '梯形', '正方形', '菱形'], hint: '看對邊是不是平行、邊長和角有什麼特別。' }; },
        () => { return { skill: 'perpendicular', prompt: '兩條直線相交成直角，這兩條線的關係叫做什麼？', type: 'choice', answer: '互相垂直', options: ['互相垂直', '互相平行', '一樣長', '不相交'], hint: '相交成 90 度就是垂直。' }; },
        () => { return { skill: 'parallel', prompt: '兩條直線一直延長都不會相交，這兩條線的關係叫做什麼？', type: 'choice', answer: '互相平行', options: ['互相平行', '互相垂直', '交叉', '重疊'], hint: '永遠不相交的兩條直線互相平行。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(50, 130); return { skill: 'paraAngle', prompt: `平行四邊形有一個角是 ${a} 度，和它相鄰的角是幾度？`, type: 'num', unit: '度', answer: 180 - a, hint: `平行四邊形相鄰兩角合起來 180 度。` }; },
        () => { const a = R(50, 130); return { skill: 'paraOpp', prompt: `平行四邊形有一個角是 ${a} 度，它的對角是幾度？`, type: 'num', unit: '度', answer: a, hint: '平行四邊形的對角一樣大。' }; },
        () => { const a = R(4, 15), b = R(3, 12); return { skill: 'paraPerim', prompt: `平行四邊形兩邊長是 ${a} 公分和 ${b} 公分，周長是多少公分？`, type: 'num', unit: '公分', answer: (a + b) * 2, hint: `對邊一樣長：(${a}+${b})×2。` }; },
      ]);
      return pickType([
        () => { const a = R(60, 120), b = R(60, 120), c = R(50, 120); const d = 360 - a - b - c; if (d <= 20 || d >= 180) return T.quad.gen(3); return { skill: 'sum360', prompt: `四邊形三個角是 ${a} 度、${b} 度、${c} 度，第四個角是幾度？`, type: 'num', unit: '度', answer: d, hint: `四邊形四個角加起來是 360 度。` }; },
        () => { const q = P([['正方形', '是'], ['長方形', '是'], ['菱形', '是'], ['梯形', '不是']]); return { skill: 'isPara', prompt: `${q[0]}是不是平行四邊形？`, type: 'choice', answer: q[1], options: ['是', '不是'], hint: '兩組對邊都平行才是平行四邊形；梯形只有一組。' }; },
        () => { const s = R(3, 15); return { skill: 'rhombusPerim', prompt: `菱形一邊長 ${s} 公分，周長是多少公分？`, type: 'num', unit: '公分', answer: s * 4, hint: `菱形四邊一樣長：${s}×4。` }; },
      ]);
    },
  };

  // ==================== 四則運算（併式） ====================
  T.order = {
    name: '四則運算', code: 'R-4-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(10, 90), b = R(2, 9), c = R(2, 9); return { skill: 'mulFirst', prompt: `${a}+${b}×${c}=？`, type: 'num', answer: a + b * c, hint: `先乘除後加減：${b}×${c}=${b * c}，再加 ${a}。` }; },
        () => { const b = R(2, 9), c = R(2, 9), a = b * c + R(1, 50); return { skill: 'mulFirstSub', prompt: `${a}−${b}×${c}=？`, type: 'num', answer: a - b * c, hint: `先算 ${b}×${c}=${b * c}。` }; },
        () => { const a = R(2, 20), b = R(2, 20), c = R(2, 9); return { skill: 'paren', prompt: `(${a}+${b})×${c}=？`, type: 'num', answer: (a + b) * c, hint: '有括號先算括號裡面。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const c = R(2, 9), q = R(2, 12), a = R(10, 99); return { skill: 'divFirst', prompt: `${a}+${c * q}÷${c}=？`, type: 'num', answer: a + q, hint: `先算 ${c * q}÷${c}=${q}。` }; },
        () => { const a = R(20, 99), b = R(2, 19), c = R(2, 9); if (a <= b) return T.order.gen(2); return { skill: 'parenSub', prompt: `(${a}−${b})×${c}=？`, type: 'num', answer: (a - b) * c, hint: '先算括號。' }; },
        () => { const a = R(12, 99), b = R(2, 9), c = R(2, 9); return { skill: 'leftRight', prompt: `${a * b}÷${b}×${c}=？`, type: 'num', answer: a * c, hint: '只有乘除時，從左算到右。' }; },
      ]);
      return pickType([
        () => { const p = R(15, 60), n = R(2, 6), q = R(10, 40), m = R(2, 6); const tot = p * n + q * m, pay = Math.ceil(tot / 100) * 100 + 100; return { skill: 'shopping', prompt: `買 ${n} 個 ${p} 元的麵包和 ${m} 瓶 ${q} 元的牛奶，付 ${pay} 元，找回多少元？`, type: 'num', unit: '元', answer: pay - tot, hint: `${pay}−(${p}×${n}+${q}×${m})。` }; },
        () => { const kids = R(3, 8), each = R(2, 6), packs = R(2, 5), per = kids * each * R(1, 2); const total = packs * per; return { skill: 'share', prompt: `有 ${packs} 包糖，每包 ${per} 顆，平分給 ${kids} 個小朋友，每人分到幾顆？`, type: 'num', unit: '顆', answer: total / kids, hint: `${packs}×${per}÷${kids}。` }; },
        () => { const a = R(10, 50), b = R(2, 9), c = R(2, 9), d = R(1, Math.min(20, a + b * c)); return { skill: 'mixedOps', prompt: `${a}+${b}×${c}−${d}=？`, type: 'num', answer: a + b * c - d, hint: `先算 ${b}×${c}，再從左到右加減。` }; },
      ]);
    },
  };

  // ==================== 折線圖 ====================
  const MONTHS = ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月'];
  const makeLine = () => {
    const n = 5, start = R(0, 1), labels = MONTHS.slice(start, start + n);
    let vals; do { vals = labels.map(() => R(10, 40)); } while (new Set(vals).size < n);
    return { title: P(['圖書館每月借書人數', '商店每月賣出的冰淇淋（盒）', '小農每月收成（公斤）']), labels, vals };
  };
  const lineSvg = (d) => {
    const W = 300, H = 160, x = (i) => 30 + i * 60, y = (v) => 140 - v * 3;
    const pts = d.vals.map((v, i) => `${x(i)},${y(v)}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" class="qline"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2"/>${d.vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3"/><text x="${x(i)}" y="${y(v) - 6}" font-size="10" text-anchor="middle">${v}</text><text x="${x(i)}" y="156" font-size="10" text-anchor="middle">${d.labels[i]}</text>`).join('')}</svg>`;
  };
  const lineText = (d) => `折線圖「${d.title}」：${d.labels.map((l, i) => `${l} ${d.vals[i]}`).join('、')}`;
  T.lineChart = {
    name: '折線圖', code: 'D-4-1',
    gen(tier) {
      const d = makeLine(), vis = `<div class="qcaption">${d.title}</div>${lineSvg(d)}`, vt = lineText(d);
      if (tier === 1) return pickType([
        () => { const i = R(0, 4); return { skill: 'read', prompt: `看折線圖，${d.labels[i]}是多少？`, type: 'num', answer: d.vals[i], visual: vis, visualText: vt, hint: `找到${d.labels[i]}那一點。` }; },
        () => { const most = Math.random() < 0.5, s = R(0, 1), win = d.vals.slice(s, s + 4), v = most ? Math.max(...win) : Math.min(...win); if (win.indexOf(v) !== win.lastIndexOf(v)) return T.lineChart.gen(1); const i = s + win.indexOf(v); return { skill: 'most', prompt: `看折線圖，${d.labels[s]}到${d.labels[s + 3]}哪一個月最${most ? '多' : '少'}？`, type: 'choice', answer: d.labels[i], options: d.labels.slice(s, s + 4), visual: vis, visualText: vt, hint: `找最${most ? '高' : '低'}的點。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const i = R(0, 3); const up = d.vals[i + 1] > d.vals[i]; return { skill: 'trend', prompt: `看折線圖，從${d.labels[i]}到${d.labels[i + 1]}，是上升還是下降？`, type: 'choice', answer: up ? '上升' : '下降', options: ['上升', '下降', '不變'], visual: vis, visualText: vt, hint: '線往上是上升，往下是下降。' }; },
        () => { const i = R(0, 3); return { skill: 'diff', prompt: `看折線圖，${d.labels[i]}和${d.labels[i + 1]}相差多少？`, type: 'num', answer: Math.abs(d.vals[i + 1] - d.vals[i]), visual: vis, visualText: vt, hint: '大的減小的。' }; },
      ]);
      return pickType([
        () => { const diffs = d.vals.slice(1).map((v, i) => Math.abs(v - d.vals[i])); const m = Math.max(...diffs); if (diffs.indexOf(m) !== diffs.lastIndexOf(m)) return T.lineChart.gen(3); const i = diffs.indexOf(m); const ans = `${d.labels[i]}到${d.labels[i + 1]}`; return { skill: 'biggestChange', prompt: '看折線圖，哪兩個相鄰月份之間變化最大？', type: 'choice', answer: ans, options: d.labels.slice(0, 4).map((l, k) => `${l}到${d.labels[k + 1]}`), visual: vis, visualText: vt, hint: '線最陡的那一段變化最大。' }; },
        () => { return { skill: 'total', prompt: '看折線圖，五個月一共是多少？', type: 'num', answer: d.vals.reduce((s, v) => s + v, 0), visual: vis, visualText: vt, hint: `${d.vals.join('+')}。` }; },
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
  DK.QB.math_4b = { topics: T, make, grade: 4, semester: '下', subject: 'math' };
})(window.DK);

// 測試版：主題代號加上 g4b-，才不會和其他年級的主題代號（multiply、fraction…）重複
(function (DK) {
  const m = DK.QB.math_4b, T2 = {}, make = m.make;
  Object.keys(m.topics).forEach((k) => (T2['g4b-' + k] = m.topics[k]));
  m.topics = T2;
  m.make = (topic, tier) => { const q = make(topic.replace(/^g4b-/, ''), tier); q.sig = topic + q.sig.slice(q.topic.length); q.topic = topic; return q; };
})(window.DK);
