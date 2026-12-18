// 四年級上學期數學題庫（題目產生器）— 測試版用，正式版不載入（由 qbank-tools/src/四上/grade4a-math.js 複製，不要手改）
// 四年級上學期數學題庫（題目產生器）— 測試版用，正式版不載入
// 對照 108 課綱第二學習階段數學「學習內容」，不分出版社。題目由程式隨機產生。課綱代碼待校對。
(function (DK) {
  const R = DK.rand, P = DK.pick;
  const pickType = (list) => P(list)();
  const choiceOf = (answer, gen) => DK.distractors(answer, gen, 3);
  const frac = (a, b) => `${b} 分之 ${a}`;
  const mixed = (w, a, b) => `${w} 又 ${b} 分之 ${a}`;
  // 整數部分是 0 時只寫分數（不寫「0 又」）
  const mixedOrFrac = (w, a, b) => (w ? mixed(w, a, b) : frac(a, b));
  const comma = (n) => n.toLocaleString('en-US');
  const T = {};

  // ==================== 大數（萬、億） ====================
  const PLACES = ['個', '十', '百', '千', '萬', '十萬', '百萬', '千萬', '億'];
  const zhBig = (n) => {
    // 只寫到億，例：3 億 2050 萬 400
    const yi = Math.floor(n / 1e8), wan = Math.floor((n % 1e8) / 1e4), ge = n % 1e4;
    let s = '';
    if (yi) s += `${yi} 億 `;
    if (wan) s += `${wan} 萬 `;
    if (ge || !s) s += `${ge}`;
    return s.trim();
  };
  T.bignum = {
    name: '一億以內的數', code: 'N-4-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const n = R(10, 9999) * 1e4 + R(0, 9999); return { skill: 'readWan', prompt: `「${zhBig(n)}」用數字寫是多少？`, type: 'choice', answer: comma(n), options: choiceOf(comma(n), () => comma(P([n + 1e4, n - 1e4, n * 10, Math.floor(n / 10), n + 1e5].filter((x) => x > 0 && x < 1e8)))), hint: '萬的前面寫萬位以上的數，後面補足四位。' }; },
        () => { const k = R(4, 7), d = R(1, 9), n = d * 10 ** k + R(0, 10 ** k - 1); const pos = PLACES[k]; return { skill: 'place', prompt: `${comma(n)} 的最高位是哪一位？`, type: 'choice', answer: pos + '位', options: choiceOf(pos + '位', () => P(PLACES.slice(2, 8)) + '位'), hint: `從個位往左數，第 ${k + 1} 位是${pos}位。` }; },
        () => { const n = R(1, 99) * 1e4; return { skill: 'howManyWan', prompt: `${comma(n)} 是幾個一萬？`, type: 'num', unit: '個', answer: n / 1e4, hint: `${comma(n)} 去掉後面四個 0。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const k = R(4, 7), digits = String(R(10 ** (k), 10 ** (k + 1) - 1)), i = R(0, digits.length - 2), place = PLACES[digits.length - 1 - i], d = Number(digits[i]); if (!d) return T.bignum.gen(2); const n = Number(digits); return { skill: 'digitValue', prompt: `${comma(n)} 裡，${place}位的數字是多少？`, type: 'num', answer: d, hint: `從個位往左找到${place}位。` }; },
        () => { const a = R(1000, 9999) * 1e4 + R(0, 9999); let b = a + P([-1, 1]) * R(1, 9) * 10 ** R(0, 6); if (b < 1e7 || b >= 1e8) b = a + (a > 5e7 ? -12345 : 12345); const ans = a > b ? '>' : '<'; return { skill: 'compare', prompt: `在□填入 >、< 或 =：　${comma(a)} □ ${comma(b)}`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: '位數一樣，從最高位開始一位一位比。' }; },
        () => { const n = R(1, 9) * 1e7; return { skill: 'wanRead', prompt: `${comma(n)} 讀作幾萬？`, type: 'num', unit: '萬', answer: n / 1e4, hint: '1 萬是 1 後面 4 個 0。' }; },
      ]);
      return pickType([
        () => { const n = R(1, 8) * 1e7 + R(0, 9) * 1e6; const step = P([1e4, 1e5, 1e6]); const name = { 10000: '一萬', 100000: '十萬', 1000000: '一百萬' }[step]; return { skill: 'countBy', prompt: `${comma(n)} 再加${name}是多少？`, type: 'choice', answer: comma(n + step), options: choiceOf(comma(n + step), () => comma(n + P([1e3, 1e4, 1e5, 1e6, 1e7].filter((x) => x !== step)))), hint: `${name}要加在對的位置上。` }; },
        () => { const w = R(100, 9999); return { skill: 'wanToNum', prompt: `${w} 萬是多少個一千？`, type: 'num', unit: '個', answer: w * 10, hint: '1 萬是 10 個一千。' }; },
        () => { const ds = DK.shuffle([R(1, 9), R(0, 9), R(0, 9), R(0, 9), R(0, 9)]); if (new Set(ds).size < 5 || !ds.some((x) => x)) return T.bignum.gen(3); const big = Number([...ds].sort((a, b) => b - a).join('')); return { skill: 'makeBiggest', prompt: `用 ${ds.join('、')} 五張數字卡各一次，排出最大的五位數是多少？`, type: 'num', answer: big, hint: '大的數字放在越高的位。' }; },
      ]);
    },
  };

  // ==================== 乘法（多位數乘多位數） ====================
  T.multiply = {
    name: '多位數乘法', code: 'N-4-2',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(12, 99), b = R(11, 39); return { skill: 'twoByTwo', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: `先算 ${a}×${b % 10}，再算 ${a}×${Math.floor(b / 10) * 10}，最後相加。` }; },
        () => { const a = R(11, 99), b = R(2, 9) * 10; return { skill: 'byTens', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: `${a}×${b / 10}=${a * b / 10}，再補一個 0。` }; },
        () => { const a = R(2, 9) * 100, b = R(2, 9) * 10; return { skill: 'zeros', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: `${a / 100}×${b / 10}=${a * b / 1000}，後面補三個 0。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(102, 999), b = R(12, 99); return { skill: 'threeByTwo', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: '用直式，先乘個位，再乘十位（往左移一格），最後相加。' }; },
        () => { const p = R(120, 480), n = R(12, 45); return { skill: 'price', prompt: `一張門票 ${p} 元，全班 ${n} 人一共要付多少元？`, type: 'num', unit: '元', answer: p * n, hint: `${p}×${n}。` }; },
      ]);
      return pickType([
        () => { const a = R(101, 999), b = R(101, 399); return { skill: 'threeByThree', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: '三位數乘三位數，分三段乘，再把三段加起來。' }; },
        () => { const box = R(24, 60), row = R(12, 25), n = R(3, 8); return { skill: 'twoStep', prompt: `一箱有 ${row} 排，每排 ${box} 瓶，${n} 箱一共有幾瓶？`, type: 'num', unit: '瓶', answer: box * row * n, hint: `先算一箱 ${box}×${row}=${box * row}，再乘 ${n}。` }; },
        () => { const a = R(25, 99), b = R(12, 48); return { skill: 'estimate', prompt: `${a}×${b} 的積最接近下面哪一個數？`, type: 'choice', answer: comma(Math.round(a / 10) * 10 * Math.round(b / 10) * 10), options: choiceOf(comma(Math.round(a / 10) * 10 * Math.round(b / 10) * 10), () => comma(Math.round(a / 10) * 10 * Math.round(b / 10) * 10 * P([10, 2]) + P([0, 100]))), sigKey: `${a}x${b}`, hint: `把 ${a} 和 ${b} 都想成最接近的整十數再乘。` }; },
      ]);
    },
  };

  // ==================== 除法（除數是二位數） ====================
  T.divide = {
    name: '多位數除法', code: 'N-4-2',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b = R(2, 9) * 10, q = R(2, 9); return { skill: 'byTens', prompt: `${b * q}÷${b}=？`, type: 'num', answer: q, hint: `${b * q / 10}÷${b / 10}=${q}。` }; },
        () => { const b = R(11, 25), q = R(2, 9); return { skill: 'oneDigitQ', prompt: `${b * q}÷${b}=？`, type: 'num', answer: q, hint: `想 ${b}×?=${b * q}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const b = R(12, 48), q = R(12, 40), r = R(1, b - 1); return { skill: 'quot', prompt: `${b * q + r}÷${b}，商是多少？`, type: 'num', answer: q, hint: `${b}×${q}=${b * q}，餘 ${r}。` }; },
        () => { const b = R(12, 48), q = R(12, 40), r = R(1, b - 1); return { skill: 'rem', prompt: `${b * q + r}÷${b}，餘數是多少？`, type: 'num', answer: r, hint: `${b}×${q}=${b * q}，${b * q + r}−${b * q}=${r}。` }; },
        () => { const b = R(12, 30), q = R(11, 99); return { skill: 'exact', prompt: `${b * q}÷${b}=？`, type: 'num', answer: q, hint: '用直式，先試商，再驗算。' }; },
      ]);
      return pickType([
        () => { const b = R(15, 45), q = R(12, 40), r = R(1, b - 1); return { skill: 'ceil', prompt: `${b * q + r} 位學生去參觀，每輛遊覽車坐 ${b} 人，最少要幾輛車？`, type: 'num', unit: '輛', answer: q + 1, hint: `${b * q + r}÷${b}=${q}…${r}，剩下的人也要坐一輛。` }; },
        () => { const b = R(12, 35), q = R(12, 40), r = R(1, b - 1); return { skill: 'floor', prompt: `有 ${b * q + r} 元，一本筆記本 ${b} 元，最多可以買幾本？`, type: 'num', unit: '本', answer: q, hint: `${b * q + r}÷${b}=${q}…${r}，剩下的錢不夠再買一本。` }; },
        () => { const b = R(12, 48), q = R(11, 60), r = R(0, b - 1); return { skill: 'check', prompt: `□÷${b}=${q}…${r}，□是多少？`, type: 'num', answer: b * q + r, hint: `被除數 = 除數×商＋餘數 = ${b}×${q}+${r}。` }; },
      ]);
    },
  };

  // ==================== 角度 ====================
  T.angle = {
    name: '角度', code: 'S-4-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const k = P([['直角', 90], ['平角', 180], ['周角', 360]]); return { skill: 'special', prompt: `一個${k[0]}是幾度？`, type: 'num', unit: '度', answer: k[1], hint: '直角 90 度，平角 180 度，周角 360 度。' }; },
        () => { const a = P([R(10, 85), R(95, 175), 90]); const kind = a < 90 ? '銳角' : a === 90 ? '直角' : '鈍角'; return { skill: 'classify', prompt: `${a} 度的角是哪一種角？`, type: 'choice', answer: kind, options: ['銳角', '直角', '鈍角', '平角'], hint: '比 90 度小是銳角，等於 90 度是直角，比 90 度大、比 180 度小是鈍角。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(15, 75); return { skill: 'complement', prompt: `一個直角被分成兩個角，其中一個是 ${a} 度，另一個是幾度？`, type: 'num', unit: '度', answer: 90 - a, hint: `90−${a}=${90 - a}。` }; },
        () => { const a = R(20, 160); return { skill: 'straight', prompt: `一個平角被分成兩個角，其中一個是 ${a} 度，另一個是幾度？`, type: 'num', unit: '度', answer: 180 - a, hint: `180−${a}=${180 - a}。` }; },
        () => { const a = R(20, 80), b = R(20, 80); return { skill: 'add', prompt: `${a} 度的角和 ${b} 度的角拼在一起，合起來是幾度？`, type: 'num', unit: '度', answer: a + b, hint: `${a}+${b}。` }; },
      ]);
      return pickType([
        () => { const h = P([1, 2, 3, 4, 5, 6]); return { skill: 'clockAngle', prompt: `時鐘在 ${h} 點整，時針和分針之間（比較小的那個角）是幾度？`, type: 'num', unit: '度', answer: h * 30, hint: `時鐘一大格是 30 度，${h} 點整差 ${h} 大格。` }; },
        () => { const t = P([['向右轉半圈', 180], ['向右轉一圈', 360], ['向右轉四分之一圈', 90], ['向右轉四分之三圈', 270]]); return { skill: 'turn', prompt: `小明${t[0]}，他轉了幾度？`, type: 'num', unit: '度', answer: t[1], hint: '轉一圈是 360 度。' }; },
        () => { const a = R(200, 340); return { skill: 'reflex', prompt: `一個周角裡，一邊的角是 ${a} 度，另一邊是幾度？`, type: 'num', unit: '度', answer: 360 - a, hint: `360−${a}。` }; },
      ]);
    },
  };

  // ==================== 三角形 ====================
  T.triangle = {
    name: '三角形', code: 'S-4-7',
    // 用到三角形內角和的題另加 S-5-1（挑戰）
    codeBy: { thirdAngle: 'S-4-7、S-5-1', rightThird: 'S-4-7、S-5-1', isoBase: 'S-4-7、S-5-1', canForm: 'S-4-7、S-5-1' },
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const s = R(3, 15); return { skill: 'equilateral', prompt: `一個三角形三條邊都是 ${s} 公分，它是什麼三角形？`, type: 'choice', answer: '正三角形', options: ['正三角形', '直角三角形', '鈍角三角形', '不是三角形'], hint: '三邊一樣長是正三角形。' }; },
        () => { const k = P([['有一個角是直角', '直角三角形'], ['三個角都是銳角', '銳角三角形'], ['有一個角是鈍角', '鈍角三角形']]); return { skill: 'byAngle', prompt: `一個三角形${k[0]}，它是什麼三角形？`, type: 'choice', answer: k[1], options: ['直角三角形', '銳角三角形', '鈍角三角形', '正方形'], hint: '看最大的角是直角、銳角還是鈍角。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(30, 80), b = R(30, 80); if (a + b >= 170) return T.triangle.gen(2); return { skill: 'thirdAngle', prompt: `三角形兩個角是 ${a} 度和 ${b} 度，第三個角是幾度？`, type: 'num', unit: '度', answer: 180 - a - b, hint: `三角形三個角加起來是 180 度：180−${a}−${b}。` }; },
        () => { const a = R(20, 70); return { skill: 'rightThird', prompt: `直角三角形其中一個銳角是 ${a} 度，另一個銳角是幾度？`, type: 'num', unit: '度', answer: 90 - a, hint: `直角 90 度，剩下兩角合起來 90 度：90−${a}。` }; },
        () => { const s = R(3, 20); return { skill: 'perimeter', prompt: `正三角形一邊長 ${s} 公分，周長是幾公分？`, type: 'num', unit: '公分', answer: s * 3, hint: `三邊一樣長：${s}×3。` }; },
      ]);
      return pickType([
        () => { const top = P([40, 50, 60, 70, 80, 100, 120]); return { skill: 'isoBase', prompt: `等腰三角形的頂角是 ${top} 度，一個底角是幾度？`, type: 'num', unit: '度', answer: (180 - top) / 2, hint: `兩個底角一樣大：(180−${top})÷2。` }; },
        () => { const leg = R(5, 15), base = R(3, leg * 2 - 1); return { skill: 'isoPerim', prompt: `等腰三角形兩腰各長 ${leg} 公分，底邊長 ${base} 公分，周長是幾公分？`, type: 'num', unit: '公分', answer: leg * 2 + base, hint: `${leg}+${leg}+${base}。` }; },
        () => { const x = R(2, 6), y = R(2, 6), z = P([x + y + R(1, 3), x + y, R(Math.abs(x - y) + 1, x + y - 1)]); const ok = x + y > z && x + z > y && y + z > x; return { skill: 'canForm', prompt: `用 ${x} 公分、${y} 公分、${z} 公分的三根吸管，能不能圍成三角形？`, type: 'choice', answer: ok ? '能' : '不能', options: ['能', '不能'], hint: '兩根短的加起來要比最長的長，才圍得起來。' }; },
      ]);
    },
  };

  // ==================== 概數 ====================
  const roundTo = (n, u, how) => how === '四捨五入' ? Math.round(n / u) * u : how === '無條件進入' ? Math.ceil(n / u) * u : Math.floor(n / u) * u;
  T.approx = {
    name: '概數', code: 'N-4-4',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const n = R(101, 9999), u = P([10, 100]); const name = u === 10 ? '十位' : '百位'; return { skill: 'round', prompt: `${n} 用四捨五入法取概數到${name}，是多少？`, type: 'num', answer: roundTo(n, u, '四捨五入'), hint: `看${u === 10 ? '個位' : '十位'}，4 以下捨去，5 以上進位。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const n = R(1001, 99999), u = P([100, 1000]); const name = u === 100 ? '百位' : '千位'; const how = P(['無條件進入', '無條件捨去']); const a = roundTo(n, u, how); if (a === n) return T.approx.gen(2); return { skill: 'ceilFloor', prompt: `${n} 用${how}法取概數到${name}，是多少？`, type: 'num', answer: a, hint: how === '無條件進入' ? `${name}後面不是 0，就進 1。` : `${name}後面的數全部捨去。` }; },
        () => { const n = R(10001, 99999), u = 1000; return { skill: 'round1000', prompt: `${n} 用四捨五入法取概數到千位，是多少？`, type: 'num', answer: roundTo(n, u, '四捨五入'), hint: '看百位，4 以下捨去，5 以上進位。' }; },
      ]);
      return pickType([
        () => { const per = R(31, 49), n = R(101, 449); const need = Math.ceil(n / per); return { skill: 'ceilApply', prompt: `${n} 個蘋果，每箱裝 ${per} 個，要全部裝完，最少要幾箱？`, type: 'num', unit: '箱', answer: need, hint: '剩下的也要一箱，用無條件進入。' }; },
        () => { const a = R(1201, 4899), b = R(1201, 4899); const ra = Math.round(a / 1000) * 1000, rb = Math.round(b / 1000) * 1000; return { skill: 'estSum', prompt: `${a}+${b}，先把兩個數用四捨五入取概數到千位，再相加，大約是多少？`, type: 'num', answer: ra + rb, hint: `${a}≈${ra}，${b}≈${rb}。` }; },
      ]);
    },
  };

  // ==================== 分數（假分數、帶分數） ====================
  T.fraction = {
    name: '假分數與帶分數', code: 'N-4-5',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b = R(2, 9), a = P([R(1, b - 1), b, R(b + 1, b * 3)]); const kind = a < b ? '真分數' : '假分數'; return { skill: 'kind', prompt: `${frac(a, b)} 是真分數還是假分數？`, type: 'choice', answer: kind, options: ['真分數', '假分數'], hint: '分子比分母小是真分數；分子等於或大於分母是假分數。' }; },
        () => { const b = R(2, 9); return { skill: 'whole', prompt: `${frac(b, b)} 等於多少？`, type: 'num', answer: 1, hint: '分子分母一樣，就是 1 個整體。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const b = R(2, 9), w = R(1, 5), a = R(1, b - 1); const n = w * b + a; return { skill: 'toMixed', prompt: `${frac(n, b)} 化成帶分數是多少？`, type: 'choice', answer: mixed(w, a, b), options: choiceOf(mixed(w, a, b), () => mixedOrFrac(w + P([-1, 1, 0]), R(1, b - 1), b)), hint: `${n}÷${b}=${w}…${a}，整數 ${w}，分子 ${a}。` }; },
        () => { const b = R(2, 9), w = R(1, 5), a = R(1, b - 1); return { skill: 'toImproper', prompt: `${mixed(w, a, b)} 化成假分數，分子是多少？（分母是 ${b}）`, type: 'num', answer: w * b + a, hint: `${w}×${b}+${a}=${w * b + a}。` }; },
      ]);
      return pickType([
        () => { const b = R(3, 9), a = R(1, b - 1), c = R(1, b - 1); const w1 = R(1, 4), w2 = R(1, 4); const v1 = w1 * b + a, v2 = w2 * b + c; if (v1 === v2) return T.fraction.gen(3); return { skill: 'compare', prompt: `在□填入 >、< 或 =：　${mixed(w1, a, b)} □ ${frac(v2, b)}`, type: 'choice', answer: v1 > v2 ? '>' : '<', options: ['>', '<', '='], hint: `把 ${mixed(w1, a, b)} 化成 ${frac(v1, b)} 再比。` }; },
        () => { const b = R(2, 8), n = R(2, 6); return { skill: 'numberLine', prompt: `數線上從 0 到 1 平分成 ${b} 格，往右數 ${b * n} 格，是整數幾？`, type: 'num', answer: n, hint: `每 ${b} 格是 1，${b * n} 格是 ${n}。` }; },
      ]);
    },
  };

  // ---------- 對外介面 ----------
  const make = (topic, tier) => {
    const t = T[topic];
    const q = t.gen(DK.clamp(tier, 1, 3));
    q.topic = topic; q.tier = tier; q.element = 'math'; q.id = DK.uid();
    if (q.type === 'choice') q.answer = String(q.answer);
    q.sig = `${topic}|${q.prompt}|${q.answer}${q.sigKey ? '|' + q.sigKey : ''}`;
    q.skill = q.skill || 'main';
    return q;
  };
  Object.values(T).forEach((t) => (t.subject = 'math'));
  DK.QB = DK.QB || {};
  DK.QB.math_4a = { topics: T, make, grade: 4, semester: '上', subject: 'math' };
})(window.DK);

// 測試版：主題代號加上 g4a-，才不會和其他年級的主題代號（multiply、fraction…）重複
(function (DK) {
  const m = DK.QB.math_4a, T2 = {}, make = m.make;
  Object.keys(m.topics).forEach((k) => (T2['g4a-' + k] = m.topics[k]));
  m.topics = T2;
  m.make = (topic, tier) => { const q = make(topic.replace(/^g4a-/, ''), tier); q.sig = topic + q.sig.slice(q.topic.length); q.topic = topic; return q; };
})(window.DK);
