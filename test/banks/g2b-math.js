// 二年級下學期數學題庫（題目產生器）— 測試版用，正式版不載入
// 對照 108 課綱第一學習階段數學「學習內容」，不分出版社。題目由程式隨機產生。
// 每個主題分三級：1 基礎、2 熟練、3 挑戰。每個產生器回傳一題：
// { skill, prompt, type:'num'|'choice', answer, options?, unit?, visual?(HTML/SVG), visualText?(給校對看的圖示文字), hint, speak? }
(function (DK) {
  const R = DK.rand, P = DK.pick;
  const pickType = (list) => P(list)();
  // 「比 n 多（少）k」的解說：遇到進位、退位要說清楚
  const moreLessHint = (n, k, more) => {
    const pl = k === 100 ? '百' : '十', d = Math.floor(n / k) % 10, ans = more ? n + k : n - k;
    if (more && d === 9) return `比 ${n} 多 ${k}，${pl}位 9 加 1 會進位到百位，所以是 ${ans}。`;
    if (!more && d === 0) return `比 ${n} 少 ${k}，${pl}位 0 不夠減 1，要向百位借 1，所以是 ${ans}。`;
    return `${more ? '多' : '少'} ${k} 就是${pl}位${more ? '加' : '減'} 1，其他位不變。`;
  };
  const choiceOf = (answer, gen) => DK.distractors(answer, gen, 3);
  const names = ['小兔', '小熊', '小貓', '小狗', '小鹿'];
  const twoNames = () => { const a = P(names); let b = P(names); while (b === a) b = P(names); return [a, b]; };
  const ZD = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  // 1～1000 的國字讀法：705 七百零五、750 七百五十、715 七百一十五
  const zhNum = (n) => {
    if (n === 1000) return '一千';
    const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10;
    let s = '';
    if (h) s += ZD[h] + '百';
    if (t) s += (t === 1 && !h ? '' : ZD[t]) + '十';
    else if (h && o) s += '零';
    if (o) s += ZD[o];
    return s;
  };

  // ---------- 圖示 ----------
  const V = {};
  // 一盤一盤的東西（乘法）
  V.groups = (g, each, emo) => `<div class="qgroups">${Array.from({ length: g }, () => `<span class="qgrp">${emo.repeat(each)}</span>`).join('')}</div>`;
  // 長條平分成 n 份，塗 k 份
  V.bar = (n, k, color = '#ffb3c6') => {
    const W = 300, w = W / n;
    let s = '';
    for (let i = 0; i < n; i++) s += `<rect x="${6 + i * w}" y="6" width="${w}" height="48" fill="${i < k ? color : '#fff'}" stroke="#5a3825" stroke-width="2"/>`;
    return `<svg viewBox="0 0 ${W + 12} 60" class="qv" style="max-width:${W + 12}px">${s}</svg>`;
  };
  // 統計表
  V.table = (title, unit, rows) => `<table class="qtable"><caption>${title}</caption><tr>${rows.map((r) => `<th>${r[0]}</th>`).join('')}</tr><tr>${rows.map((r) => `<td>${r[1]}${unit}</td>`).join('')}</tr></table>`;
  V.tally = (rows) => `<table class="qtable"><tr><th>種類</th><th>畫記</th></tr>${rows.map((r) => `<tr><td>${r[0]}</td><td>${tallyStr(r[1])}</td></tr>`).join('')}</table>`;
  const TALLY = ['', '一', '丅', '下', '止'];
  const tallyStr = (n) => '正'.repeat(Math.floor(n / 5)) + TALLY[n % 5];

  const T = {};

  // ==================== 1000 以內的數 ====================
  T.num1000 = {
    name: '1000 以內的數', code: 'N-2-1、R-2-1、N-2-5',
    gen(tier) {
      if (tier === 1) return pickType([
        () => {
          const h = R(1, 9), t = R(0, 9), o = R(0, 9), n = h * 100 + t * 10 + o;
          return { skill: 'compose', prompt: `${h} 個百、${t} 個十和 ${o} 個一合起來是多少？`, type: 'num', answer: n, hint: `百位寫 ${h}、十位寫 ${t}、個位寫 ${o}。` };
        },
        () => {
          const n = R(100, 999), which = P(['百', '十', '個']);
          const d = which === '百' ? Math.floor(n / 100) : which === '十' ? Math.floor(n / 10) % 10 : n % 10;
          return { skill: 'digit', prompt: `${n} 的${which}位數字是多少？`, type: 'num', answer: d, hint: `${n} 有 ${Math.floor(n / 100)} 個百、${Math.floor(n / 10) % 10} 個十、${n % 10} 個一。` };
        },
        () => {
          const a = R(100, 999), b = Math.random() < 0.15 ? a : (Math.random() < 0.5 ? R(100, 999) : Math.floor(a / 100) * 100 + R(0, 99));
          const ans = a > b ? '>' : a < b ? '<' : '=';
          return { skill: 'compare', prompt: `在□填入 >、< 或 =：　${a} □ ${b}`, speak: `${a} 和 ${b}，哪一個比較大？`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: '先比百位，百位一樣再比十位，十位也一樣再比個位。' };
        },
        () => {
          const n = Math.random() < 0.3 ? R(1, 9) * 100 + R(0, 9) : R(101, 999);
          return { skill: 'readZh', prompt: `「${zhNum(n)}」寫成數字是多少？`, type: 'num', answer: n, hint: '幾百寫在百位，幾十寫在十位，個位最後寫。中間唸「零」的位置要寫 0。' };
        },
      ]);
      if (tier === 2) return pickType([
        () => {
          const step = P([10, 100]), up = Math.random() < 0.6, start = up ? R(100, 999 - 3 * step) : R(100 + 3 * step, 999);
          const seq = [0, 1, 2].map((i) => start + (up ? i : -i) * step), ans = start + (up ? 3 : -3) * step;
          return { skill: 'countBy', prompt: `照規律，下一個數是多少？　${seq.join('、')}、□`, speak: `${seq.join('、')}，下一個數是多少？`, type: 'num', answer: ans, hint: `每次${up ? '多' : '少'} ${step}。` };
        },
        () => {
          const k = P([10, 100]), more = Math.random() < 0.5, n = more ? R(100, 999 - k) : R(100 + k, 999);
          return { skill: 'moreLess', prompt: `比 ${n} ${more ? '多' : '少'} ${k} 的數是多少？`, type: 'num', answer: more ? n + k : n - k, hint: moreLessHint(n, k, more) };
        },
        () => {
          const f = R(0, 1), hu = R(0, 4), fifty = R(0, 1), ten = R(0, 5), total = f * 500 + hu * 100 + fifty * 50 + ten * 10;
          if (total < 100) return T.num1000.gen(2);
          const parts = [f && `${f} 張 500 元`, hu && `${hu} 張 100 元`, fifty && `${fifty} 個 50 元`, ten && `${ten} 個 10 元`].filter(Boolean);
          return { skill: 'money', prompt: `錢包裡有${parts.join('、')}，一共是多少元？`, type: 'num', unit: '元', answer: total, hint: '從大的錢開始數：先數 500 元、100 元，再數 50 元、10 元。' };
        },
        () => {
          const n = R(100, 999), h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10, hide = P(['百', '十', '一']);
          const box = (w, v) => (w === hide ? '□' : v);
          return { skill: 'decompose', prompt: `${n} = ${box('百', h)} 個百 + ${box('十', t)} 個十 + ${box('一', o)} 個一，□ 是多少？`, speak: `${n} 等於幾個百、幾個十、幾個一？□ 是多少？`, type: 'num', answer: hide === '百' ? h : hide === '十' ? t : o, hint: `${n} 的百位是 ${h}、十位是 ${t}、個位是 ${o}。` };
        },
      ]);
      return pickType([
        () => {
          let cards = [R(1, 9), R(0, 9), R(0, 9)];
          while (new Set(cards).size < 3) cards = [R(1, 9), R(0, 9), R(0, 9)];
          const big = Math.random() < 0.5, sorted = cards.slice().sort((a, b) => b - a);
          let ans;
          if (big) ans = Number(sorted.join(''));
          else {
            const asc = cards.slice().sort((a, b) => a - b);
            if (asc[0] === 0) { [asc[0], asc[1]] = [asc[1], asc[0]]; }
            ans = Number(asc.join(''));
          }
          return { skill: 'cards', prompt: `用 ${cards.join('、')} 三張數字卡排成三位數，${big ? '最大' : '最小'}是多少？`, type: 'num', answer: ans, hint: big ? '最大的數字放百位，接著放十位，最小的放個位。' : '百位不能是 0，放最小的那一個；剩下的小的放十位、大的放個位。' };
        },
        () => {
          const h = R(1, 9), base = h * 100, nums = new Set();
          while (nums.size < 4) nums.add(base + R(0, 9) * 10 + R(0, 9));
          const arr = [...nums], big = Math.random() < 0.5, ans = big ? Math.max(...arr) : Math.min(...arr);
          return { skill: 'largest', prompt: `${arr.join('、')}，哪一個${big ? '最大' : '最小'}？`, type: 'choice', answer: ans, options: arr.map(String), hint: `百位都是 ${h}，先比十位；十位一樣，再比個位。` };
        },
        () => {
          if (Math.random() < 0.5) { const k = R(2, 10); return { skill: 'howMany', prompt: `${k * 100} 是幾個 100？`, type: 'num', unit: '個', answer: k, hint: `${k} 個 100 是 ${k * 100}。${k === 10 ? '10 個 100 就是 1000。' : ''}` }; }
          const k = R(11, 99); return { skill: 'howMany', prompt: `${k * 10} 是幾個 10？`, type: 'num', unit: '個', answer: k, hint: `${k * 10} 有 ${Math.floor(k / 10)} 個百和 ${k % 10} 個十，1 個百是 10 個十，合起來是 ${k} 個十。` };
        },
        () => {
          const ex = P([[1000, 100, '張 100 元'], [1000, 500, '張 500 元'], [500, 100, '張 100 元'], [500, 50, '個 50 元'], [100, 10, '個 10 元'], [100, 50, '個 50 元']]);
          const who = '張';
          return { skill: 'exchange', prompt: `1 ${who} ${ex[0]} 元可以換幾${ex[2]}？`, type: 'num', unit: ex[2][0], answer: ex[0] / ex[1], hint: `${ex[1]} 一個一個數，數到 ${ex[0]} 數了幾次，就換幾個。` };
        },
      ]);
    },
  };

  // ==================== 三位數的加減 ====================
  const carryCount = (a, b) => { let c = 0, k = 0; while (a || b) { if ((a % 10) + (b % 10) + c >= 10) { c = 1; k++; } else c = 0; a = Math.floor(a / 10); b = Math.floor(b / 10); } return k; };
  const borrowCount = (a, b) => { let br = 0, k = 0; while (a || b) { if ((a % 10) - br < (b % 10)) { br = 1; k++; } else br = 0; a = Math.floor(a / 10); b = Math.floor(b / 10); } return k; };
  const pairAdd = (want) => { for (let g = 0; g < 500; g++) { const a = R(100, 899), b = R(10, 999 - a); if (b >= 10 && carryCount(a, b) === want) return [a, b]; } return [123, 456]; };
  const pairSub = (want) => { for (let g = 0; g < 500; g++) { const a = R(200, 999), b = R(10, a - 10); if (borrowCount(a, b) === want) return [a, b]; } return [568, 234]; };
  T.addsub3 = {
    name: '三位數的加減', code: 'N-2-2、N-2-3',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const [a, b] = pairAdd(0); return { skill: 'addNo', prompt: `用直式算算看：${a} + ${b} = ？`, speak: `${a} 加 ${b} 等於多少？`, type: 'num', answer: a + b, hint: '個位對個位、十位對十位、百位對百位，從個位開始加。' }; },
        () => { const [a, b] = pairSub(0); return { skill: 'subNo', prompt: `用直式算算看：${a} − ${b} = ？`, speak: `${a} 減 ${b} 等於多少？`, type: 'num', answer: a - b, hint: '位數對齊，從個位開始減。' }; },
        () => {
          const add = Math.random() < 0.5, a = R(1, 8) * 100, b = add ? R(1, 9 - a / 100) * 100 : R(1, a / 100) * 100;
          if (!add && a === b) return T.addsub3.gen(1);
          return { skill: 'hundreds', prompt: `${a} ${add ? '+' : '−'} ${b} = ？`, speak: `${a} ${add ? '加' : '減'} ${b} 等於多少？`, type: 'num', answer: add ? a + b : a - b, hint: `想成幾個百：${a / 100} 個百 ${add ? '加' : '減'} ${b / 100} 個百。` };
        },
      ]);
      if (tier === 2) return pickType([
        () => { const [a, b] = pairAdd(R(1, 2)); return { skill: 'addCarry', prompt: `用直式算算看：${a} + ${b} = ？`, speak: `${a} 加 ${b} 等於多少？`, type: 'num', answer: a + b, hint: '哪一位加起來滿 10，就向前一位進 1，別忘了加上進上去的 1。' }; },
        () => { const [a, b] = pairSub(R(1, 2)); return { skill: 'subBorrow', prompt: `用直式算算看：${a} − ${b} = ？`, speak: `${a} 減 ${b} 等於多少？`, type: 'num', answer: a - b, hint: '哪一位不夠減，就向前一位借 1 當 10，前一位要記得少 1。' }; },
        () => {
          const add = Math.random() < 0.5, who = P(names);
          if (add) { const [a, b] = pairAdd(R(0, 2)); return { skill: 'wordAdd', prompt: `${who}的存錢筒有 ${a} 元，媽媽又給他 ${b} 元。現在一共有多少元？`, type: 'num', unit: '元', answer: a + b, hint: `又給，合起來要用加法：${a}+${b}。` }; }
          const [a, b] = pairSub(R(0, 2)); return { skill: 'wordSub', prompt: `圖書館有 ${a} 本故事書，借出去 ${b} 本。還剩幾本？`, type: 'num', unit: '本', answer: a - b, hint: `借出去，剩下的要用減法：${a}−${b}。` };
        },
      ]);
      return pickType([
        () => {
          const h = R(2, 9), a = h * 100 + (Math.random() < 0.5 ? 0 : R(1, 8)), b = R(11, a - 11);
          if (b % 10 <= a % 10) return T.addsub3.gen(3);
          return { skill: 'subZero', prompt: `用直式算算看：${a} − ${b} = ？`, speak: `${a} 減 ${b} 等於多少？`, type: 'num', answer: a - b, hint: '十位是 0 不夠借，要先向百位借 1，十位變成 10，再借 1 給個位。' };
        },
        () => {
          if (Math.random() < 0.5) { const c = R(300, 999), b = R(100, c - 100); return { skill: 'boxAdd', prompt: `□ + ${b} = ${c}，□ 是多少？`, type: 'num', answer: c - b, hint: `□ = ${c} − ${b}，用減法找出來，再用加法驗算。` }; }
          const a = R(300, 999), d = R(100, a - 100); return { skill: 'boxSub', prompt: `${a} − □ = ${d}，□ 是多少？`, speak: `${a} 減掉多少等於 ${d}？`, type: 'num', answer: a - d, hint: `□ = ${a} − ${d}，原來的減掉剩下的，就是減掉的。` };
        },
        () => {
          const [p, q] = twoNames(), d = R(25, 180);
          if (Math.random() < 0.5) { const a = R(d + 100, 999); return { skill: 'compareWord', prompt: `${p}收集了 ${a} 張貼紙，比${q}多 ${d} 張。${q}收集了幾張？`, type: 'num', unit: '張', answer: a - d, hint: `${p}比較多，${q}比較少：${a}−${d}。` }; }
          const a = R(100, 999 - d); return { skill: 'compareWord', prompt: `${p}收集了 ${a} 張貼紙，比${q}少 ${d} 張。${q}收集了幾張？`, type: 'num', unit: '張', answer: a + d, hint: `${p}比較少，${q}比較多：${a}+${d}。` };
        },
        () => {
          const a = R(300, 700), b = R(100, 250), c = R(50, 200);
          if (a - b + c > 999) return T.addsub3.gen(3);
          return { skill: 'twoStep', prompt: `果園採了 ${a} 顆橘子，賣掉 ${b} 顆，下午又採了 ${c} 顆。現在有幾顆？`, type: 'num', unit: '顆', answer: a - b + c, hint: `兩個步驟：先算 ${a}−${b}=${a - b}，再加 ${c}。` };
        },
        () => {
          const [a, b] = pairAdd(1), right = a + b;
          // 忘了進位：每一位各加各的，不進位
          let w = 0, x = a, y = b, place = 1;
          while (x || y) { w += ((x % 10) + (y % 10)) % 10 * place; x = Math.floor(x / 10); y = Math.floor(y / 10); place *= 10; }
          if (w === right) return T.addsub3.gen(3);
          const who = P(names);
          return { skill: 'fixErr', prompt: `${who}算 ${a} + ${b} = ${w}，算錯了。正確答案是多少？`, speak: `${who}算 ${a} 加 ${b} 等於 ${w}，算錯了。正確答案是多少？`, type: 'num', answer: right, hint: `有一位加起來滿 10，${who}忘了向前一位進 1。` };
        },
      ]);
    },
  };

  // ==================== 乘法 ====================
  const items = [['盤', '顆草莓', '🍓'], ['盒', '個蛋糕', '🧁'], ['袋', '顆糖果', '🍬'], ['籃', '顆蘋果', '🍎'], ['串', '顆葡萄', '🍇'], ['盒', '枝蠟筆', '🖍️']];
  T.multiply = {
    name: '乘法', code: 'N-2-6、N-2-7、N-2-8',
    gen(tier) {
      if (tier === 1) return pickType([
        () => {
          const g = R(2, 5), each = R(2, 5), it = P(items);
          return { skill: 'groups', prompt: `${g} ${it[0]}${it[1].slice(1)}，每${it[0]} ${each} ${it[1].slice(0, 1)}，一共有幾${it[1].slice(0, 1)}？`, type: 'num', unit: it[1].slice(0, 1), answer: g * each, visual: V.groups(g, each, it[2]), visualText: `${g} ${it[0]}，每${it[0]}畫 ${each} 個${it[2]}`, hint: `每${it[0]} ${each} ${it[1].slice(0, 1)}，有 ${g} ${it[0]}，就是 ${each} 的 ${g} 倍：${each}×${g}=${g * each}。` };
        },
        () => {
          const each = R(2, 6), g = R(2, 5), ans = `${each}×${g}`;
          const opts = choiceOf(ans, () => P([`${each}×${each}`, `${g}×${g}`, `${each}+${g}`, `${each}×${g + 1}`, `${each + 1}×${g}`]));
          return { skill: 'toTimes', prompt: `${Array(g).fill(each).join(' + ')} 寫成乘法算式是哪一個？`, speak: `${Array(g).fill(each).join(' 加 ')}，寫成乘法算式是哪一個？`, type: 'choice', answer: ans, options: opts, hint: `${each} 加了 ${g} 次，就是 ${each} 的 ${g} 倍，寫成 ${each}×${g}。` };
        },
        () => { const a = P([2, 5, 10]), b = R(1, 9); return { skill: 'table25', prompt: `${a} × ${b} = ？`, speak: `${a} 乘 ${b} 等於多少？`, type: 'num', answer: a * b, hint: `${a} 一個一個往上數 ${b} 次。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = P([3, 4, 6, 8]), b = R(1, 9); return { skill: 'table3468', prompt: `${a} × ${b} = ？`, speak: `${a} 乘 ${b} 等於多少？`, type: 'num', answer: a * b, hint: `背 ${a} 的乘法：${a} 一次多 ${a}，${a} 數 ${b} 次。` }; },
        () => {
          const it = P([['盒', '顆巧克力', '顆'], ['包', '片餅乾', '片'], ['箱', '瓶牛奶', '瓶'], ['排', '張椅子', '張'], ['輛車', '個人', '人']]), each = R(3, 9), g = R(2, 9), u = it[2];
          return { skill: 'wordTimes', prompt: `每${it[0]}有 ${each} ${it[1]}，${g} ${it[0]}一共有幾${it[1].slice(0, 1) === u ? u : it[1]}？`, type: 'num', unit: u, answer: each * g, hint: `每${it[0]} ${each} ${u}，有 ${g} ${it[0]}：${each}×${g}=${each * g}。` };
        },
        () => {
          const t = P([['腳', 2, '隻雞'], ['腳', 4, '隻狗'], ['輪子', 3, '輛三輪車'], ['腳', 6, '隻瓢蟲'], ['腳', 8, '隻章魚']]), g = R(2, 9);
          return { skill: 'legs', prompt: `1 ${t[2]}有 ${t[1]} 個${t[0]}，${g} ${t[2]}一共有幾個${t[0]}？`, type: 'num', unit: '個', answer: t[1] * g, hint: `${t[1]} 的 ${g} 倍：${t[1]}×${g}=${t[1] * g}。` };
        },
      ]);
      return pickType([
        () => { const a = P([7, 9]), b = R(1, 9); return { skill: 'table79', prompt: `${a} × ${b} = ？`, speak: `${a} 乘 ${b} 等於多少？`, type: 'num', answer: a * b, hint: `背 ${a} 的乘法，忘了可以從 ${a}×5=${a * 5} 開始往上或往下數。` }; },
        () => {
          const a = R(2, 9), b = R(2, 9);
          return { skill: 'missing', prompt: `${a} × □ = ${a * b}，□ 是多少？`, speak: `${a} 乘多少等於 ${a * b}？`, type: 'num', answer: b, hint: `背 ${a} 的乘法，找到答案是 ${a * b} 的那一句。` };
        },
        () => {
          const a = R(2, 9), b = R(2, 9), c = R(2, 9), d = R(2, 9), x = a * b, y = c * d;
          if (`${a}×${b}` === `${c}×${d}`) return T.multiply.gen(3);
          const ans = x > y ? `${a}×${b}` : x < y ? `${c}×${d}` : '一樣大';
          return { skill: 'compareTimes', prompt: `${a}×${b} 和 ${c}×${d}，哪一個的答案比較大？`, type: 'choice', answer: ans, options: [`${a}×${b}`, `${c}×${d}`, '一樣大'], hint: `先算出來：${a}×${b}=${x}，${c}×${d}=${y}。` };
        },
        () => {
          const r = Math.random();
          if (r < 0.35) { const n = R(1, 10); return { skill: 'zeroOne', prompt: `0 × ${n} = ？`, type: 'num', answer: 0, sigKey: `0x${n}`, hint: '0 的幾倍都是 0。' }; }
          if (r < 0.7) { const n = R(1, 10); return { skill: 'zeroOne', prompt: `1 × ${n} = ？`, type: 'num', answer: n, hint: `1 的 ${n} 倍就是 ${n}。` }; }
          const n = R(1, 10); return { skill: 'zeroOne', prompt: `10 × ${n} = ？`, type: 'num', answer: 10 * n, hint: `10 的 ${n} 倍是 ${n} 個十。` };
        },
        () => {
          const each = R(3, 9), g = R(2, 9), extra = R(1, each - 1), u = '顆';
          if (Math.random() < 0.5) return { skill: 'twoStepTimes', prompt: `每袋裝 ${each} 顆彈珠，裝了 ${g} 袋，還多出 ${extra} 顆。彈珠一共有幾顆？`, type: 'num', unit: u, answer: each * g + extra, hint: `先算裝好的：${each}×${g}=${each * g}，再加上多出的 ${extra} 顆。` };
          const price = R(3, 9) * 5, n = R(2, 5), pay = Math.ceil((price * n + 1) / 100) * 100;
          return { skill: 'twoStepTimes', prompt: `一枝筆 ${price} 元，買 ${n} 枝，付了 ${pay} 元。要找回多少元？`, type: 'num', unit: '元', answer: pay - price * n, hint: `先算一共多少元：${price}×${n}=${price * n}，再用 ${pay}−${price * n}。` };
        },
      ]);
    },
  };

  // ==================== 分裝與平分 ====================
  const sweets = [['顆', '糖果'], ['塊', '餅乾'], ['枝', '鉛筆'], ['張', '貼紙'], ['顆', '彈珠']];
  T.share = {
    name: '分裝與平分', code: 'N-2-9',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const s = P(sweets), each = R(2, 5), k = R(2, 6), n = each * k; return { skill: 'packEach', prompt: `有 ${n} ${s[0]}${s[1]}，每人分 ${each} ${s[0]}，可以分給幾人？`, type: 'num', unit: '人', answer: k, hint: `${each} ${s[0]} ${each} ${s[0]}地分：${each} 的幾倍是 ${n}？${each}×${k}=${n}。` }; },
        () => { const s = P(sweets), k = R(2, 5), each = R(2, 6), n = each * k; return { skill: 'shareEqual', prompt: `${n} ${s[0]}${s[1]}平分給 ${k} 人，每人分到幾${s[0]}？`, type: 'num', unit: s[0], answer: each, hint: `平分就是每個人一樣多。誰的 ${k} 倍是 ${n}？${each}×${k}=${n}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => {
          const each = R(3, 9), k = R(2, 8), left = R(1, each - 1), n = each * k + left, askLeft = Math.random() < 0.5;
          return { skill: askLeft ? 'leftOver' : 'fullBags', prompt: `${n} 顆橘子，每袋裝 ${each} 顆。${askLeft ? '裝好以後，還剩幾顆？' : '可以裝滿幾袋？'}`, type: 'num', unit: askLeft ? '顆' : '袋', answer: askLeft ? left : k, hint: `${each}×${k}=${each * k}，${each}×${k + 1}=${each * (k + 1)} 太多了。所以裝滿 ${k} 袋，剩 ${n}−${each * k}=${left} 顆。` };
        },
        () => {
          const k = R(3, 6), each = R(3, 8), left = R(1, k - 1), n = each * k + left;
          return { skill: 'shareLeft', prompt: `${n} 張貼紙平分給 ${k} 個小朋友，每人分到一樣多，最多每人幾張？`, type: 'num', unit: '張', answer: each, hint: `${k}×${each}=${k * each}，${k}×${each + 1}=${k * (each + 1)} 不夠分。每人 ${each} 張，還剩 ${left} 張。` };
        },
      ]);
      return pickType([
        () => {
          const each = R(3, 8), k = R(2, 7), left = R(1, each - 1), n = each * k + left;
          return { skill: 'atLeast', prompt: `${n} 個人去坐船，每艘船最多坐 ${each} 人。至少要幾艘船，才能讓每個人都坐上船？`, type: 'num', unit: '艘', answer: k + 1, hint: `${k} 艘船坐滿是 ${each * k} 人，還剩 ${left} 人也要坐，所以要再多 1 艘。` };
        },
        () => {
          const each = R(3, 9), k = R(2, 6), left = R(1, each - 1);
          return { skill: 'original', prompt: `一盒巧克力，每人分 ${each} 顆，分給 ${k} 人後還剩 ${left} 顆。這盒巧克力原來有幾顆？`, type: 'num', unit: '顆', answer: each * k + left, hint: `分掉的：${each}×${k}=${each * k}，再加剩下的 ${left} 顆。` };
        },
        () => {
          const k = R(2, 6), each = R(2, 8), n = each * k, ask = P(['packEach', 'shareEqual']);
          const ans = ask === 'packEach' ? `${n} 個，每 ${each} 個一份` : `${n} 個平分成 ${k} 份`;
          const prompt = ask === 'packEach' ? `「${n} 個布丁，每人分 ${each} 個，可以分給幾人？」要用哪一句來想？` : `「${n} 個布丁平分給 ${k} 人，每人幾個？」要用哪一句來想？`;
          const opts = [`${n} 個，每 ${each} 個一份`, `${n} 個平分成 ${k} 份`];
          if (ask === 'packEach') opts[1] = `${n} 個平分成 ${each} 份`; else opts[0] = `${n} 個，每 ${k} 個一份`;
          return { skill: 'whichWay', prompt, type: 'choice', answer: ans, options: opts, hint: ask === 'packEach' ? '知道每份幾個、要找有幾份，是「分裝」。' : '知道要分成幾份、要找每份幾個，是「平分」。' };
        },
      ]);
    },
  };

  // ==================== 分數（單位分數） ====================
  const FZ = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  const unitF = (n) => `${FZ[n]}分之一`;
  T.fraction = {
    name: '分數（幾分之一）', code: 'N-2-10',
    gen(tier) {
      if (tier === 1) return pickType([
        () => {
          const n = R(2, 8), ans = unitF(n);
          const opts = choiceOf(ans, () => unitF(DK.clamp(n + P([-2, -1, 1, 2]), 2, 9)));
          return { skill: 'readBar', sigKey: `${n}`, prompt: '長條平分成一樣大的幾份，塗色的部分是整條的幾分之一？', type: 'choice', answer: ans, options: opts, visual: V.bar(n, 1), visualText: `一條長條平分成 ${n} 份，塗了 1 份`, hint: `一共平分成 ${n} 份，塗 1 份，就是${unitF(n)}。` };
        },
        () => {
          const n = R(2, 10), what = P(['蛋糕', '披薩', '西瓜', '一張紙']), ans = unitF(n);
          const opts = choiceOf(ans, () => unitF(DK.clamp(n + P([-2, -1, 1, 2]), 2, 10)));
          return { skill: 'cutWord', prompt: `把${what}平分成 ${n} 塊，1 塊是${what === '一張紙' ? '這張紙' : '這個' + what}的幾分之一？`, type: 'choice', answer: ans, options: opts, hint: `平分成幾塊，1 塊就是幾分之一：${unitF(n)}。` };
        },
      ]);
      if (tier === 2) return pickType([
        () => {
          let a = R(2, 9), b = R(2, 9); while (b === a) b = R(2, 9);
          const ans = a < b ? unitF(a) : unitF(b);
          return { skill: 'compareUnit', prompt: `一樣大的兩個蛋糕，${unitF(a)}個和${unitF(b)}個，哪一個比較多？`, type: 'choice', answer: ans, options: [unitF(a), unitF(b)], hint: '同一樣大的東西，分的份數越多，每一份越小。所以幾分之一的「幾」越小，那一份越大。' };
        },
        () => { const n = R(2, 10); return { skill: 'howManyMake', prompt: `幾個${unitF(n)}合起來是 1 個完整的披薩？`, type: 'num', unit: '個', answer: n, hint: `平分成 ${n} 份，${n} 份合起來就是一整個。` }; },
        () => {
          const n = R(2, 6), equal = Math.random() < 0.5;
          return { skill: 'isEqual', sigKey: `${n}${equal}`, prompt: `把一張餅切成 ${n} 塊，${equal ? '每一塊都一樣大' : '有的大、有的小'}。1 塊是不是這張餅的${unitF(n)}？`, type: 'choice', answer: equal ? '是' : '不是', options: ['是', '不是'], hint: '要「平分」，每一塊都一樣大，1 塊才是幾分之一。' };
        },
      ]);
      return pickType([
        () => {
          const set = new Set(); while (set.size < 3) set.add(R(2, 9));
          const arr = [...set], big = Math.random() < 0.5, ans = unitF(big ? Math.min(...arr) : Math.max(...arr));
          return { skill: 'orderUnit', prompt: `同樣大的蛋糕，${arr.map(unitF).join('、')}個，哪一個${big ? '最多' : '最少'}？`, type: 'choice', answer: ans, options: arr.map(unitF), hint: '分成的份數越多，每一份越小。' };
        },
        () => {
          const [p, q] = twoNames(); let a = R(2, 8), b = R(2, 8); while (b === a) b = R(2, 8);
          const ans = a < b ? p : q;
          return { skill: 'whoMore', prompt: `${p}吃了一個披薩的${unitF(a)}，${q}吃了一樣大的另一個披薩的${unitF(b)}。誰吃得比較多？`, type: 'choice', answer: ans, options: [p, q, '一樣多'], hint: '幾分之一的「幾」越小，那一份越大。' };
        },
        () => {
          const n = R(3, 8), k = R(1, n - 1);
          return { skill: 'restParts', prompt: `一條吐司平分成 ${n} 片，吃掉 ${k} 片。還剩幾個${unitF(n)}條？`, type: 'num', unit: '個', answer: n - k, hint: `1 片就是${unitF(n)}條。一共 ${n} 片，吃掉 ${k} 片，剩 ${n - k} 片。` };
        },
      ]);
    },
  };

  // ==================== 公尺和公分 ====================
  T.meter = {
    name: '公尺和公分', code: 'N-2-11、S-2-3',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const m = R(1, 9); return { skill: 'mToCm', prompt: `${m} 公尺是幾公分？`, type: 'num', unit: '公分', answer: m * 100, hint: `1 公尺 = 100 公分，${m} 公尺就是 ${m} 個 100 公分。` }; },
        () => { const m = R(1, 9); return { skill: 'cmToM', prompt: `${m * 100} 公分是幾公尺？`, type: 'num', unit: '公尺', answer: m, hint: `100 公分 = 1 公尺，${m * 100} 公分有 ${m} 個 100 公分。` }; },
        () => {
          const t = P([['教室的門大約高 2', '公尺'], ['鉛筆大約長 15', '公分'], ['游泳池大約長 25', '公尺'], ['橡皮擦大約長 4', '公分'], ['大象大約高 3', '公尺'], ['手掌大約寬 7', '公分'], ['黑板大約長 4', '公尺'], ['小朋友的鞋子大約長 18', '公分'], ['籃球架大約高 3', '公尺'], ['課本大約長 26', '公分']]);
          return { skill: 'unitPick', prompt: `${t[0]}（　），括號裡要填哪一個單位？`, type: 'choice', answer: t[1], options: ['公尺', '公分'], hint: '很長的東西用公尺，短短的、拿在手上的東西用公分。1 公尺大約是張開兩手的一半多一點。' };
        },
      ]);
      if (tier === 2) return pickType([
        () => { const m = R(1, 8), c = R(1, 99); return { skill: 'mixToCm', prompt: `${m} 公尺 ${c} 公分是幾公分？`, type: 'num', unit: '公分', answer: m * 100 + c, hint: `${m} 公尺 = ${m * 100} 公分，再加 ${c} 公分。` }; },
        () => { const n = R(101, 899); if (n % 100 === 0) return T.meter.gen(2); return { skill: 'cmToMix', prompt: `${n} 公分 = □ 公尺 ${n % 100} 公分，□ 是多少？`, type: 'num', answer: Math.floor(n / 100), hint: `${n} 公分裡有 ${Math.floor(n / 100)} 個 100 公分，也就是 ${Math.floor(n / 100)} 公尺。` }; },
        () => {
          const m = R(1, 4), c = R(1, 99), a = m * 100 + c, b = a + P([-30, -15, -5, 5, 15, 30]);
          const ans = a > b ? `${m} 公尺 ${c} 公分` : `${b} 公分`;
          return { skill: 'compareLen', prompt: `${m} 公尺 ${c} 公分 和 ${b} 公分，哪一個比較長？`, type: 'choice', answer: ans, options: [`${m} 公尺 ${c} 公分`, `${b} 公分`], hint: `先換成一樣的單位：${m} 公尺 ${c} 公分 = ${a} 公分，再和 ${b} 公分比。` };
        },
      ]);
      return pickType([
        () => { const m = R(2, 9), cut = R(10, 95); return { skill: 'cutRope', prompt: `一條繩子長 ${m} 公尺，剪掉 ${cut} 公分，還剩幾公分？`, type: 'num', unit: '公分', answer: m * 100 - cut, hint: `先把 ${m} 公尺換成 ${m * 100} 公分，再減 ${cut}。` }; },
        () => {
          const a = R(1, 4), b = R(10, 90), c = R(1, 3), d = R(10, 90), tot = (a + c) * 100 + b + d;
          if (tot > 999) return T.meter.gen(3);
          return { skill: 'joinLen', prompt: `紅緞帶長 ${a} 公尺 ${b} 公分，藍緞帶長 ${c} 公尺 ${d} 公分。兩條接起來（不重疊）一共幾公分？`, type: 'num', unit: '公分', answer: tot, hint: `都換成公分：${a * 100 + b}+${c * 100 + d}=${tot}。` };
        },
        () => {
          const [p, q] = twoNames(), a = R(110, 150), d = R(3, 25);
          return { skill: 'heightDiff', prompt: `${p}身高 1 公尺 ${a - 100} 公分，${q}比${p}高 ${d} 公分。${q}身高幾公分？`, type: 'num', unit: '公分', answer: a + d, hint: `${p}身高 ${a} 公分，比他高要用加法：${a}+${d}。` };
        },
      ]);
    },
  };

  // ==================== 年、月、日和星期 ====================
  const WK = ['日', '一', '二', '三', '四', '五', '六'];
  const MDAYS = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  T.calendar = {
    name: '年、月、日和星期', code: 'N-2-14',
    gen(tier) {
      if (tier === 1) return pickType([
        () => {
          const q = P([['1 年有幾個月？', 12, '個'], ['1 星期有幾天？', 7, '天'], ['1 天有幾小時？', 24, '小時'], ['大月有幾天？', 31, '天'], ['小月（不算 2 月）有幾天？', 30, '天']]);
          return { skill: 'facts', prompt: q[0], type: 'num', unit: q[2], answer: q[1], hint: '1 年有 12 個月，1 星期有 7 天，1 天有 24 小時。大月 31 天，小月 30 天，2 月比較特別。' };
        },
        () => {
          const d = R(0, 6), next = Math.random() < 0.5, ans = `星期${WK[(d + (next ? 1 : 6)) % 7]}`;
          return { skill: 'nextDay', prompt: `今天是星期${WK[d]}，${next ? '明天' : '昨天'}是星期幾？`, type: 'choice', answer: ans, options: choiceOf(ans, () => `星期${P(WK)}`), hint: '星期的順序：日、一、二、三、四、五、六，再回到日。' };
        },
        () => {
          const m = P([1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
          return { skill: 'monthDays', prompt: `${m} 月有幾天？`, type: 'num', unit: '天', answer: MDAYS[m], hint: '大月 31 天：1、3、5、7、8、10、12 月；小月 30 天：4、6、9、11 月。可以用拳頭數一數。' };
        },
      ]);
      if (tier === 2) return pickType([
        () => {
          const d = R(0, 6), n = R(2, 6), ans = `星期${WK[(d + n) % 7]}`;
          return { skill: 'addDays', prompt: `今天是星期${WK[d]}，再過 ${n} 天是星期幾？`, type: 'choice', answer: ans, options: choiceOf(ans, () => `星期${P(WK)}`), hint: `從星期${WK[d]}往後數 ${n} 天。` };
        },
        () => { const w = R(2, 5); return { skill: 'weeks', prompt: `${w} 個星期是幾天？`, type: 'num', unit: '天', answer: w * 7, hint: `1 星期 7 天，${w} 星期就是 7×${w}。` }; },
        () => {
          const m = R(1, 12), d = R(1, MDAYS[m] - 7);
          return { skill: 'weekLater', prompt: `${m} 月 ${d} 日的 1 個星期後，是 ${m} 月幾日？`, type: 'num', unit: '日', answer: d + 7, hint: `1 個星期是 7 天：${d}+7。` };
        },
      ]);
      return pickType([
        () => {
          const m = P([1, 3, 4, 5, 6, 7, 8, 9, 10, 11]), last = MDAYS[m], d = R(last - 5, last), add = R(2, 6), t = d + add;
          if (t <= last) return T.calendar.gen(3);
          const ans = `${m + 1} 月 ${t - last} 日`;
          const opts = choiceOf(ans, () => P([`${m + 1} 月 ${t - last + 2} 日`, `${m + 1} 月 ${t - last + 1} 日`, `${m + 1} 月 ${Math.max(1, t - last - 1)} 日`, `${m + 1} 月 ${t - 30} 日`]));
          return { skill: 'crossMonth', prompt: `${m} 月 ${d} 日再過 ${add} 天，是幾月幾日？`, type: 'choice', answer: ans, options: opts, hint: `${m} 月有 ${last} 天，${m} 月 ${last} 日的下一天是 ${m + 1} 月 1 日。` };
        },
        () => {
          const m = R(1, 12), d = R(1, 10), w = R(0, 6), add = P([7, 10, 14, 3, 5]), ans = `星期${WK[(w + add) % 7]}`;
          return { skill: 'calWeekday', prompt: `${m} 月 ${d} 日是星期${WK[w]}，${m} 月 ${d + add} 日是星期幾？`, type: 'choice', answer: ans, options: choiceOf(ans, () => `星期${P(WK)}`), hint: `相差 ${add} 天。${add >= 7 ? '每過 7 天，星期幾會一樣。' : ''}` };
        },
        () => {
          const big = Math.random() < 0.5, pool = big ? [1, 3, 5, 7, 8, 10, 12] : [4, 6, 9, 11], other = big ? [4, 6, 9, 11, 2] : [1, 3, 5, 7, 8, 10, 12, 2];
          const ans = `${P(pool)} 月`, opts = DK.shuffle([ans, ...DK.shuffle(other).slice(0, 3).map((x) => `${x} 月`)]);
          return { skill: 'whichMonth', prompt: `下面哪一個月有 ${big ? 31 : 30} 天？`, type: 'choice', answer: ans, options: opts, hint: '大月 31 天：1、3、5、7、8、10、12 月；小月 30 天：4、6、9、11 月；2 月只有 28 或 29 天。' };
        },
      ]);
    },
  };

  // ==================== 容量和重量 ====================
  T.capweight = {
    name: '容量和重量', code: 'N-2-12、R-2-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => {
          let a = R(3, 12), b = R(3, 12); while (b === a) b = R(3, 12);
          const ans = a > b ? '水壺' : '水瓶';
          return { skill: 'cups', prompt: `用同樣的小杯子裝水，水壺倒滿要 ${a} 杯，水瓶倒滿要 ${b} 杯。哪一個裝的水比較多？`, type: 'choice', answer: ans, options: ['水壺', '水瓶', '一樣多'], hint: '用一樣的杯子量，倒的杯數多，裝的就比較多。' };
        },
        () => {
          let a = R(3, 15), b = R(3, 15); while (b === a) b = R(3, 15);
          const ans = a > b ? '蘋果' : '香蕉';
          return { skill: 'blocks', prompt: `用同樣的積木秤重，蘋果和 ${a} 個積木一樣重，香蕉和 ${b} 個積木一樣重。哪一個比較重？`, type: 'choice', answer: ans, options: ['蘋果', '香蕉', '一樣重'], hint: '用一樣的積木比，積木越多，越重。' };
        },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(6, 15), b = R(2, a - 1); return { skill: 'cupDiff', prompt: `用同樣的杯子量，大水桶裝了 ${a} 杯水，小水桶裝了 ${b} 杯水。大水桶比小水桶多裝幾杯？`, type: 'num', unit: '杯', answer: a - b, hint: `比多幾杯，用減法：${a}−${b}。` }; },
        () => { const a = R(6, 18), b = R(2, a - 1); return { skill: 'blockDiff', prompt: `西瓜和 ${a} 個積木一樣重，鳳梨和 ${b} 個同樣的積木一樣重。西瓜比鳳梨重幾個積木？`, type: 'num', unit: '個', answer: a - b, hint: `${a}−${b}=${a - b}。` }; },
        () => {
          const [p, q] = twoNames(); let r = P(names); while (r === p || r === q) r = P(names);
          const heavy = Math.random() < 0.5, ans = heavy ? p : r;
          return { skill: 'transitive', prompt: `${p}比${q}重，${q}比${r}重。誰最${heavy ? '重' : '輕'}？`, type: 'choice', answer: ans, options: [p, q, r], hint: `排一排：${p} > ${q} > ${r}。` };
        },
      ]);
      return pickType([
        () => {
          const [a, b] = [R(3, 6), R(4, 8)];
          // 甲用大杯子、杯數又不比乙少，就能確定甲比較多（答案「可以」）
          const yes = a >= b;
          const hint = !yes ? '杯子大小不一樣，杯數不能直接比。要用同樣的杯子再量一次。'
            : a === b ? '甲用大杯子、乙用小杯子，杯數一樣多時，大杯子裝的比較多，所以甲瓶比較多。'
            : `甲用大杯子量了 ${a} 杯，乙用小杯子量了 ${b} 杯，甲的杯子比較大、杯數也比較多，所以甲瓶比較多。`;
          return { skill: 'diffUnit', sigKey: `${a}${b}`, prompt: `甲瓶用大杯子量是 ${a} 杯，乙瓶用小杯子量是 ${b} 杯。可以直接說${b > a ? '乙瓶' : '甲瓶'}裝得比較多嗎？`, type: 'choice', answer: yes ? '可以' : '不可以', options: ['可以', '不可以'], hint };
        },
        () => {
          const cup = R(2, 4), a = R(3, 6);
          return { skill: 'pourTwice', prompt: `用小杯子量，1 大杯的水可以倒滿 ${cup} 小杯。水壺可以裝 ${a} 大杯，等於幾小杯？`, type: 'num', unit: '杯', answer: cup * a, hint: `1 大杯是 ${cup} 小杯，${a} 大杯就是 ${cup}×${a}。` };
        },
        () => {
          const [p, q] = twoNames(); let r = P(names); while (r === p || r === q) r = P(names);
          const ans = r;
          return { skill: 'transitive2', prompt: `${p}比${q}輕，${r}比${p}輕。誰最輕？`, type: 'choice', answer: ans, options: [p, q, r], hint: `${q}比${p}重，${p}又比${r}重，所以${r}最輕。` };
        },
      ]);
    },
  };

  // ==================== 平面和立體圖形 ====================
  const SOLID = { 球: ['籃球', '西瓜', '彈珠', '地球儀'], 正方體: ['骰子', '魔術方塊'], 長方體: ['面紙盒', '牛奶紙盒', '鞋盒'], 圓柱: ['罐頭', '茶葉罐', '水管'], 圓錐: ['交通錐', '甜筒冰淇淋的餅乾杯'] };
  const PLANE = [['三角形', 3], ['正方形', 4], ['長方形', 4], ['五邊形', 5], ['六邊形', 6]];
  T.shapes = {
    name: '平面圖形和立體形體', code: 'S-2-1、S-2-2、S-2-4',
    gen(tier) {
      if (tier === 1) return pickType([
        () => {
          const s = P(PLANE), what = P(['邊', '角', '頂點']);
          return { skill: 'planeParts', prompt: `${s[0]}有幾個${what}？`, type: 'num', unit: '個', answer: s[1], hint: `${s[0]}有 ${s[1]} 個邊、${s[1]} 個角、${s[1]} 個頂點。` };
        },
        () => {
          const kinds = Object.keys(SOLID), k = P(kinds), ans = P(SOLID[k]);
          const others = DK.shuffle(kinds.filter((x) => x !== k)).slice(0, 3).map((x) => P(SOLID[x]));
          return { skill: 'solidLike', prompt: `哪一個東西的形狀像${k}？`, type: 'choice', answer: ans, options: DK.shuffle([ans, ...others]), hint: '想一想它的樣子：球圓圓的會滾；正方體每個面都是正方形；長方體像盒子；圓柱上下是圓形；圓錐有一個尖尖的頂。' };
        },
        () => {
          const q = P([['圓形有幾個角？', 0], ['圓形有幾個頂點？', 0]]);
          return { skill: 'circle', prompt: q[0], type: 'num', unit: '個', answer: q[1], hint: '圓形是彎彎的線圍成的，沒有直直的邊，也沒有角和頂點。' };
        },
      ]);
      if (tier === 2) return pickType([
        () => {
          const q = P([['正方體有幾個面？', 6], ['長方體有幾個面？', 6], ['正方體有幾個頂點？', 8], ['長方體有幾個頂點？', 8], ['正方體有幾條邊？', 12], ['長方體有幾條邊？', 12]]);
          return { skill: 'solidParts', prompt: q[0], type: 'num', unit: q[0].includes('面') ? '個' : q[0].includes('頂點') ? '個' : '條', answer: q[1], hint: '拿一個盒子數一數：上下、前後、左右一共 6 個面，8 個頂點，12 條邊。' };
        },
        () => {
          const q = P([['正方形的 4 個邊，長度怎麼樣？', '都一樣長', ['都不一樣長', '只有 2 個邊一樣長']], ['長方形相對的兩個邊，長度怎麼樣？', '一樣長', ['不一樣長', '差 1 公分']], ['正方形的 4 個角，大小怎麼樣？', '都一樣大', ['都不一樣大', '只有 2 個一樣大']]]);
          return { skill: 'sides', sigKey: q[0], prompt: q[0], type: 'choice', answer: q[1], options: DK.shuffle([q[1], ...q[2]]), hint: '用尺量一量邊，把紙對摺看看角，就知道了。' };
        },
        () => {
          const s = R(2, 9);
          return { skill: 'squareSides', prompt: `正方形一個邊長 ${s} 公分，4 個邊合起來長幾公分？`, type: 'num', unit: '公分', answer: s * 4, hint: `正方形 4 個邊一樣長：${s}+${s}+${s}+${s}，也可以算 ${s}×4。` };
        },
      ]);
      return pickType([
        () => {
          const q = P([['圓柱有幾個圓形的面？', 2], ['圓錐有幾個圓形的面？', 1], ['正方體有幾個正方形的面？', 6], ['圓錐有幾個頂點？', 1], ['球有幾個頂點？', 0]]);
          return { skill: 'faces', sigKey: q[0], prompt: q[0], type: 'num', unit: '個', answer: q[1], hint: '把形體拿起來轉一轉，看看上面、下面和旁邊。' };
        },
        () => {
          const q = P([['哪一個形體可以滾動，又可以平平地疊高？', '圓柱', ['球', '圓錐', '正方體']], ['哪一個形體往哪個方向都可以滾？', '球', ['圓柱', '長方體', '正方體']], ['哪一個形體每個面都是一樣大的正方形？', '正方體', ['長方體', '圓柱', '圓錐']], ['哪一個形體有一個尖尖的頂點和一個圓形的底？', '圓錐', ['圓柱', '球', '正方體']]]);
          return { skill: 'solidFeature', sigKey: q[0], prompt: q[0], type: 'choice', answer: q[1], options: DK.shuffle([q[1], ...q[2]]), hint: '想一想每個形體的面是平的還是彎的，有沒有尖尖的頂點。' };
        },
        () => {
          const l = R(3, 9), w = R(2, l - 1);
          return { skill: 'rectSides', prompt: `長方形的長是 ${l} 公分，寬是 ${w} 公分，4 個邊合起來長幾公分？`, type: 'num', unit: '公分', answer: 2 * (l + w), hint: `長方形有 2 個長、2 個寬：${l}+${w}+${l}+${w}。` };
        },
      ]);
    },
  };

  // ==================== 分類與統計表 ====================
  const KINDS = [['最喜歡的水果', ['蘋果', '香蕉', '葡萄', '西瓜', '芒果']], ['最喜歡的動物', ['小狗', '小貓', '兔子', '熊貓', '長頸鹿']], ['最喜歡的顏色', ['紅色', '藍色', '黃色', '綠色', '紫色']], ['上學的方式', ['走路', '坐公車', '騎腳踏車', '家長接送']]];
  const makeData = (n, lo, hi) => {
    const k = P(KINDS), labels = DK.shuffle(k[1]).slice(0, n);
    let vals; do { vals = labels.map(() => R(lo, hi)); } while (new Set(vals).size < n);
    return { title: `二年一班${k[0]}`, rows: labels.map((l, i) => [l, vals[i]]) };
  };
  const dataText = (d) => `統計表「${d.title}」：${d.rows.map((r) => `${r[0]} ${r[1]} 人`).join('、')}`;
  T.stats = {
    name: '分類與統計表', code: 'D-2-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const d = makeData(4, 2, 12), r = P(d.rows); return { skill: 'readTable', prompt: `看統計表，${d.title.slice(4)}是「${r[0]}」的有幾人？`, type: 'num', unit: '人', answer: r[1], visual: V.table(d.title, '人', d.rows), visualText: dataText(d), hint: `找到「${r[0]}」那一格，下面寫的就是人數。` }; },
        () => {
          const d = makeData(4, 2, 12), most = Math.random() < 0.5, pick = d.rows.reduce((a, b) => ((most ? b[1] > a[1] : b[1] < a[1]) ? b : a));
          return { skill: 'mostLeast', prompt: `看統計表，哪一種最${most ? '多' : '少'}人？`, type: 'choice', answer: pick[0], options: d.rows.map((r) => r[0]), visual: V.table(d.title, '人', d.rows), visualText: dataText(d), hint: `比一比每一格的人數，找最${most ? '大' : '小'}的數。` };
        },
      ]);
      if (tier === 2) return pickType([
        () => {
          const d = makeData(4, 2, 12), [a, b] = DK.shuffle(d.rows).slice(0, 2), hi = a[1] > b[1] ? a : b, lo = hi === a ? b : a;
          return { skill: 'tableDiff', prompt: `看統計表，「${hi[0]}」比「${lo[0]}」多幾人？`, type: 'num', unit: '人', answer: hi[1] - lo[1], visual: V.table(d.title, '人', d.rows), visualText: dataText(d), hint: `${hi[1]}−${lo[1]}=${hi[1] - lo[1]}。` };
        },
        () => { const d = makeData(4, 2, 10), tot = d.rows.reduce((s, r) => s + r[1], 0); return { skill: 'tableTotal', prompt: '看統計表，全班一共有幾人？', type: 'num', unit: '人', answer: tot, visual: V.table(d.title, '人', d.rows), visualText: dataText(d), hint: `把每一格加起來：${d.rows.map((r) => r[1]).join('+')}。` }; },
      ]);
      return pickType([
        () => {
          const d = makeData(3, 3, 14), r = P(d.rows);
          return { skill: 'tally', prompt: `用「正」字畫記，「${r[0]}」畫了「${tallyStr(r[1])}」，是幾票？`, type: 'num', unit: '票', answer: r[1], visual: V.tally(d.rows), visualText: `畫記表：${d.rows.map((x) => `${x[0]} ${tallyStr(x[1])}`).join('、')}`, hint: '一個完整的「正」是 5 票。不完整的：一 是 1、丅 是 2、下 是 3、止 是 4。' };
        },
        () => {
          const d = makeData(4, 2, 12), [a, b] = DK.shuffle(d.rows).slice(0, 2);
          return { skill: 'tableTwo', prompt: `看統計表，「${a[0]}」和「${b[0]}」合起來有幾人？`, type: 'num', unit: '人', answer: a[1] + b[1], visual: V.table(d.title, '人', d.rows), visualText: dataText(d), hint: `${a[1]}+${b[1]}=${a[1] + b[1]}。` };
        },
        () => {
          const n = R(6, 19), ans = tallyStr(n);
          const opts = choiceOf(ans, () => tallyStr(DK.clamp(n + P([-5, -2, -1, 1, 2, 5]), 1, 24)));
          return { skill: 'writeTally', prompt: `${n} 票用「正」字畫記，要怎麼畫？`, type: 'choice', answer: ans, options: opts, hint: `${n} 是 ${Math.floor(n / 5)} 個 5${n % 5 ? `，再多 ${n % 5}` : ''}。一個「正」是 5。` };
        },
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
  Object.values(T).forEach((t) => (t.subject = 'math')); // 統計表依科目分組
  DK.QB = DK.QB || {};
  DK.QB.math_2b = { topics: T, make, grade: 2, semester: '下', subject: 'math' };
})(window.DK);
