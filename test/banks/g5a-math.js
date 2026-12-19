// 五年級上學期數學題庫（題目產生器）— 測試版用，正式版不載入（由 qbank-tools/src/五上/grade5a-math.js 複製，不要手改）
// 五年級上學期數學題庫（題目產生器）— 測試版用，正式版不載入
// 對照 108 課綱第三學習階段數學「學習內容」，不分出版社。題目由程式隨機產生。課綱代碼待校對。
(function (DK) {
  const R = DK.rand, P = DK.pick;
  const pickType = (list) => P(list)();
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const frac = (a, b) => `${b} 分之 ${a}`;
  // 分數答案一律化成最簡；大於 1 用帶分數；整數就寫整數；不會出現「0 又」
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
  // 選項：數值不能和答案一樣大（避免第二個正確答案），選項彼此數值也不重複，不能是 0 或負數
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
  const co = (b) => { let a; do a = R(1, b - 1); while (gcd(a, b) !== 1); return a; }; // 分子和分母互質，題目裡的分數都是最簡
  const factors = (n) => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
  const isPrime = (n) => n > 1 && factors(n).length === 2;
  const T = {};

  // ==================== 因數與倍數 ====================
  T.factor = {
    name: '因數與倍數', code: 'N-5-3',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const n = P([12, 15, 16, 18, 20, 21, 24, 27, 28, 30, 32, 35, 36, 40, 42, 44, 45, 48, 50, 52, 54, 56, 60, 63, 64, 66, 70, 72, 75, 80, 84, 90, 96, 100]); const f = factors(n); return { skill: 'countFactors', prompt: `${n} 的因數一共有幾個？`, type: 'num', answer: f.length, hint: `能整除 ${n} 的數都是因數：${f.join('、')}。` }; },
        () => { const n = P([18, 20, 24, 30, 36, 40, 42, 48, 56, 60]); const f = factors(n).filter((x) => x > 1 && x < n); const a = P(f); return { skill: 'pickFactor', prompt: `下面哪一個是 ${n} 的因數？`, type: 'choice', answer: String(a), options: choiceOf(String(a), () => { const x = R(2, n - 1); return n % x ? String(x) : null; }), hint: `${n} ÷ ${a} = ${n / a}，可以整除，所以 ${a} 是 ${n} 的因數。` }; },
        () => { const k = R(3, 12), m = R(3, 15); const a = k * m; return { skill: 'pickMultiple', prompt: `下面哪一個是 ${k} 的倍數？`, type: 'choice', answer: String(a), options: choiceOf(String(a), () => { const x = a + R(-k + 1, k - 1); return x > 0 && x % k ? String(x) : null; }), hint: `${k} × ${m} = ${a}，所以 ${a} 是 ${k} 的倍數。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const g = R(2, 9), a = R(2, 7), b = R(2, 7); if (gcd(a, b) !== 1 || a === b) return T.factor.gen(2); const x = g * a, y = g * b; return { skill: 'gcd', prompt: `${x} 和 ${y} 的最大公因數是多少？`, type: 'num', answer: g, hint: `${x} 和 ${y} 共同的因數中，最大的是 ${g}。` }; },
        () => { const a = R(2, 12), b = R(2, 12); if (a === b || a % b === 0 || b % a === 0) return T.factor.gen(2); return { skill: 'lcm', prompt: `${a} 和 ${b} 的最小公倍數是多少？`, type: 'num', answer: lcm(a, b), hint: `列出 ${a} 和 ${b} 的倍數，第一個共同的是 ${lcm(a, b)}。` }; },
        () => { const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]; const p = P(primes); return { skill: 'prime', prompt: '下面哪一個是質數？', type: 'choice', answer: String(p), options: choiceOf(String(p), () => { const x = R(4, 50); return isPrime(x) ? null : String(x); }), hint: `質數只有 1 和自己兩個因數，${p} 就是。` }; },
      ]);
      return pickType([
        () => { const g = R(3, 12), a = R(2, 6), b = R(2, 6); if (gcd(a, b) !== 1 || a === b) return T.factor.gen(3); return { skill: 'gcdWord', prompt: `有 ${g * a} 顆糖和 ${g * b} 塊餅乾，要平分給一些小朋友，每人分到的糖一樣多、餅乾也一樣多，而且都沒有剩，最多可以分給幾個小朋友？`, type: 'num', unit: '人', answer: g, hint: `找 ${g * a} 和 ${g * b} 的最大公因數。` }; },
        () => { const a = R(4, 15), b = R(4, 15); if (a === b || a % b === 0 || b % a === 0) return T.factor.gen(3); return { skill: 'lcmWord', prompt: `甲公車每 ${a} 分鐘發一班，乙公車每 ${b} 分鐘發一班。兩班車同時發車後，至少再過幾分鐘會再一起發車？`, type: 'num', unit: '分鐘', answer: lcm(a, b), hint: `找 ${a} 和 ${b} 的最小公倍數。` }; },
        () => { const k = R(3, 9), top = P([50, 60, 80, 100]); return { skill: 'countMultiples', prompt: `1 到 ${top} 之中，${k} 的倍數一共有幾個？`, type: 'num', answer: Math.floor(top / k), hint: `${top} ÷ ${k} = ${Math.floor(top / k)}…${top % k}，所以有 ${Math.floor(top / k)} 個。` }; },
      ]);
    },
  };

  // ==================== 多邊形與扇形 ====================
  const REG = [3, 4, 5, 6, 8, 9, 10, 12];
  T.polygon = {
    name: '多邊形與扇形', code: 'S-5-2',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(30, 100), b = R(20, 150 - a); return { skill: 'tri3rd', prompt: `三角形有兩個角是 ${a} 度和 ${b} 度，第三個角是幾度？`, type: 'num', unit: '度', answer: 180 - a - b, hint: `三角形三個內角和是 180 度：180 − ${a} − ${b}。` }; },
        () => { const a = R(60, 120), b = R(60, 120), c = R(60, 120); const d = 360 - a - b - c; if (d < 30 || d > 170) return T.polygon.gen(1); return { skill: 'quad4th', prompt: `四邊形有三個角是 ${a} 度、${b} 度、${c} 度，第四個角是幾度？`, type: 'num', unit: '度', answer: d, hint: `四邊形四個內角和是 360 度：360 − ${a} − ${b} − ${c}。` }; },
        () => { const n = R(5, 10); return { skill: 'vertices', prompt: `一個 ${n} 邊形有幾個頂點？`, type: 'num', unit: '個', answer: n, hint: `幾邊形就有幾個頂點，${n} 邊形有 ${n} 個頂點。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const n = R(5, 12); return { skill: 'angleSum', prompt: `${n} 邊形的內角和是幾度？`, type: 'num', unit: '度', answer: (n - 2) * 180, hint: `從一個頂點畫對角線，可以分成 ${n - 2} 個三角形：180 × ${n - 2}。` }; },
        () => { const n = P([3, 4, 5, 6, 8, 9, 10, 12]); return { skill: 'sectorEq', prompt: `把一個圓平分成 ${n} 個一樣大的扇形，每個扇形的圓心角是幾度？`, type: 'num', unit: '度', answer: 360 / n, hint: `一圈是 360 度：360 ÷ ${n}。` }; },
        () => { const x = R(10, 80); return { skill: 'rightTri', prompt: `直角三角形有一個角是 ${x} 度，另一個銳角是幾度？`, type: 'num', unit: '度', answer: 90 - x, hint: `直角是 90 度，三個角共 180 度：180 − 90 − ${x}。` }; },
        () => { const top = 2 * R(10, 85); return { skill: 'isoBase', prompt: `等腰三角形的頂角是 ${top} 度，每一個底角是幾度？`, type: 'num', unit: '度', answer: (180 - top) / 2, hint: `兩個底角一樣大：(180 − ${top}) ÷ 2。` }; },
      ]);
      return pickType([
        () => { const n = P(REG); return { skill: 'regAngle', prompt: `正 ${n} 邊形的每一個內角是幾度？`, type: 'num', unit: '度', answer: (n - 2) * 180 / n, hint: `內角和 ${(n - 2) * 180} 度，平分給 ${n} 個角：${(n - 2) * 180} ÷ ${n}。` }; },
        () => { const a = P([30, 45, 60, 72, 90, 120, 135, 150, 180, 240, 270]); const ans = show(a, 360); return { skill: 'sectorFrac', prompt: `一個扇形的圓心角是 ${a} 度，它是整個圓的幾分之幾？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(a, 180), show(a, 100), show(a, 90), show(a + 30, 360), show(a - 30, 360), show(a * 2, 360)])), hint: `圓心角 ÷ 360：${a} ÷ 360，約分成最簡分數。` }; },
        () => { const a = R(50, 130), b = R(50, 130); const r = 360 - a - b; if (r % 2 || r / 2 < 30 || r / 2 > 150) return T.polygon.gen(3); return { skill: 'quadPair', prompt: `一個四邊形有一個角是 ${a} 度、一個角是 ${b} 度，另外兩個角一樣大，這兩個角各是幾度？`, type: 'num', unit: '度', answer: r / 2, hint: `(360 − ${a} − ${b}) ÷ 2。` }; },
      ]);
    },
  };

  // ==================== 擴分、約分與通分 ====================
  T.fracEq = {
    name: '擴分、約分與通分', code: 'N-5-4',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b = R(2, 9), a = co(b), k = R(2, 6); return { skill: 'expand', prompt: `${frac(a, b)} = ${b * k} 分之□，□是多少？`, type: 'num', answer: a * k, hint: `分母乘 ${k}，分子也要乘 ${k}：${a} × ${k}。` }; },
        () => { const b = R(2, 9), a = co(b), k = R(2, 6); if (gcd(a, b) !== 1) return T.fracEq.gen(1); return { skill: 'reduce', prompt: `${frac(a * k, b * k)} = ${b} 分之□，□是多少？`, type: 'num', answer: a, hint: `分子分母同時除以 ${k}：${a * k} ÷ ${k}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const b = R(3, 12), a = co(b), k = R(2, 5); if (gcd(a, b) !== 1) return T.fracEq.gen(2); const ans = frac(a, b); return { skill: 'simplest', prompt: `${frac(a * k, b * k)} 化成最簡分數是多少？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([frac(a + 1, b), frac(a, b + 1), b > a + 1 ? frac(a, b - 1) : null, frac(a * k, b), frac(a, b * k)])), hint: `分子分母同時除以最大公因數 ${k}。` }; },
        () => { const b1 = R(2, 9), a1 = co(b1), b2 = R(2, 9), a2 = co(b2); if (b1 === b2) return T.fracEq.gen(2); const x = a1 * b2, y = a2 * b1; const ans = x > y ? '>' : x < y ? '<' : '='; return { skill: 'compare', prompt: `在□填入 >、< 或 =：${frac(a1, b1)} □ ${frac(a2, b2)}`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: `通分後比分子：${frac(x, b1 * b2)} 和 ${frac(y, b1 * b2)}。` }; },
        () => { const b = R(2, 8), a = co(b), k = R(2, 5); if (gcd(a, b) !== 1) return T.fracEq.gen(2); const ans = frac(a * k, b * k); return { skill: 'equal', prompt: `下面哪一個分數和 ${frac(a, b)} 一樣大？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([frac(a * k + 1, b * k), frac(a + k, b + k), frac(a * k, b * k + k), frac(a * k - 1 > 0 ? a * k - 1 : a * k + 2, b * k)])), hint: `分子分母同時乘 ${k}，大小不變。` }; },
      ]);
      return pickType([
        () => { const b1 = R(2, 10), b2 = R(2, 10); if (b1 === b2 || b1 % b2 === 0 || b2 % b1 === 0) return T.fracEq.gen(3); const a1 = co(b1), a2 = co(b2); return { skill: 'lcd', prompt: `把 ${frac(a1, b1)} 和 ${frac(a2, b2)} 通分，用最小的公分母，分母是多少？`, type: 'num', answer: lcm(b1, b2), hint: `找 ${b1} 和 ${b2} 的最小公倍數。` }; },
        () => { const d = P([['0.5', 1, 2], ['0.25', 1, 4], ['0.75', 3, 4], ['0.2', 1, 5], ['0.4', 2, 5], ['0.6', 3, 5], ['0.8', 4, 5], ['0.1', 1, 10], ['0.3', 3, 10], ['0.7', 7, 10], ['0.9', 9, 10], ['0.05', 1, 20], ['0.15', 3, 20], ['0.35', 7, 20], ['0.45', 9, 20]]); const ans = frac(d[1], d[2]); return { skill: 'decToFrac', prompt: `${d[0]} 化成最簡分數是多少？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([frac(d[1], d[2] + 1), frac(d[1] + 1, d[2]), frac(d[2], 10), frac(d[1], 100), frac(d[1], 10)])), hint: `先寫成分母是 10 或 100 的分數，再約分。` }; },
        () => { const b1 = R(3, 9), a1 = co(b1), b2 = R(3, 9), a2 = co(b2); if (b1 === b2 || a1 * b2 === a2 * b1) return T.fracEq.gen(3); const ans = a1 * b2 > a2 * b1 ? '哥哥' : '妹妹'; return { skill: 'compareWord', prompt: `一個蛋糕，哥哥吃了 ${frac(a1, b1)} 個，妹妹吃了 ${frac(a2, b2)} 個，誰吃得比較多？`, type: 'choice', answer: ans, options: ['哥哥', '妹妹', '一樣多'], hint: `通分後比較：${frac(a1 * b2, b1 * b2)} 和 ${frac(a2 * b1, b1 * b2)}。` }; },
      ]);
    },
  };

  // ==================== 異分母分數加減 ====================
  const wrongs = (a1, b1, a2, b2, sub) => {
    const L = lcm(b1, b2), n = sub ? a1 * (L / b1) - a2 * (L / b2) : a1 * (L / b1) + a2 * (L / b2);
    return [show(sub ? Math.abs(a1 - a2) : a1 + a2, b1 + b2), show(sub ? Math.abs(a1 - a2) : a1 + a2, Math.max(b1, b2)), show(n + 1, L), show(n + 2, L), show(n - 1, L), show(n * 2, L), show(n + 1, L * 2), show(n + 3, L), show(n, L * 2)];
  };
  T.fracAdd = {
    name: '異分母分數的加減', code: 'N-5-4',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b1 = R(2, 6), k = R(2, 3), b2 = b1 * k, a1 = co(b1), a2 = co(b2); const ans = show(a1 * k + a2, b2); return { skill: 'addMult', prompt: `${frac(a1, b1)} + ${frac(a2, b2)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P(wrongs(a1, b1, a2, b2, false))), hint: `把 ${frac(a1, b1)} 擴分成 ${frac(a1 * k, b2)}，再相加，最後約分。` }; },
        () => { const b1 = R(2, 6), k = R(2, 3), b2 = b1 * k, a1 = co(b1), a2 = co(b2); const n = a1 * k - a2; if (n <= 0) return T.fracAdd.gen(1); const ans = show(n, b2); return { skill: 'subMult', prompt: `${frac(a1, b1)} − ${frac(a2, b2)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P(wrongs(a1, b1, a2, b2, true))), hint: `把 ${frac(a1, b1)} 擴分成 ${frac(a1 * k, b2)}，再相減，最後約分。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const b1 = R(2, 9), b2 = R(2, 9); if (b1 === b2 || b1 % b2 === 0 || b2 % b1 === 0) return T.fracAdd.gen(2); const a1 = co(b1), a2 = co(b2), L = lcm(b1, b2); const ans = show(a1 * (L / b1) + a2 * (L / b2), L); return { skill: 'add', prompt: `${frac(a1, b1)} + ${frac(a2, b2)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P(wrongs(a1, b1, a2, b2, false))), hint: `通分成分母 ${L}，再相加，最後約分。` }; },
        () => { const b1 = R(2, 9), b2 = R(2, 9); if (b1 === b2 || b1 % b2 === 0 || b2 % b1 === 0) return T.fracAdd.gen(2); const a1 = co(b1), a2 = co(b2), L = lcm(b1, b2); const n = a1 * (L / b1) - a2 * (L / b2); if (n <= 0) return T.fracAdd.gen(2); const ans = show(n, L); return { skill: 'sub', prompt: `${frac(a1, b1)} − ${frac(a2, b2)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P(wrongs(a1, b1, a2, b2, true))), hint: `通分成分母 ${L}，再相減，最後約分。` }; },
      ]);
      return pickType([
        () => { const b1 = R(2, 6), b2 = R(2, 6); if (b1 === b2) return T.fracAdd.gen(3); const w1 = R(1, 4), w2 = R(1, 4), a1 = co(b1), a2 = co(b2), L = lcm(b1, b2); const n = (w1 + w2) * L + a1 * (L / b1) + a2 * (L / b2); const ans = show(n, L); return { skill: 'mixedAdd', prompt: `${w1} 又 ${frac(a1, b1)} + ${w2} 又 ${frac(a2, b2)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => show(n + P([L, -L, 1, -1, 2]), L)), hint: '整數和整數相加，分數通分後相加，滿 1 要進位。' }; },
        () => { const b1 = R(2, 6), b2 = R(2, 6); if (b1 === b2) return T.fracAdd.gen(3); const w1 = R(2, 5), w2 = R(1, w1 - 1), a1 = co(b1), a2 = co(b2), L = lcm(b1, b2); const n = (w1 * L + a1 * (L / b1)) - (w2 * L + a2 * (L / b2)); if (n <= 0) return T.fracAdd.gen(3); const ans = show(n, L); return { skill: 'mixedSub', prompt: `${w1} 又 ${frac(a1, b1)} − ${w2} 又 ${frac(a2, b2)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => show(n + P([L, -L, 1, -1, 2]), L)), hint: '先通分，分數不夠減時從整數借 1。' }; },
        () => { const b1 = R(3, 8), b2 = R(3, 8); if (b1 === b2) return T.fracAdd.gen(3); const a1 = co(b1), a2 = co(b2), L = lcm(b1, b2); const n = a1 * (L / b1) + a2 * (L / b2); if (n >= L) return T.fracAdd.gen(3); const ans = show(n, L), rest = show(L - n, L); return { skill: 'remainWord', prompt: `一桶水，第一次用掉全部的 ${frac(a1, b1)}，第二次用掉全部的 ${frac(a2, b2)}，還剩下全部的幾分之幾？`, type: 'choice', answer: rest, options: choiceOf(rest, () => P([ans, show(L - n + 1, L), show(L - n + P([2, -1]), L), show(Math.abs(b1 + b2 - a1 - a2), b1 + b2)])), hint: `全部是 1，1 − ${frac(a1, b1)} − ${frac(a2, b2)}，先通分再算。` }; },
      ]);
    },
  };

  // ==================== 分數的乘除 ====================
  T.fracMul = {
    name: '分數乘整數與除以整數', code: 'N-5-5',
    codeBy: { divInt: 'N-5-7', shareWord: 'N-5-7' },
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b = R(3, 9), a = co(b), n = R(2, 6); const ans = show(a * n, b); return { skill: 'mulInt', prompt: `${frac(a, b)} × ${n} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(a * n, b * n), show(a + n, b), show(a * n + 1, b), show(a * n - 1, b), show(a, b * n), show(a * n + 2, b), show(a * (n + 1), b)])), hint: `分子乘 ${n}：${frac(a * n, b)}，再約分或化成帶分數。` }; },
        () => { const b = R(3, 9), n = R(2, 8); const ans = show(n, b); return { skill: 'intMul', prompt: `${n} × ${frac(1, b)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(1, b * n), show(n + 1, b), show(n, b + 1), show(b, n)])), hint: `${n} 個 ${frac(1, b)} 是 ${frac(n, b)}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const b = R(2, 9), a = co(b), m = R(2, 9); return { skill: 'fracOf', prompt: `${b * m} 的 ${frac(a, b)} 是多少？`, type: 'num', answer: a * m, hint: `${b * m} ÷ ${b} × ${a}。` }; },
        () => { const b = R(2, 9), a = co(b), n = R(2, 6); const ans = show(a, b * n); return { skill: 'divInt', prompt: `${frac(a, b)} ÷ ${n} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(a * n, b), show(a, b + n), show(a + n, b * n), show(a, n)])), hint: `除以 ${n} 就是乘 ${frac(1, n)}：分母乘 ${n}。` }; },
      ]);
      return pickType([
        () => { const b = R(3, 8), a = co(b), m = R(2, 6); return { skill: 'cakeWord', prompt: `一盒有 ${b * m} 塊餅乾，吃掉了全部的 ${frac(a, b)}，吃掉了幾塊？`, type: 'num', unit: '塊', answer: a * m, hint: `${b * m} 的 ${frac(a, b)}：${b * m} ÷ ${b} × ${a}。` }; },
        () => { const b = R(3, 9), a = co(b), n = R(2, 8); const ans = show(a * n, b); return { skill: 'juiceWord', prompt: `每瓶果汁有 ${frac(a, b)} 公升，${n} 瓶一共有幾公升？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(a * n, b * n), show(a + n, b), show(a * n + 1, b), show(a * n - 1, b), show(a * n + 2, b), show(a * (n + 1), b), show(a * n, b * 2)])), hint: `${frac(a, b)} × ${n}。` }; },
        () => { const b = R(2, 6), a = co(b), n = R(2, 5); const ans = show(a, b * n); return { skill: 'shareWord', prompt: `${frac(a, b)} 公斤的米平分給 ${n} 個人，每人分到幾公斤？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(a * n, b), show(a, b + n), show(n, b * a), show(a + 1, b * n), show(a, b * (n + 1)), show(a * 2, b * n), show(a, b * n + 1)])), hint: `${frac(a, b)} ÷ ${n}。` }; },
      ]);
    },
  };

  // ==================== 面積 ====================
  T.area = {
    name: '三角形、平行四邊形與梯形面積', code: 'S-5-3',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b = R(3, 20), h = R(2, 15); return { skill: 'para', prompt: `平行四邊形的底是 ${b} 公分、高是 ${h} 公分，面積是多少平方公分？`, type: 'num', unit: '平方公分', answer: b * h, hint: `底 × 高：${b} × ${h}。` }; },
        () => { const b = R(3, 20), h = R(2, 15); if ((b * h) % 2) return T.area.gen(1); return { skill: 'tri', prompt: `三角形的底是 ${b} 公分、高是 ${h} 公分，面積是多少平方公分？`, type: 'num', unit: '平方公分', answer: b * h / 2, hint: `底 × 高 ÷ 2：${b} × ${h} ÷ 2。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const u = R(2, 12), d = u + R(2, 10), h = R(2, 12); if (((u + d) * h) % 2) return T.area.gen(2); return { skill: 'trap', prompt: `梯形的上底 ${u} 公分、下底 ${d} 公分、高 ${h} 公分，面積是多少平方公分？`, type: 'num', unit: '平方公分', answer: (u + d) * h / 2, hint: `(上底 + 下底) × 高 ÷ 2：(${u} + ${d}) × ${h} ÷ 2。` }; },
        () => { const b = R(3, 15), h = R(2, 12); return { skill: 'paraH', prompt: `平行四邊形面積是 ${b * h} 平方公分，底是 ${b} 公分，高是多少公分？`, type: 'num', unit: '公分', answer: h, hint: `面積 ÷ 底：${b * h} ÷ ${b}。` }; },
      ]);
      return pickType([
        () => { const h = R(2, 12), b = R(3, 16); if ((b * h) % 2) return T.area.gen(3); return { skill: 'triB', prompt: `三角形面積是 ${b * h / 2} 平方公分，高是 ${h} 公分，底是多少公分？`, type: 'num', unit: '公分', answer: b, hint: `面積 × 2 ÷ 高：${b * h / 2} × 2 ÷ ${h}。` }; },
        () => { const u = R(2, 10), d = u + R(2, 8), h = R(2, 10); const A = (u + d) * h; if (A % 2) return T.area.gen(3); return { skill: 'trapH', prompt: `梯形面積是 ${A / 2} 平方公分，上底 ${u} 公分、下底 ${d} 公分，高是多少公分？`, type: 'num', unit: '公分', answer: h, hint: `面積 × 2 ÷ (上底 + 下底)：${A / 2} × 2 ÷ ${u + d}。` }; },
        () => { const L = R(6, 16), W = R(4, 12), tb = R(2, L - 1), th = R(2, W); if ((tb * th) % 2) return T.area.gen(3); return { skill: 'cutTri', prompt: `一張長 ${L} 公分、寬 ${W} 公分的長方形紙，剪掉一個底 ${tb} 公分、高 ${th} 公分的三角形，剩下的面積是多少平方公分？`, type: 'num', unit: '平方公分', answer: L * W - tb * th / 2, hint: `${L} × ${W} − ${tb} × ${th} ÷ 2。` }; },
      ]);
    },
  };

  // ==================== 線對稱 ====================
  const AXES = [['正方形', 4], ['長方形（長和寬不一樣）', 2], ['正三角形', 3], ['等腰三角形（不是正三角形）', 1], ['菱形（不是正方形）', 2], ['等腰梯形', 1], ['正五邊形', 5], ['正六邊形', 6], ['正八邊形', 8]];
  const SYM_Y = ['正方形', '長方形', '等腰三角形', '圓形', '菱形', '等腰梯形', '正五邊形', '英文字母 A', '英文字母 H', '英文字母 T', '英文字母 M'];
  const SYM_N = ['一般的平行四邊形', '三邊都不一樣長的三角形', '一般的梯形（不是等腰）', '英文字母 F', '英文字母 G', '英文字母 J', '英文字母 L', '英文字母 R'];
  T.symmetry = {
    name: '線對稱圖形', code: 'S-5-4',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const s = P(AXES); return { skill: 'axes', prompt: `${s[0]}有幾條對稱軸？`, type: 'num', unit: '條', answer: s[1], hint: `沿著對稱軸對摺，兩邊能完全疊合；${s[0]}有 ${s[1]} 條。` }; },
        () => { const y = P(SYM_Y); const o = DK.shuffle([y, ...DK.shuffle(SYM_N.slice()).slice(0, 3)]); return { skill: 'pickSym', prompt: '下面哪一個是線對稱圖形？', type: 'choice', answer: y, options: o, hint: '對摺後兩邊可以完全疊合，就是線對稱圖形。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const x = R(30, 150); return { skill: 'angleMatch', prompt: `一個線對稱圖形，對稱軸左邊有一個角是 ${x} 度，右邊和它對應的角是幾度？`, type: 'num', unit: '度', answer: x, hint: '線對稱圖形中，對應角一樣大。' }; },
        () => { const x = R(2, 30); return { skill: 'distMatch', prompt: `線對稱圖形上的 A 點離對稱軸 ${x} 公分，A 點的對應點離對稱軸幾公分？`, type: 'num', unit: '公分', answer: x, hint: '對應點到對稱軸的距離一樣長。' }; },
        () => { const n = R(2, 30); return { skill: 'sideMatch', prompt: `線對稱圖形中，有一條邊長 ${n} 公分，和它對應的邊長幾公分？`, type: 'num', unit: '公分', answer: n, hint: '線對稱圖形中，對應邊一樣長。' }; },
      ]);
      return pickType([
        () => { const n = R(3, 12); return { skill: 'regAxes', prompt: `正 ${n} 邊形有幾條對稱軸？`, type: 'num', unit: '條', answer: n, hint: `正多邊形有幾條邊，就有幾條對稱軸：${n} 條。` }; },
        () => { const x = R(2, 15); return { skill: 'pairDist', prompt: `線對稱圖形上的 A 點離對稱軸 ${x} 公分，A 點和它的對應點相距幾公分？`, type: 'num', unit: '公分', answer: x * 2, hint: `兩點各離對稱軸 ${x} 公分：${x} × 2。` }; },
        () => { const x = R(3, 12); return { skill: 'isoBaseLen', prompt: `等腰三角形的對稱軸把底邊分成兩段，其中一段是 ${x} 公分，底邊一共長幾公分？`, type: 'num', unit: '公分', answer: x * 2, hint: `對稱軸把底邊平分成一樣長的兩段：${x} × 2。` }; },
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
  DK.QB.math_5a = { topics: T, make, grade: 5, semester: '上', subject: 'math' };
})(window.DK);

// 測試版：主題代號加上 g5a-，才不會和其他年級的主題代號（multiply、fraction…）重複
(function (DK) {
  const m = DK.QB.math_5a, T2 = {}, make = m.make;
  Object.keys(m.topics).forEach((k) => (T2['g5a-' + k] = m.topics[k]));
  m.topics = T2;
  m.make = (topic, tier) => { const q = make(topic.replace(/^g5a-/, ''), tier); q.sig = topic + q.sig.slice(q.topic.length); q.topic = topic; return q; };
})(window.DK);
