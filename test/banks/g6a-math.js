// 六年級上學期數學題庫（題目產生器）— 測試版用，正式版不載入（由 qbank-tools/src/六上/grade6a-math.js 複製，不要手改）
// 六年級上學期數學題庫（題目產生器）— 測試版用，正式版不載入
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

  // ==================== 質數與質因數分解 ====================
  T.primeFact = {
    name: '質數與質因數分解', code: 'N-6-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const p = P(PRIMES); return { skill: 'pickPrime', prompt: '下面哪一個是質數？', type: 'choice', answer: String(p), options: choiceOf(String(p), () => { const x = R(4, 20); return pf(x).length === 1 ? null : String(x); }), hint: `質數只有 1 和自己兩個因數，${p} 就是。` }; },
        () => { const c = P([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20]); return { skill: 'pickComposite', prompt: '下面哪一個是合數？', type: 'choice', answer: String(c), options: choiceOf(String(c), () => String(P(PRIMES))), hint: `${c} 除了 1 和自己，還有別的因數，所以是合數。` }; },
        () => { const k = R(2, 4), f = []; for (let i = 0; i < k; i++) f.push(P([2, 3, 5, 7])); f.sort((a, b) => a - b); const n = f.reduce((a, b) => a * b, 1); return { skill: 'pfValue', prompt: `${f.join(' × ')} = ？`, type: 'num', answer: n, hint: `把質因數乘起來：${f.join(' × ')} = ${n}。` }; },
        () => { return { skill: 'primeCount', prompt: '20 以內的質數一共有幾個？', type: 'num', unit: '個', answer: 8, hint: '2、3、5、7、11、13、17、19，一共 8 個。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const n = P(PF_NUMS.filter((x) => x <= 120)); const ans = pfText(n); return { skill: 'pfPick', prompt: `把 ${n} 做質因數分解，正確的是哪一個？`, type: 'choice', answer: ans, options: textOf(ans, () => { const f = pf(n).slice(); const i = R(0, f.length - 1); const m = P([0, 1, 2]); if (m === 0) f[i] = P(PRIMES.filter((p) => p !== f[i] && p <= 7)); else if (m === 1) f.splice(i, 1); else f.push(P([2, 3])); f.sort((a, b) => a - b); return f.length > 1 ? f.join(' × ') : null; }), hint: `${n} = ${ans}，每個因數都是質數，乘起來剛好是 ${n}。` }; },
        () => { const n = P(PF_NUMS.filter((x) => x <= 150)); const f = pf(n); return { skill: 'pfMin', prompt: `${n} 最小的質因數是多少？`, type: 'num', answer: f[0], hint: `${n} = ${f.join(' × ')}，最小的是 ${f[0]}。` }; },
        () => { const n = P(PF_NUMS.filter((x) => x <= 200)); const f = pf(n); return { skill: 'pfMax', prompt: `${n} 最大的質因數是多少？`, type: 'num', answer: f[f.length - 1], hint: `${n} = ${f.join(' × ')}，最大的是 ${f[f.length - 1]}。` }; },
      ]);
      return pickType([
        () => { const n = P(PF_NUMS); const f = pf(n); const k = new Set(f).size; return { skill: 'pfDistinct', prompt: `${n} 有幾個「不同的」質因數？`, type: 'num', unit: '個', answer: k, hint: `${n} = ${f.join(' × ')}，不同的質因數有 ${[...new Set(f)].join('、')}，共 ${k} 個。` }; },
        () => { const n = P(PF_NUMS.filter((x) => x <= 200)); const f = pf(n); return { skill: 'pfCount', prompt: `把 ${n} 做質因數分解，一共會寫出幾個質因數相乘（重複的也要算）？`, type: 'num', unit: '個', answer: f.length, hint: `${n} = ${f.join(' × ')}，共 ${f.length} 個。` }; },
        () => { const n = P(PF_NUMS.filter((x) => x <= 200)); const f = pf(n); const i = R(0, f.length - 1); const shown = f.map((x, j) => (j === i ? '□' : x)).join(' × '); return { skill: 'pfMissing', prompt: `${n} = ${shown}，□ 裡是哪一個質數？`, type: 'num', answer: f[i], hint: `${n} ÷ ${f.filter((_, j) => j !== i).reduce((a, b) => a * b, 1)} = ${f[i]}。` }; },
      ]);
    },
  };

  // ==================== 最大公因數與最小公倍數 ====================
  T.gcdLcm = {
    name: '最大公因數與最小公倍數', code: 'N-6-2',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const g = P([2, 3, 4, 5, 6, 6, 10, 12]), a = R(2, 7), b = R(2, 7); if (gcd(a, b) !== 1 || a === b) return T.gcdLcm.gen(1); const x = g * a, y = g * b; return { skill: 'pfGcd', prompt: `${x} = ${pfText(x)}，${y} = ${pfText(y)}，${x} 和 ${y} 的最大公因數是多少？`, type: 'num', answer: g, hint: `把共同的質因數乘起來：${pfText(g)} = ${g}。` }; },
        () => { const a = R(4, 18), b = R(4, 18); if (a === b || a % b === 0 || b % a === 0 || pf(a).length < 2 && pf(b).length < 2) return T.gcdLcm.gen(1); return { skill: 'pfLcm', prompt: `${a} = ${pfText(a)}，${b} = ${pfText(b)}，${a} 和 ${b} 的最小公倍數是多少？`, type: 'num', answer: lcm(a, b), hint: gcd(a, b) === 1 ? `${a} 和 ${b} 沒有共同的質因數（互質），最小公倍數是 ${a} × ${b} = ${lcm(a, b)}。` : `共同的質因數乘一次，再乘上各自剩下的質因數：${lcm(a, b)}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = P([2, 3, 4, 5, 6]), b = P([3, 4, 6, 8, 9, 10]), c = P([5, 6, 8, 10, 12, 15]); if (new Set([a, b, c]).size < 3) return T.gcdLcm.gen(2); const L = lcm(lcm(a, b), c); if (L > 180) return T.gcdLcm.gen(2); return { skill: 'lcm3', prompt: `${a}、${b}、${c} 三個數的最小公倍數是多少？`, type: 'num', answer: L, hint: `可以用短除法，或先找 ${a} 和 ${b} 的最小公倍數 ${lcm(a, b)}，再和 ${c} 找最小公倍數。` }; },
        () => { const g = R(2, 9), a = R(2, 6), b = R(2, 6), c = R(2, 6); if (gcd(gcd(a, b), c) !== 1 || new Set([a, b, c]).size < 3) return T.gcdLcm.gen(2); return { skill: 'gcd3', prompt: `${g * a}、${g * b}、${g * c} 三個數的最大公因數是多少？`, type: 'num', answer: g, hint: `三個數都能被 ${g} 整除，而且 ${g} 是最大的。` }; },
        () => { const g = R(2, 8), a = R(2, 7), b = R(2, 7); if (gcd(a, b) !== 1 || a === b) return T.gcdLcm.gen(2); return { skill: 'coprime', prompt: `${g * a} 和 ${g * b} 用短除法一直除，最後剩下 ${a} 和 ${b}，它們的最小公倍數是多少？`, type: 'num', answer: g * a * b, hint: `最小公倍數 = 除數 × 最後的商：${g} × ${a} × ${b}。` }; },
      ]);
      return pickType([
        () => { const g = R(2, 8), a = R(2, 7), b = R(2, 7); if (gcd(a, b) !== 1 || a === b) return T.gcdLcm.gen(3); const x = g * a, y = g * b; return { skill: 'product', prompt: `兩個數的最大公因數是 ${g}，最小公倍數是 ${g * a * b}，其中一個數是 ${x}，另一個數是多少？`, type: 'num', answer: y, hint: `兩數的乘積 = 最大公因數 × 最小公倍數：${g} × ${g * a * b} ÷ ${x}。` }; },
        () => { const g = R(3, 15), a = R(2, 6), b = R(2, 6); if (gcd(a, b) !== 1 || a === b) return T.gcdLcm.gen(3); return { skill: 'tileMax', prompt: `一塊長 ${g * a} 公分、寬 ${g * b} 公分的長方形布，要剪成一樣大、沒有剩下的正方形，正方形的邊長最長是幾公分？`, type: 'num', unit: '公分', answer: g, hint: `找 ${g * a} 和 ${g * b} 的最大公因數。` }; },
        () => { const a = R(3, 12), b = R(3, 12); if (a === b || a % b === 0 || b % a === 0) return T.gcdLcm.gen(3); return { skill: 'tileMin', prompt: `用長 ${a} 公分、寬 ${b} 公分的長方形磁磚，排成一個正方形（磁磚方向都一樣），正方形的邊長最短是幾公分？`, type: 'num', unit: '公分', answer: lcm(a, b), hint: `找 ${a} 和 ${b} 的最小公倍數。` }; },
        () => { const a = P([2, 3, 4, 5, 6]), b = P([3, 4, 6, 8]), c = P([4, 5, 6, 10]); if (new Set([a, b, c]).size < 3) return T.gcdLcm.gen(3); const L = lcm(lcm(a, b), c); if (L > 120) return T.gcdLcm.gen(3); return { skill: 'lights', prompt: `三盞燈分別每 ${a} 秒、${b} 秒、${c} 秒亮一次，三盞燈同時亮過之後，至少再過幾秒會再同時亮？`, type: 'num', unit: '秒', answer: L, hint: `找 ${a}、${b}、${c} 的最小公倍數。` }; },
      ]);
    },
  };

  // ==================== 分數的除法 ====================
  T.fracDiv = {
    name: '分數的除法', code: 'N-6-3',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const n = R(2, 9), b = R(2, 9); return { skill: 'intDivUnit', prompt: `${n} ÷ ${frac(1, b)} = ？`, type: 'num', answer: n * b, hint: `${n} 裡面有幾個 ${frac(1, b)}？${n} × ${b}。` }; },
        () => { const b = R(5, 15), a = R(2, b - 1), c = R(1, b - 1); if (a === c || gcd(a, c) === Math.min(a, c) && a % c === 0 && false) return T.fracDiv.gen(1); const ans = show(a, c); return { skill: 'sameDen', prompt: `${frac(a, b)} ÷ ${frac(c, b)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(c, a), show(a, b), show(a * c, b * b), show(a + 1, c), show(a, c + 1)])), hint: `分母一樣，直接用分子相除：${a} ÷ ${c}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const b1 = R(2, 9), b2 = R(2, 9), a1 = co(b1), a2 = co(b2); if (b1 === b2) return T.fracDiv.gen(2); const ans = show(a1 * b2, b1 * a2); return { skill: 'divFrac', prompt: `${frac(a1, b1)} ÷ ${frac(a2, b2)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(a1 * a2, b1 * b2), show(b1 * a2, a1 * b2), show(a1 * b2 + 1, b1 * a2), show(a1 * b2, b1 * a2 + 1), show(a1 * b2 * 2, b1 * a2)])), hint: `除以 ${frac(a2, b2)} 就是乘以它的倒數 ${frac(b2, a2)}：${frac(a1, b1)} × ${frac(b2, a2)}。` }; },
        () => { const n = R(2, 12), b = R(2, 9), a = co(b); if (a === 1) return T.fracDiv.gen(2); const ans = show(n * b, a); return { skill: 'intDivFrac', prompt: `${n} ÷ ${frac(a, b)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(n * a, b), show(n, a * b), show(n * b + 1, a), show(n * b, a + 1), show(n * b * 2, a)])), hint: `${n} × ${frac(b, a)}。` }; },
        () => { const b = R(2, 9), a = co(b); const ans = show(b, a); return { skill: 'recip', prompt: `${frac(a, b)} 的倒數是多少？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(a, b + 1), show(b + 1, a), show(b, a + 1), show(a * 2, b), show(b * 2, a)])), hint: `分子和分母交換位置：${frac(b, a)}。` }; },
      ]);
      return pickType([
        () => { const d = R(2, 6), k = R(2, 9), c = co(d); const tot = show(c * k, d); return { skill: 'cups', prompt: `有 ${tot} 公升果汁，每杯倒 ${frac(c, d)} 公升，可以倒滿幾杯？`, type: 'num', unit: '杯', answer: k, hint: `${tot} ÷ ${frac(c, d)}。` }; },
        () => { const d = R(2, 5), n = R(2, 9); return { skill: 'rope', prompt: `一條 ${n} 公尺長的繩子，每 ${frac(1, d)} 公尺剪成一段，可以剪成幾段？`, type: 'num', unit: '段', answer: n * d, hint: `${n} ÷ ${frac(1, d)} = ${n} × ${d}。` }; },
        () => { const b1 = R(2, 6), w = R(1, 3), a1 = co(b1), b2 = R(2, 6), a2 = co(b2); const ans = show((w * b1 + a1) * b2, b1 * a2); return { skill: 'mixedDiv', prompt: `${w} 又 ${frac(a1, b1)} ÷ ${frac(a2, b2)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show((w * b1 + a1) * a2, b1 * b2), show(w * b2 + a1 * b2, b1 * a2 + b1), show((w * b1 + a1) * b2 + b1 * a2, b1 * a2), show((w * b1 + a1) * b2 + 1, b1 * a2), show(a1 * b2, b1 * a2)])), hint: `先把 ${w} 又 ${frac(a1, b1)} 化成假分數 ${frac(w * b1 + a1, b1)}，再乘以 ${frac(b2, a2)}。` }; },
        () => { const b = R(2, 8), a = co(b), k = R(2, 9); return { skill: 'unitWhole', prompt: `一本書的 ${frac(a, b)} 是 ${a * k} 頁，這本書一共有幾頁？`, type: 'num', unit: '頁', answer: b * k, hint: `${a * k} ÷ ${frac(a, b)}。` }; },
      ]);
    },
  };

  // ==================== 小數的除法 ====================
  T.decDiv = {
    name: '小數的除法', code: 'N-6-4',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b = R(2, 9), q = R(2, 12); return { skill: 'd1d1', prompt: `${dec(b * q, 10)} ÷ ${dec(b, 10)} = ？`, type: 'num', answer: q, hint: `被除數和除數同時乘 10：${b * q} ÷ ${b}。` }; },
        () => { const b = R(2, 9), q = P([10, 20, 30, 40, 50, 60]); if ((b * q) % 10) return T.decDiv.gen(1); return { skill: 'intDivD1', prompt: `${b * q / 10} ÷ ${dec(b, 10)} = ？`, type: 'num', answer: q, hint: `同時乘 10：${b * q} ÷ ${b}。` }; },
        () => { const b = R(2, 9), q = R(2, 9); return { skill: 'd2d2', prompt: `${dec(b * q, 100)} ÷ ${dec(b, 100)} = ？`, type: 'num', answer: q, hint: `同時乘 100：${b * q} ÷ ${b}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const b = R(2, 9), q = R(11, 99); if (q % 10 === 0) return T.decDiv.gen(2); const ans = dec(q, 10); return { skill: 'd2d1', prompt: `${dec(b * q, 100)} ÷ ${dec(b, 10)} = ？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(q, 100), dec(q, 1), dec(q + P([1, -1, 10, -10]), 10)])), hint: `同時乘 10，變成 ${dec(b * q, 10)} ÷ ${b}。` }; },
        () => { const a = R(2, 9) * 10 + R(1, 9), d = P([['0.5', 5], ['0.4', 4], ['0.8', 8], ['0.2', 2], ['0.25', 25]]); return { skill: 'compareQ', prompt: `${dec(a, 10)} ÷ ${d[0]} 的商，和 ${dec(a, 10)} 比起來怎麼樣？`, type: 'choice', answer: '比較大', options: ['比較大', '比較小', '一樣大'], hint: `除以一個比 1 小的數，商會比被除數大。` }; },
        () => { const a = R(11, 99), d = P([['1.5', 15], ['2.5', 25], ['1.2', 12], ['4', 40], ['3.5', 35]]); if (a % 10 === 0) return T.decDiv.gen(2); return { skill: 'compareQ2', prompt: `${dec(a, 10)} ÷ ${d[0]} 的商，和 ${dec(a, 10)} 比起來怎麼樣？`, type: 'choice', answer: '比較小', options: ['比較大', '比較小', '一樣大'], hint: `除以一個比 1 大的數，商會比被除數小。` }; },
      ]);
      return pickType([
        () => { const b = R(2, 9), q = R(3, 15); return { skill: 'packWord', prompt: `有 ${dec(b * q, 10)} 公斤的糖，每 ${dec(b, 10)} 公斤裝一包，可以裝成幾包？`, type: 'num', unit: '包', answer: q, hint: `${dec(b * q, 10)} ÷ ${dec(b, 10)}。` }; },
        () => { const b = R(12, 48), q = R(11, 19); if (b % 10 === 0) return T.decDiv.gen(3); const ans = dec(q, 1); return { skill: 'fuelWord', prompt: `一輛車用了 ${dec(b, 10)} 公升汽油，跑了 ${dec(b * q, 10)} 公里，平均每公升跑幾公里？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(q, 10), dec(q * 10, 1), dec(q + P([1, -1, 2]), 1)])), hint: `${dec(b * q, 10)} ÷ ${dec(b, 10)}。` }; },
        () => { const a = R(10, 99), b = P([3, 6, 7, 9, 11, 12]); const h = Math.floor(a * 100 / b); let t = Math.floor(h / 10); if (h % 10 >= 5) t++; if (t % 10 === 0 || (a * 10) % b === 0) return T.decDiv.gen(3); const ans = dec(t, 10); return { skill: 'round1', prompt: `${a} ÷ ${b} 的商用四捨五入法取到小數第一位，是多少？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(t + 1, 10), dec(t - 1, 10), dec(Math.floor(h / 10), 10), dec(t, 100), dec(t * 10, 10)])), hint: `先算到小數第二位：${(h / 100).toFixed(2)}${(a * 100) % b ? '…' : ''}，再看第二位四捨五入。` }; },
      ]);
    },
  };

  // ==================== 比與比值 ====================
  const RATS = [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 4], [5, 6], [3, 7], [4, 7], [5, 8], [7, 9]];
  T.ratio = {
    name: '比與比值', code: 'N-6-6',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(1, 12), b = R(2, 12); if (a === b) return T.ratio.gen(1); const ans = show(a, b); return { skill: 'ratioVal', prompt: `${ratioText(a, b)} 的比值是多少？`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([show(b, a), show(a + 1, b), show(a, b + 1), show(a * 2, b), show(a + b, b)])), hint: `比值 = 前項 ÷ 後項：${a} ÷ ${b}。` }; },
        () => { const r = P(RATS), k = R(2, 6); return { skill: 'missingFront', prompt: `□ : ${r[1] * k} = ${ratioText(r[0], r[1])}，□ 是多少？`, type: 'num', answer: r[0] * k, hint: `後項乘 ${k}，前項也乘 ${k}：${r[0]} × ${k}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const r = P(RATS), k = R(2, 9); const ans = ratioText(r[0], r[1]); return { skill: 'simplest', prompt: `${ratioText(r[0] * k, r[1] * k)} 化成最簡單的整數比是多少？`, type: 'choice', answer: ans, options: textOf(ans, () => P([ratioText(r[1], r[0]), ratioText(r[0] + 1, r[1]), ratioText(r[0], r[1] + 1), ratioText(r[0] * 2, r[1]), ratioText(r[0] * k, r[1])])), hint: `前項和後項同時除以 ${k}。` }; },
        () => { const r = P(RATS); const ans = ratioText(r[0], r[1]); const d = P([10, 10, 100]); const s = P([1, 2, 3]); return { skill: 'decRatio', prompt: `${dec(r[0] * s, d)} : ${dec(r[1] * s, d)} 化成最簡單的整數比是多少？`, type: 'choice', answer: ans, options: textOf(ans, () => P([ratioText(r[1], r[0]), ratioText(r[0] * s, r[1] * s * 2), ratioText(r[0] + 1, r[1]), ratioText(r[0], r[1] + 1), ratioText(r[0] * 10, r[1])])), hint: `先同時乘 ${d} 變成整數，再約到最簡。` }; },
        () => { const r = P(RATS), k = R(2, 6), m = R(2, 6); if (k === m) return T.ratio.gen(2); const ans = ratioText(r[0] * m, r[1] * m); return { skill: 'equivPick', prompt: `下面哪一個比和 ${ratioText(r[0] * k, r[1] * k)} 相等？`, type: 'choice', answer: ans, options: textOf(ans, () => P([ratioText(r[1] * m, r[0] * m), ratioText(r[0] * m + 1, r[1] * m), ratioText(r[0] * m, r[1] * m + 1), ratioText(r[0] + m, r[1] + m)])), hint: `都化成最簡整數比 ${ratioText(r[0], r[1])} 來比較。` }; },
      ]);
      return pickType([
        () => { const r = P(RATS), k = R(2, 9); return { skill: 'ballWord', prompt: `紅球和白球的個數比是 ${ratioText(r[0], r[1])}，紅球有 ${r[0] * k} 個，白球有幾個？`, type: 'num', unit: '個', answer: r[1] * k, hint: `${r[0] * k} ÷ ${r[0]} = ${k}，白球是 ${r[1]} × ${k}。` }; },
        () => { const r = P(RATS), k = R(2, Math.max(2, Math.floor(35 / (r[0] + r[1])))); const n = (r[0] + r[1]) * k; return { skill: 'classWord', prompt: `全班 ${n} 人，男生和女生的人數比是 ${ratioText(r[0], r[1])}，男生有幾人？`, type: 'num', unit: '人', answer: r[0] * k, hint: `全班分成 ${r[0] + r[1]} 份，每份 ${k} 人，男生 ${r[0]} 份。` }; },
        () => { const w = R(2, 5), j = 1, x = P([50, 60, 80, 100, 120, 150]); return { skill: 'juiceWord', prompt: `調果汁時，濃縮果汁和水的比是 ${ratioText(j, w)}，用了 ${x} 毫升濃縮果汁，調好的果汁一共有幾毫升？`, type: 'num', unit: '毫升', answer: x * (w + 1), hint: `水是 ${x} × ${w} 毫升，再加上濃縮果汁。` }; },
      ]);
    },
  };

  // ==================== 圓周長與圓面積 ====================
  T.circle = {
    name: '圓周率、圓周長與圓面積', code: 'S-6-3',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const d = R(2, 20); const ans = dec(d * 314, 100); return { skill: 'circD', prompt: `一個圓的直徑是 ${d} 公分，圓周長是多少公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(d * 628, 100), String(d * 3), dec(d * 314 + 314, 100), dec(d * 314 - 314, 100), dec(d * 157, 100)])), hint: `圓周長 = 直徑 × 3.14：${d} × 3.14。` }; },
        () => { const r = R(2, 15); const ans = dec(r * 628, 100); return { skill: 'circR', prompt: `一個圓的半徑是 ${r} 公分，圓周長是多少公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(r * 314, 100), dec(r * r * 314, 100), dec(r * 628 + 314, 100), dec(r * 628 + 628, 100), String(r * 6)])), hint: `直徑是 ${r * 2} 公分：${r * 2} × 3.14。` }; },
        () => { const o = ['圓周率', '半徑', '直徑', '圓心角']; return { skill: 'piName', prompt: '圓周長 ÷ 直徑 的值，叫做什麼？', type: 'choice', answer: '圓周率', options: DK.shuffle(o), hint: '任何圓的圓周長都是直徑的 3.14 倍左右，這個倍數叫圓周率。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const r = R(2, 12); const ans = dec(r * r * 314, 100); return { skill: 'areaR', prompt: `一個圓的半徑是 ${r} 公分，面積是多少平方公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(r * 628, 100), dec(r * 314, 100), dec(r * r * 4 * 314, 100), dec((r * r + 1) * 314, 100), dec((r * r - 1) * 314, 100)])), hint: `圓面積 = 半徑 × 半徑 × 3.14：${r} × ${r} × 3.14。` }; },
        () => { const d = 2 * R(2, 10), r = d / 2; const ans = dec(r * r * 314, 100); return { skill: 'areaD', prompt: `一個圓的直徑是 ${d} 公分，面積是多少平方公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(d * d * 314, 100), dec(d * 314, 100), dec(r * 314, 100), dec((r * r + r) * 314, 100)])), hint: `先算半徑 ${r} 公分，再 ${r} × ${r} × 3.14。` }; },
        () => { const d = R(3, 30); return { skill: 'diamFromC', prompt: `一個圓的圓周長是 ${dec(d * 314, 100)} 公分，直徑是幾公分？（圓周率用 3.14）`, type: 'num', unit: '公分', answer: d, hint: `直徑 = 圓周長 ÷ 3.14。` }; },
      ]);
      return pickType([
        () => { const d = 2 * R(2, 10); const ans = dec(d * 157 + d * 100, 100); return { skill: 'semiPerim', prompt: `一個半圓形的直徑是 ${d} 公分，它的周長是多少公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(d * 157, 100), dec(d * 314 + d * 100, 100), dec(d * 314, 100), dec(d * 157 + d * 50, 100)])), hint: `半圓周長 = 圓周長的一半 + 直徑：${d} × 3.14 ÷ 2 + ${d}。` }; },
        () => { const s = 2 * R(2, 10), r = s / 2; const U = s * s * 100 - r * r * 314; const ans = dec(U, 100); return { skill: 'squareCircle', prompt: `邊長 ${s} 公分的正方形裡，畫一個最大的圓，正方形扣掉圓以後，剩下的面積是多少平方公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(r * r * 314, 100), dec(s * s * 100 - s * s * 314 / 4 + 100, 100), dec(s * s * 100 - r * 314 * 2, 100), dec(U + 314, 100), dec(U * 2, 100)])), hint: `正方形面積 ${s * s} − 圓面積 ${r} × ${r} × 3.14。` }; },
        () => { const r1 = R(4, 10), r2 = R(1, r1 - 1); const ans = dec((r1 * r1 - r2 * r2) * 314, 100); return { skill: 'ring', prompt: `大圓半徑 ${r1} 公分，中間挖掉一個半徑 ${r2} 公分的同心圓，剩下的環形面積是多少平方公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec((r1 - r2) * (r1 - r2) * 314, 100), dec(r1 * r1 * 314, 100), dec((r1 * r1 + r2 * r2) * 314, 100), dec((r1 - r2) * 628, 100)])), hint: `大圓面積 − 小圓面積：(${r1} × ${r1} − ${r2} × ${r2}) × 3.14。` }; },
      ]);
    },
  };

  // ==================== 扇形面積 ====================
  const ANG = [30, 45, 60, 90, 120, 180, 270];
  T.sector = {
    name: '扇形的面積與周長', code: 'S-6-3',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const r = R(2, 12); const U = r * r * 7850; const ans = dec(U, 10000); return { skill: 'quarter', prompt: `半徑 ${r} 公分的四分之一圓（圓心角 90 度），面積是多少平方公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(r * r * 314, 100), dec(r * r * 157, 100), dec(r * 157, 100), dec(r * r * 7850 + 7850, 10000)])), hint: `圓面積的 4 分之 1：${r} × ${r} × 3.14 ÷ 4。` }; },
        () => { const r = R(2, 12); const ans = dec(r * r * 157, 100); return { skill: 'halfArea', prompt: `半徑 ${r} 公分的半圓，面積是多少平方公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(r * r * 314, 100), dec(r * 314, 100), dec(r * r * 7850, 10000), dec((r * r + 1) * 157, 100)])), hint: `圓面積的一半：${r} × ${r} × 3.14 ÷ 2。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = P(ANG), r = R(2, 12); if ((r * r * 314 * a * 100) % 360) return T.sector.gen(2); const U = r * r * 314 * a * 100 / 360; const ans = dec(U, 10000); return { skill: 'sectorArea', prompt: `半徑 ${r} 公分、圓心角 ${a} 度的扇形，面積是多少平方公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(r * r * 314, 100), dec(U * 2, 10000), dec(U + 7850, 10000), a !== 180 ? dec(r * r * 157, 100) : dec(r * r * 7850, 10000), dec(r * 314 * a * 100 / 360, 10000)])), hint: `圓面積 × ${a} ÷ 360：${r} × ${r} × 3.14 × ${show(a, 360)}。` }; },
        () => { const k = P([[1, 2], [1, 3], [1, 4], [1, 6], [1, 8], [3, 4], [2, 3], [1, 12], [5, 12]]); return { skill: 'angleFromFrac', prompt: `一個扇形的面積是同一個圓面積的 ${frac(k[0], k[1])}，它的圓心角是幾度？`, type: 'num', unit: '度', answer: 360 * k[0] / k[1], hint: `360 × ${frac(k[0], k[1])}。` }; },
      ]);
      return pickType([
        () => { const r = R(2, 12); const ans = dec(r * 357, 100); return { skill: 'quarterPerim', prompt: `半徑 ${r} 公分的四分之一圓，周長是多少公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(r * 157, 100), dec(r * 628, 100), dec(r * 157 + r * 100, 100), dec(r * 357 + 100, 100)])), hint: `弧長 ${r} × 2 × 3.14 ÷ 4，再加上兩條半徑 ${r} × 2。` }; },
        () => { const a = P([60, 90, 120, 180]), r = 6 * R(1, 4); const arc = r * 628 * a / 360; if (arc % 1) return T.sector.gen(3); const ans = dec(arc + r * 200, 100); return { skill: 'sectorPerim', prompt: `半徑 ${r} 公分、圓心角 ${a} 度的扇形，周長是多少公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(arc, 100), dec(arc + r * 100, 100), dec(r * 628 + r * 200, 100), dec(arc + r * 400, 100)])), hint: `弧長 ${r} × 2 × 3.14 × ${show(a, 360)}，再加兩條半徑。` }; },
        () => { const s = 2 * R(2, 8); const U = s * s * 10000 - s * s * 7850; const ans = dec(U, 10000); return { skill: 'squareQuarter', prompt: `邊長 ${s} 公分的正方形，以一個頂點為圓心、邊長為半徑畫四分之一圓，正方形扣掉四分之一圓，剩下的面積是多少平方公分？（圓周率用 3.14）`, type: 'choice', answer: ans, options: choiceOf(ans, () => P([dec(s * s * 7850, 10000), dec(s * s * 100 - (s / 2) * (s / 2) * 314, 100), dec(U * 2, 10000), dec(U + 10000, 10000)])), hint: `${s} × ${s} − ${s} × ${s} × 3.14 ÷ 4。` }; },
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
  DK.QB.math_6a = { topics: T, make, grade: 6, semester: '上', subject: 'math' };
})(window.DK);

// 測試版：主題代號加上 g6a-，才不會和其他年級的主題代號（multiply、fraction…）重複
(function (DK) {
  const m = DK.QB.math_6a, T2 = {}, make = m.make;
  Object.keys(m.topics).forEach((k) => (T2['g6a-' + k] = m.topics[k]));
  m.topics = T2;
  m.make = (topic, tier) => { const q = make(topic.replace(/^g6a-/, ''), tier); q.sig = topic + q.sig.slice(q.topic.length); q.topic = topic; return q; };
})(window.DK);
