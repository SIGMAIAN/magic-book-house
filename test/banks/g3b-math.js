// 三年級下學期數學題庫（題目產生器）— 測試版用，正式版不載入（由 qbank-tools/src/三下/grade3b-math.js 複製，不要手改）
// 三年級下學期數學題庫（題目產生器）— 測試版用，正式版不載入
// 對照 108 課綱第二學習階段數學「學習內容」，不分出版社。題目由程式隨機產生。課綱代碼待校對。
(function (DK) {
  const R = DK.rand, P = DK.pick;
  const pickType = (list) => P(list)();
  const choiceOf = (answer, gen) => DK.distractors(answer, gen, 3);
  // 數值選項：同值（例如 1 和 1.0）和負數都不要
  const choiceVal = (answer, gen) => { const seen = new Set([Number(answer)]); return DK.distractors(answer, () => { const v = gen(), x = Number(v); if (!(x >= 0) || seen.has(x)) return undefined; seen.add(x); return v; }, 3); };
  const names = ['小兔', '小熊', '小貓', '小狗', '小鹿'];
  const frac = (a, b) => `${b} 分之 ${a}`;
  const T = {};

  // ==================== 乘法（進位、整十整百） ====================
  T.multiply = {
    name: '乘法', code: 'N-3-3',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(2, 9) * 10, b = R(2, 9); return { skill: 'tens', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: `${a / 10}×${b}=${a / 10 * b}，再補一個 0。` }; },
        () => { const a = R(23, 99), b = R(2, 9); return { skill: 'twoDigit', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: '用直式，個位乘完滿十要進位。' }; },
        () => { const a = R(2, 9), b = P([10, 100]); return { skill: 'times10', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: `乘以 ${b}，在後面補 ${b === 10 ? '一個' : '兩個'} 0。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(120, 999), b = R(2, 9); if (a * b > 9999) return T.multiply.gen(2); return { skill: 'threeDigit', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: '三位數乘一位數，從個位乘起，每一位滿十都要進位。' }; },
        () => { const a = R(2, 9) * 100 + R(1, 9), b = R(2, 9); if (a * b > 9999) return T.multiply.gen(2); return { skill: 'zeroMiddle', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: '十位是 0 的時候，要小心進位的數。' }; },
        () => { const p = R(35, 250), n = R(3, 9); return { skill: 'price', prompt: `一本故事書 ${p} 元，買 ${n} 本要多少元？`, type: 'num', unit: '元', answer: p * n, hint: `${p}×${n}。` }; },
      ]);
      return pickType([
        () => { const a = R(12, 45), b = R(2, 9), c = R(2, 4); return { skill: 'threeFactors', prompt: `每盒 ${a} 顆，每箱 ${b} 盒，${c} 箱一共有幾顆？`, type: 'num', unit: '顆', answer: a * b * c, hint: `先算一箱：${a}×${b}，再乘 ${c}。` }; },
        () => { const a = R(15, 80), b = R(3, 9), pay = Math.ceil(a * b / 100) * 100 + P([0, 100, 500]) + (a * b % 100 === 0 ? 100 : 0); return { skill: 'mulChange', prompt: `一個便當 ${a} 元，買 ${b} 個，付 ${pay} 元，要找回多少元？`, type: 'num', unit: '元', answer: pay - a * b, hint: `先算 ${a}×${b}=${a * b}，再用 ${pay} 減。` }; },
        () => { const b = R(3, 9), a = R(102, 999); return { skill: 'missing', prompt: `□÷${b}=${a}，□是多少？`, type: 'num', answer: a * b, hint: `用乘法找：${a}×${b}。` }; },
      ]);
    },
  };

  // ==================== 除法（多位數除以一位數） ====================
  T.divide = {
    name: '除法', code: 'N-3-5',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b = R(2, 9), q = R(11, 30); if (b * q > 99) return T.divide.gen(1); return { skill: 'twoDigit', prompt: `${b * q}÷${b}=？`, type: 'num', answer: q, hint: '用直式，從十位開始除。' }; },
        () => { const b = R(2, 9), q = R(1, 9) * 10; return { skill: 'tens', prompt: `${b * q}÷${b}=？`, type: 'num', answer: q, hint: `${b * q / 10} 個十除以 ${b}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const b = R(2, 9), q = R(12, 99), r = R(1, b - 1); if (b * q + r > 999) return T.divide.gen(2); return { skill: 'rem', prompt: `${b * q + r}÷${b}，商是多少？`, type: 'num', answer: q, hint: `${b}×${q}=${b * q}，餘 ${r}。` }; },
        () => { const b = R(2, 9), q = R(12, 99), r = R(1, b - 1); if (b * q + r > 999) return T.divide.gen(2); return { skill: 'remR', prompt: `${b * q + r}÷${b}，餘數是多少？`, type: 'num', answer: r, hint: `${b}×${q}=${b * q}，${b * q + r}−${b * q}=${r}。` }; },
        () => { const b = R(2, 9), q = R(101, Math.floor(999 / b)); return { skill: 'threeDigit', prompt: `${b * q}÷${b}=？`, type: 'num', answer: q, hint: '用直式，從最高位開始除，不夠除的位商寫 0。' }; },
      ]);
      return pickType([
        () => { const b = R(3, 9), q = R(12, 60), r = R(1, b - 1); return { skill: 'ceil', prompt: `${b * q + r} 本書要裝箱，每箱裝 ${b} 本，最少要幾個箱子？`, type: 'num', unit: '個', answer: q + 1, hint: `${b * q + r}÷${b}=${q}…${r}，剩下的書也要一個箱子。` }; },
        () => { const b = R(3, 9), q = R(12, 60), r = R(1, b - 1); return { skill: 'floor', prompt: `有 ${b * q + r} 元，一枝筆 ${b} 元，最多可以買幾枝？`, type: 'num', unit: '枝', answer: q, hint: `${b * q + r}÷${b}=${q}…${r}，剩下的錢不夠再買一枝。` }; },
        () => { const n = R(2, 9), each = R(15, Math.min(120, Math.floor(999 / n))), tot = n * each; return { skill: 'unitPrice', prompt: `${n} 個一樣的玩具一共 ${tot} 元，一個多少元？`, type: 'num', unit: '元', answer: each, hint: `${tot}÷${n}。` }; },
      ]);
    },
  };

  // ==================== 分數 ====================
  T.fraction = {
    name: '分數', code: 'N-3-9',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b = R(2, 9); return { skill: 'unitFrac', prompt: `一個披薩平分成 ${b} 片，拿走 1 片，是這個披薩的幾分之幾？`, type: 'choice', answer: frac(1, b), options: choiceOf(frac(1, b), () => frac(P([1, b - 1, 2]), P([b, b + 1, b - 1].filter((x) => x > 1)))), hint: `平分成 ${b} 份，1 份就是 ${frac(1, b)}。` }; },
        () => { const b = R(3, 10), a = R(1, b - 1); return { skill: 'partWhole', prompt: `一條緞帶平分成 ${b} 段，塗了 ${a} 段，塗色的部分是幾分之幾？`, type: 'choice', answer: frac(a, b), options: choiceOf(frac(a, b), () => P([frac(b - a, b), frac(a, b + 1), frac(b, a), frac(a + 1, b)])), hint: `分母是平分的份數 ${b}，分子是塗色的份數 ${a}。` }; },
        () => { const b = R(3, 10), a = R(1, b - 1); return { skill: 'denom', prompt: `${frac(a, b)}，分母是多少？`, type: 'num', answer: b, hint: `「${b} 分之 ${a}」，${b} 是分母，${a} 是分子。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const b = R(4, 12), a = R(1, b - 1); let c = R(1, b - 1); if (c === a) c = a === 1 ? 2 : a - 1; const ans = a > c ? '>' : '<'; return { skill: 'cmpSameDen', prompt: `在□填入 >、< 或 =：　${frac(a, b)} □ ${frac(c, b)}`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: '分母一樣，分子大的比較大。' }; },
        () => { const b = R(4, 12), a = R(1, b - 2), c = R(1, b - 1 - a); return { skill: 'addSameDen', prompt: `${frac(a, b)} + ${frac(c, b)} = ${b} 分之□，□是多少？`, type: 'num', answer: a + c, hint: '分母一樣，分子相加，分母不變。' }; },
        () => { const b = R(4, 12), a = R(3, b - 1), c = R(1, a - 1); return { skill: 'subSameDen', prompt: `${frac(a, b)} − ${frac(c, b)} = ${b} 分之□，□是多少？`, type: 'num', answer: a - c, hint: '分母一樣，分子相減，分母不變。' }; },
      ]);
      return pickType([
        () => { const b = R(4, 12), a = R(1, b - 1); return { skill: 'complement', prompt: `一整個蛋糕吃掉了 ${frac(a, b)}，還剩下 ${b} 分之□，□是多少？`, type: 'num', answer: b - a, hint: `一整個是 ${frac(b, b)}，${b}−${a}=${b - a}。` }; },
        () => { const b = R(2, 9), a = R(2, 9); let c = R(2, 9); while (c === a) c = R(2, 9); const ans = a < c ? '>' : '<'; return { skill: 'cmpUnit', prompt: `在□填入 >、< 或 =：　${frac(1, a)} □ ${frac(1, c)}`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: '分子都是 1，分母越大，每一份越小。' }; },
        () => { const b = P([2, 3, 4, 5, 6]), k = R(2, 6), tot = b * k, a = R(1, b - 1); return { skill: 'fracOfSet', prompt: `${tot} 顆糖平分成 ${b} 份，${a} 份是幾顆？`, type: 'num', unit: '顆', answer: k * a, hint: `一份是 ${tot}÷${b}=${k} 顆，${a} 份是 ${k}×${a}。` }; },
      ]);
    },
  };

  // ==================== 一位小數 ====================
  const d1 = (n) => (n / 10).toFixed(1);
  T.decimal = {
    name: '一位小數', code: 'N-3-10',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const n = R(1, 9); return { skill: 'tenthToDec', prompt: `${frac(n, 10)} 寫成小數是多少？`, type: 'choice', answer: d1(n), options: choiceVal(d1(n), () => P([`${n}.0`, `0.0${n}`, d1(R(1, 9)), `${n}`, d1(n + 10)])), hint: `10 分之 ${n} 就是 0.${n}。` }; },
        () => { const n = R(11, 99); return { skill: 'count', prompt: `${Math.floor(n / 10)} 個 1 和 ${n % 10} 個 0.1 合起來是多少？`, type: 'choice', answer: d1(n), options: choiceOf(d1(n), () => d1(n + P([-10, 10, -1, 1, 9]))), hint: `${n % 10} 個 0.1 是 0.${n % 10}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(11, 99), b = R(11, 99); if (a === b) return T.decimal.gen(2); const ans = a > b ? '>' : '<'; return { skill: 'cmp', prompt: `在□填入 >、< 或 =：　${d1(a)} □ ${d1(b)}`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: '先比整數部分，一樣再比小數點後面的數。' }; },
        () => { const a = R(11, 60), b = R(11, 39); const s = a + b; return { skill: 'add', prompt: `${d1(a)}+${d1(b)}=？`, type: 'choice', answer: d1(s), options: choiceOf(d1(s), () => d1(s + P([-10, 10, -1, 1]))), hint: '小數點對齊再相加。' }; },
        () => { const a = R(30, 99), b = R(11, a - 5); return { skill: 'sub', prompt: `${d1(a)}−${d1(b)}=？`, type: 'choice', answer: d1(a - b), options: choiceVal(d1(a - b), () => d1(a - b + P([-10, 10, -1, 1]))), hint: '小數點對齊再相減。' }; },
      ]);
      return pickType([
        () => { const c = R(11, 99); if (c % 10 === 0) return T.decimal.gen(3); return { skill: 'cmToDec', prompt: `${Math.floor(c / 10)} 公分 ${c % 10} 毫米是幾公分？`, type: 'choice', answer: d1(c), options: choiceOf(d1(c), () => P([`${Math.floor(c / 10)}.0${c % 10}`, `${c}`, d1(c + 1), d1(c - 1)])), hint: `1 毫米 = 0.1 公分，${c % 10} 毫米 = 0.${c % 10} 公分。` }; },
        () => { const a = R(12, 45), b = R(12, 45), s = a + b; return { skill: 'wordAdd', prompt: `${P(names)}第一次跳了 ${d1(a)} 公尺，第二次跳了 ${d1(b)} 公尺，兩次合起來跳了幾公尺？`, type: 'choice', answer: d1(s), options: choiceOf(d1(s), () => d1(s + P([-10, 10, -1, 1]))), hint: `${d1(a)}+${d1(b)}。` }; },
        () => { const a = R(20, 50), b = R(5, a - 5); return { skill: 'wordSub', prompt: `一瓶果汁有 ${d1(a)} 公升，喝掉 ${d1(b)} 公升，還剩幾公升？`, type: 'choice', answer: d1(a - b), options: choiceVal(d1(a - b), () => d1(a - b + P([-10, 10, -1, 1, 2]))), hint: `${d1(a)}−${d1(b)}。` }; },
      ]);
    },
  };

  // ==================== 圓 ====================
  T.circle = {
    name: '圓', code: 'S-3-3',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const r = R(2, 15); return { skill: 'dFromR', prompt: `一個圓的半徑是 ${r} 公分，直徑是幾公分？`, type: 'num', unit: '公分', answer: 2 * r, hint: '直徑是半徑的 2 倍。' }; },
        () => { const r = R(2, 15); return { skill: 'rFromD', prompt: `一個圓的直徑是 ${2 * r} 公分，半徑是幾公分？`, type: 'num', unit: '公分', answer: r, hint: '半徑是直徑的一半。' }; },
        () => { const q = P([['圓的正中間那一點叫什麼？', '圓心'], ['從圓心到圓上任一點的線段叫什麼？', '半徑'], ['通過圓心、兩端都在圓上的線段叫什麼？', '直徑']]); return { skill: 'parts', prompt: q[0], type: 'choice', answer: q[1], options: DK.shuffle(['圓心', '半徑', '直徑', '頂點']), hint: '圓心在中間；半徑從圓心到圓上；直徑通過圓心。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const ans = '都一樣長'; return { skill: 'sameR', prompt: '同一個圓的半徑，長度有什麼關係？', type: 'choice', answer: ans, options: DK.shuffle([ans, '越靠右越長', '都不一樣長', '只有兩條一樣長']), hint: '同一個圓的半徑都一樣長，所以可以用圓規畫圓。' }; },
        () => { const r = R(2, 9), n = R(2, 5); return { skill: 'rowCircles', prompt: `${n} 個半徑 ${r} 公分的圓，一個接一個排成一排，全部的長是幾公分？`, type: 'num', unit: '公分', answer: n * 2 * r, hint: `每個圓的直徑是 ${2 * r} 公分，${n} 個是 ${2 * r}×${n}。` }; },
        () => { const ans = '圓規'; return { skill: 'tool', prompt: '要畫一個指定大小的圓，用哪一個工具最適合？', type: 'choice', answer: ans, options: DK.shuffle([ans, '量角器', '溫度計', '捲尺']), hint: '圓規張開的距離就是半徑。' }; },
      ]);
      return pickType([
        () => { const r = R(2, 8); return { skill: 'squareFit', prompt: `一個正方形裡剛好放進一個最大的圓，圓的半徑是 ${r} 公分，正方形的一邊是幾公分？`, type: 'num', unit: '公分', answer: 2 * r, hint: '圓的直徑剛好等於正方形的一邊。' }; },
        () => { const r = R(2, 8), n = R(2, 4); return { skill: 'boxCircles', prompt: `一個長方形盒子裡剛好一排並排放 ${n} 個半徑 ${r} 公分的圓形餅乾，盒子的長是幾公分？`, type: 'num', unit: '公分', answer: 2 * r * n, hint: `每片寬 ${2 * r} 公分，${n} 片並排。` }; },
        () => { const d = R(3, 12) * 2; return { skill: 'compass', prompt: `用圓規畫一個直徑 ${d} 公分的圓，圓規要張開幾公分？`, type: 'num', unit: '公分', answer: d / 2, hint: '圓規張開的長度是半徑，直徑的一半。' }; },
      ]);
    },
  };

  // ==================== 容量與重量 ====================
  T.capweight = {
    name: '容量與重量', code: 'N-3-15、N-3-16',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const l = R(1, 9); return { skill: 'lToMl', prompt: `${l} 公升是幾毫公升？`, type: 'num', unit: '毫公升', answer: l * 1000, hint: '1 公升 = 1000 毫公升。' }; },
        () => { const k = R(1, 9); return { skill: 'kgToG', prompt: `${k} 公斤是幾公克？`, type: 'num', unit: '公克', answer: k * 1000, hint: '1 公斤 = 1000 公克。' }; },
        () => { const it = P([['一桶水的容量', '公升'], ['一瓶養樂多的容量', '毫公升'], ['一顆西瓜的重量', '公斤'], ['一枝鉛筆的重量', '公克'], ['一杯咖啡的容量', '毫公升'], ['一個小朋友的體重', '公斤']]); const opts = it[1].includes('升') ? ['公升', '毫公升', '公斤'] : ['公斤', '公克', '公升']; return { skill: 'unit', prompt: `「${it[0]}」用哪一個單位最適合？`, type: 'choice', answer: it[1], options: opts, hint: '容量用公升、毫公升；重量用公斤、公克。大的用公升、公斤。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const l = R(1, 5), m = R(1, 9) * 100; return { skill: 'mixMl', prompt: `${l} 公升 ${m} 毫公升是幾毫公升？`, type: 'num', unit: '毫公升', answer: l * 1000 + m, hint: `${l} 公升 = ${l * 1000} 毫公升，再加 ${m}。` }; },
        () => { const k = R(1, 5), g = R(1, 9) * 100 + R(0, 9) * 10; return { skill: 'mixG', prompt: `${k} 公斤 ${g} 公克是幾公克？`, type: 'num', unit: '公克', answer: k * 1000 + g, hint: `${k} 公斤 = ${k * 1000} 公克。` }; },
        () => { const g = R(1, 9) * 1000 + R(1, 9) * 100; return { skill: 'gSplit', prompt: `${g} 公克 = □ 公斤 ${g % 1000} 公克，□是多少？`, type: 'num', unit: '公斤', answer: Math.floor(g / 1000), hint: '每 1000 公克換成 1 公斤。' }; },
      ]);
      return pickType([
        () => { const cup = P([200, 250, 500]), n = R(2, 6); return { skill: 'pour', prompt: `一個杯子裝 ${cup} 毫公升，${n} 杯一共是幾毫公升？`, type: 'num', unit: '毫公升', answer: cup * n, hint: `${cup}×${n}。` }; },
        () => { const tot = R(2, 4) * 1000, cup = P([200, 250, 500]); return { skill: 'howMany', prompt: `${tot / 1000} 公升的果汁，每杯倒 ${cup} 毫公升，可以倒幾杯？`, type: 'num', unit: '杯', answer: tot / cup, hint: `先換成 ${tot} 毫公升，再 ${tot}÷${cup}。` }; },
        () => { const box = R(2, 9) * 100, item = R(1, 4) * 1000 + R(1, 9) * 100; return { skill: 'net', prompt: `一箱蘋果連箱子重 ${item + box} 公克，箱子重 ${box} 公克，蘋果重幾公克？`, type: 'num', unit: '公克', answer: item, hint: `${item + box}−${box}。` }; },
      ]);
    },
  };

  // ==================== 統計表 ====================
  const KINDS = [['最喜歡的運動', ['籃球', '跳繩', '游泳', '足球', '羽毛球']], ['最喜歡的水果', ['蘋果', '香蕉', '芭樂', '西瓜', '芒果']], ['上學的方式', ['走路', '坐公車', '騎腳踏車', '家長接送']]];
  const makeData = (n, lo, hi) => {
    const k = P(KINDS), labels = DK.shuffle(k[1]).slice(0, n);
    let vals; do { vals = labels.map(() => R(lo, hi)); } while (new Set(vals).size < n);
    return { title: `三年級${k[0]}`, rows: labels.map((l, i) => [l, vals[i]]) };
  };
  const V = { table: (title, unit, rows) => `<table class="qtable"><caption>${title}</caption><tr>${rows.map((r) => `<th>${r[0]}</th>`).join('')}</tr><tr>${rows.map((r) => `<td>${r[1]}${unit}</td>`).join('')}</tr></table>` };
  const dataText = (d) => `統計表「${d.title}」：${d.rows.map((r) => `${r[0]} ${r[1]} 人`).join('、')}`;
  // 二維表：兩個班 × 幾個項目
  const make2D = () => {
    const k = P(KINDS), labels = DK.shuffle(k[1]).slice(0, 3);
    return { title: `三年級${k[0]}`, labels, A: labels.map(() => R(3, 15)), B: labels.map(() => R(3, 15)) };
  };
  const text2D = (d) => `二維統計表「${d.title}」：${d.labels.map((l, i) => `${l} 一班 ${d.A[i]} 人、二班 ${d.B[i]} 人`).join('；')}`;
  const vis2D = (d) => `<table class="qtable"><caption>${d.title}</caption><tr><th></th>${d.labels.map((l) => `<th>${l}</th>`).join('')}</tr><tr><th>一班</th>${d.A.map((v) => `<td>${v}</td>`).join('')}</tr><tr><th>二班</th>${d.B.map((v) => `<td>${v}</td>`).join('')}</tr></table>`;
  T.stats = {
    name: '報讀統計表', code: 'D-3-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const d = makeData(4, 5, 30), r = P(d.rows); return { skill: 'read', prompt: `看統計表，「${r[0]}」有幾人？`, type: 'num', unit: '人', answer: r[1], visual: V.table(d.title, '人', d.rows), visualText: dataText(d), hint: `找到「${r[0]}」那一格。` }; },
        () => { const d = makeData(4, 5, 30), most = Math.random() < 0.5, pick = d.rows.reduce((a, b) => ((most ? b[1] > a[1] : b[1] < a[1]) ? b : a)); return { skill: 'most', prompt: `看統計表，哪一種最${most ? '多' : '少'}人？`, type: 'choice', answer: pick[0], options: d.rows.map((r) => r[0]), visual: V.table(d.title, '人', d.rows), visualText: dataText(d), hint: `比一比，找最${most ? '大' : '小'}的數。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const d = make2D(), i = R(0, 2), cls = P(['一班', '二班']); return { skill: 'read2D', prompt: `看二維統計表，${cls}最喜歡「${d.labels[i]}」的有幾人？`, type: 'num', unit: '人', answer: (cls === '一班' ? d.A : d.B)[i], visual: vis2D(d), visualText: text2D(d), hint: `找「${cls}」那一列和「${d.labels[i]}」那一行交會的格子。` }; },
        () => { const d = make2D(), i = R(0, 2); return { skill: 'sum2D', prompt: `看二維統計表，兩班最喜歡「${d.labels[i]}」的一共有幾人？`, type: 'num', unit: '人', answer: d.A[i] + d.B[i], visual: vis2D(d), visualText: text2D(d), hint: `${d.A[i]}+${d.B[i]}。` }; },
      ]);
      return pickType([
        () => { const d = make2D(); return { skill: 'classTotal', prompt: '看二維統計表，一班一共有幾人？', type: 'num', unit: '人', answer: d.A.reduce((s, v) => s + v, 0), visual: vis2D(d), visualText: text2D(d), hint: `把一班那一列加起來：${d.A.join('+')}。` }; },
        () => { const d = make2D(), i = R(0, 2); if (d.A[i] === d.B[i]) return T.stats.gen(3); const hi = d.A[i] > d.B[i] ? '一班' : '二班'; return { skill: 'diff2D', prompt: `看二維統計表，最喜歡「${d.labels[i]}」的人，一班和二班相差幾人？`, type: 'num', unit: '人', answer: Math.abs(d.A[i] - d.B[i]), visual: vis2D(d), visualText: text2D(d), hint: `${hi}比較多，${Math.max(d.A[i], d.B[i])}−${Math.min(d.A[i], d.B[i])}。` }; },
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
  DK.QB.math_3b = { topics: T, make, grade: 3, semester: '下', subject: 'math' };
})(window.DK);

// 測試版：主題代號加上 g3b-，才不會和二年級的主題代號（multiply、length…）重複
(function (DK) {
  const m = DK.QB.math_3b, T2 = {}, make = m.make;
  Object.keys(m.topics).forEach((k) => (T2['g3b-' + k] = m.topics[k]));
  m.topics = T2;
  m.make = (topic, tier) => { const q = make(topic.replace(/^g3b-/, ''), tier); q.sig = topic + q.sig.slice(q.topic.length); q.topic = topic; return q; };
})(window.DK);
