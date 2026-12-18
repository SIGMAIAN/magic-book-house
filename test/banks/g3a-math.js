// 三年級上學期數學題庫（題目產生器）— 測試版用，正式版不載入（由 qbank-tools/src/三上/grade3a-math.js 複製，不要手改）
// 三年級上學期數學題庫（題目產生器）— 測試版用，正式版不載入
// 對照 108 課綱第二學習階段數學「學習內容」，不分出版社。題目由程式隨機產生。課綱代碼待校對。
// 每個主題分三級：1 基礎、2 熟練、3 挑戰。每個產生器回傳一題：
// { skill, prompt, type:'num'|'choice', answer, options?, unit?, visual?(HTML/SVG), visualText?, hint, speak? }
(function (DK) {
  const R = DK.rand, P = DK.pick;
  const pickType = (list) => P(list)();
  const choiceOf = (answer, gen) => DK.distractors(answer, gen, 3);
  const names = ['小兔', '小熊', '小貓', '小狗', '小鹿'];
  const ZD = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  // 1～10000 的國字讀法：4005 四千零五、4050 四千零五十、4500 四千五百
  const zhNum = (n) => {
    if (n === 10000) return '一萬';
    const d = [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10], U = ['千', '百', '十', ''];
    let s = '', zero = false;
    d.forEach((v, i) => {
      if (v) { if (zero && s) s += '零'; s += ZD[v] + U[i]; zero = false; } else zero = true;
    });
    return s;
  };
  const T = {};

  // ==================== 10000 以內的數 ====================
  T.num10000 = {
    name: '10000 以內的數', code: 'N-3-1',
    gen(tier) {
      if (tier === 1) return pickType([
        () => {
          const k = R(1, 9), h = R(0, 9), t = R(0, 9), o = R(0, 9);
          return { skill: 'compose', prompt: `${k} 個千、${h} 個百、${t} 個十和 ${o} 個一合起來是多少？`, type: 'num', answer: k * 1000 + h * 100 + t * 10 + o, hint: `千位寫 ${k}、百位寫 ${h}、十位寫 ${t}、個位寫 ${o}。` };
        },
        () => {
          const n = R(1000, 9999), which = P(['千', '百', '十', '個']);
          const d = { 千: Math.floor(n / 1000), 百: Math.floor(n / 100) % 10, 十: Math.floor(n / 10) % 10, 個: n % 10 }[which];
          return { skill: 'digit', prompt: `${n} 的${which}位數字是多少？`, type: 'num', answer: d, hint: `${n}：千位 ${Math.floor(n / 1000)}、百位 ${Math.floor(n / 100) % 10}、十位 ${Math.floor(n / 10) % 10}、個位 ${n % 10}。` };
        },
        () => {
          const n = Math.random() < 0.4 ? R(1, 9) * 1000 + P([0, R(1, 9) * 100]) + P([0, R(1, 9)]) : R(1001, 9999);
          return { skill: 'readZh', prompt: `「${zhNum(n)}」寫成數字是多少？`, type: 'num', answer: n, hint: '幾千寫在千位、幾百寫在百位，唸「零」的地方要寫 0。' };
        },
      ]);
      if (tier === 2) return pickType([
        () => {
          const a = R(1000, 9999), b = Math.random() < 0.15 ? a : (Math.random() < 0.6 ? Math.floor(a / 1000) * 1000 + R(0, 999) : R(1000, 9999));
          const ans = a > b ? '>' : a < b ? '<' : '=';
          return { skill: 'compare', prompt: `在□填入 >、< 或 =：　${a} □ ${b}`, speak: `${a} 和 ${b}，哪一個比較大？`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: '先比千位，一樣再比百位、十位、個位。' };
        },
        () => {
          const step = P([10, 100, 1000]), up = Math.random() < 0.6, start = up ? R(1000, 9999 - 3 * step) : R(1000 + 3 * step, 9999);
          const seq = [0, 1, 2].map((i) => start + (up ? i : -i) * step);
          return { skill: 'countBy', prompt: `照規律，下一個數是多少？　${seq.join('、')}、□`, speak: `${seq.join('、')}，下一個數是多少？`, type: 'num', answer: start + (up ? 3 : -3) * step, hint: `每次${up ? '多' : '少'} ${step}。` };
        },
        () => {
          const k = P([10, 100, 1000]), more = Math.random() < 0.5, n = more ? R(1000, 9999 - k) : R(1000 + k, 9999);
          return { skill: 'moreLess', prompt: `比 ${n} ${more ? '多' : '少'} ${k} 的數是多少？`, type: 'num', answer: more ? n + k : n - k, hint: `${more ? '多' : '少'} ${k}，看${k === 1000 ? '千' : k === 100 ? '百' : '十'}位怎麼變。` };
        },
      ]);
      return pickType([
        () => {
          const th = R(0, 9), hu = R(0, 9), te = R(0, 9), tot = th * 1000 + hu * 100 + te * 10;
          if (tot < 1000) return T.num10000.gen(3);
          const parts = [th && `${th} 張 1000 元`, hu && `${hu} 張 100 元`, te && `${te} 個 10 元`].filter(Boolean);
          return { skill: 'money', prompt: `${parts.join('、')}，合起來是多少元？`, type: 'num', unit: '元', answer: tot, hint: '1000 元一張就是 1 個千，100 元一張是 1 個百，10 元一個是 1 個十。' };
        },
        () => {
          const ds = DK.shuffle([R(1, 9), R(0, 9), R(0, 9), R(0, 9)]);
          if (new Set(ds).size < 4 || !ds.some((d) => d > 0)) return T.num10000.gen(3);
          const big = Math.random() < 0.5, s = ds.slice().sort((a, b) => (big ? b - a : a - b));
          if (!big && s[0] === 0) { const i = s.findIndex((d) => d > 0); [s[0], s[i]] = [s[i], s[0]]; }
          return { skill: 'arrange', prompt: `用 ${ds.join('、')} 四張數字卡，每張用一次，排出最${big ? '大' : '小'}的四位數是多少？`, type: 'num', answer: +s.join(''), hint: big ? '大的數字放在前面（千位）。' : '小的數字放前面，但千位不能是 0。' };
        },
        () => {
          const n = R(1000, 9999), h = Math.floor(n / 100), ans = Math.floor(n / 100) % 10 ? `${h} 個百和 ${n % 100} 個一` : `${h} 個百和 ${n % 100} 個一`;
          const opts = choiceOf(ans, () => `${P([h + 1, h - 1, Math.floor(n / 1000), h * 10])} 個百和 ${P([n % 100, n % 10, (n % 100) + 10])} 個一`);
          return { skill: 'regroup', prompt: `${n} 可以看成幾個百和幾個一？`, type: 'choice', answer: ans, options: opts, hint: `${n} 有 ${Math.floor(n / 1000)} 個千，1 個千是 10 個百，所以一共 ${h} 個百。` };
        },
      ]);
    },
  };

  // ==================== 四位數的加減 ====================
  T.addsub4 = {
    name: '四位數的加減', code: 'N-3-2',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(1000, 4999), b = R(100, 4000); return { skill: 'add', prompt: `${a}+${b}=？`, type: 'num', answer: a + b, hint: '用直式，從個位加起，滿十要進位。' }; },
        () => { const a = R(2000, 9999), b = R(100, a - 1000); return { skill: 'sub', prompt: `${a}−${b}=？`, type: 'num', answer: a - b, hint: '用直式，從個位減起，不夠減就向前一位借 1。' }; },
        () => { const a = R(10, 99) * 100, b = R(10, 99) * 100; if (a + b > 9999) return T.addsub4.gen(1); return { skill: 'addHundreds', prompt: `${a}+${b}=？`, type: 'num', answer: a + b, hint: `${a / 100} 個百加 ${b / 100} 個百。` }; },
      ]);
      if (tier === 2) return pickType([
        () => {
          const a = R(1000, 9000), b = R(1, 9) * 1000 + R(0, 9) * 100 + R(0, 9) * 10 + R(0, 9); if (a < b + 100) return T.addsub4.gen(2);
          return { skill: 'subZero', prompt: `${a - (a % 1000)}−${b % 1000 || 1}=？`, type: 'num', answer: a - (a % 1000) - (b % 1000 || 1), hint: '被減數有很多 0，要連續向前一位借。' };
        },
        () => {
          const [x, y] = [P(names), P(['書', '貼紙', '卡片', '彈珠'])], have = R(1200, 5000), add = R(300, 3999);
          return { skill: 'wordAdd', prompt: `${x}原本有 ${have} 張${y}，又得到 ${add} 張，現在一共有幾張？`, type: 'num', unit: '張', answer: have + add, hint: `合起來用加法：${have}+${add}。` };
        },
        () => {
          const price = R(1200, 4999), pay = Math.ceil(price / 1000) * 1000 + P([0, 1000]);
          return { skill: 'change', prompt: `一臺腳踏車 ${price} 元，付了 ${pay} 元，要找回多少元？`, type: 'num', unit: '元', answer: pay - price, hint: `付的錢減掉價錢：${pay}−${price}。` };
        },
      ]);
      return pickType([
        () => {
          const a = R(1000, 4000), b = R(500, 3000), c = R(200, Math.min(a + b - 100, 2000));
          return { skill: 'twoStep', prompt: `圖書館原本有 ${a} 本書，買了 ${b} 本，又借出 ${c} 本，現在館裡有幾本？`, type: 'num', unit: '本', answer: a + b - c, hint: `先加再減：${a}+${b}−${c}。` };
        },
        () => {
          const s = R(3000, 9000), a = R(1000, s - 1000);
          return { skill: 'missing', prompt: `□+${a}=${s}，□是多少？`, type: 'num', answer: s - a, hint: `用減法找：${s}−${a}。` };
        },
        () => {
          const a = R(1000, 8999), b = R(1000, 9999 - a), est = Math.round(a / 100) * 100 + Math.round(b / 100) * 100;
          const opts = choiceOf(`大約 ${est}`, () => `大約 ${est + P([-1000, -200, 200, 1000, 100])}`);
          return { skill: 'estimate', prompt: `${a}+${b}，先把兩個數都四捨五入到百位再相加，大約是多少？`, type: 'choice', answer: `大約 ${est}`, options: opts, hint: `${a} 大約 ${Math.round(a / 100) * 100}，${b} 大約 ${Math.round(b / 100) * 100}。` };
        },
      ]);
    },
  };

  // ==================== 乘法 ====================
  T.multiply = {
    name: '乘法', code: 'N-3-3',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const a = R(1, 9) * 10, b = R(2, 9); return { skill: 'tens', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: `${a / 10} 個十乘 ${b}，是 ${a / 10 * b} 個十。` }; },
        () => { const a = R(11, 44), b = R(2, 2); return { skill: 'noCarry', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: '先算個位乘，再算十位乘。' }; },
        () => { const a = R(1, 9) * 100, b = R(2, 9); return { skill: 'hundreds', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: `${a / 100} 個百乘 ${b}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const a = R(12, 99), b = R(3, 9); return { skill: 'twoDigit', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: '用直式，個位乘完滿十要進位到十位。' }; },
        () => {
          const each = R(12, 48), g = R(3, 9), [x, y] = P([['盒', '顆糖果'], ['包', '張貼紙'], ['排', '張椅子'], ['袋', '個橘子']]);
          return { skill: 'wordMul', prompt: `一${x}有 ${each} ${y}，${g} ${x}一共有幾${y[0]}？`, type: 'num', unit: y[0], answer: each * g, hint: `${each}×${g}。` };
        },
      ]);
      return pickType([
        () => { const a = R(102, 999), b = R(2, 9); if (a * b > 9999) return T.multiply.gen(3); return { skill: 'threeDigit', prompt: `${a}×${b}=？`, type: 'num', answer: a * b, hint: '三位數乘一位數，用直式從個位乘起，記得進位。' }; },
        () => {
          const p = R(105, 480), n = R(2, 9);
          return { skill: 'priceMul', prompt: `一張門票 ${p} 元，買 ${n} 張要多少元？`, type: 'num', unit: '元', answer: p * n, hint: `${p}×${n}。` };
        },
        () => {
          const a = R(12, 60), b = R(3, 9), c = R(10, 99);
          return { skill: 'mulAdd', prompt: `每箱有 ${a} 瓶水，${b} 箱又多 ${c} 瓶，一共有幾瓶？`, type: 'num', unit: '瓶', answer: a * b + c, hint: `先算 ${a}×${b}，再加 ${c}。` };
        },
      ]);
    },
  };

  // ==================== 除法 ====================
  T.divide = {
    name: '除法', code: 'N-3-4',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const b = R(2, 9), q = R(2, 9); return { skill: 'basic', prompt: `${b * q}÷${b}=？`, type: 'num', answer: q, hint: `想一想：${b}×□=${b * q}。` }; },
        () => {
          const b = R(2, 9), q = R(2, 9), it = P(['顆蘋果', '枝鉛筆', '塊餅乾', '張卡片']);
          return { skill: 'share', prompt: `${b * q} ${it}平分給 ${b} 人，每人分到幾${it[0]}？`, type: 'num', unit: it[0], answer: q, hint: `平分用除法：${b * q}÷${b}。` };
        },
        () => {
          const b = R(2, 9), q = R(2, 9), it = P(['顆蘋果', '枝鉛筆', '塊餅乾']);
          return { skill: 'group', prompt: `${b * q} ${it}，每 ${b} ${it[0]}裝一袋，可以裝幾袋？`, type: 'num', unit: '袋', answer: q, hint: `包裝分用除法：${b * q}÷${b}。` };
        },
      ]);
      if (tier === 2) return pickType([
        () => { const b = R(3, 9), q = R(2, 9), r = R(1, b - 1); return { skill: 'remainder', prompt: `${b * q + r}÷${b}，餘數是多少？`, type: 'num', answer: r, hint: `${b}×${q}=${b * q}，${b * q + r}−${b * q}=${r}。餘數要比除數小。` }; },
        () => { const b = R(3, 9), q = R(2, 9), r = R(1, b - 1); return { skill: 'quotient', prompt: `${b * q + r}÷${b}，商是多少？`, type: 'num', answer: q, hint: `${b}×${q}=${b * q}，最接近又不超過 ${b * q + r}。` }; },
        () => {
          const b = R(3, 9), q = R(2, 9), r = R(1, b - 1);
          return { skill: 'wordRem', prompt: `${b * q + r} 顆糖平分給 ${b} 人，每人最多分到幾顆？`, type: 'num', unit: '顆', answer: q, hint: `${b * q + r}÷${b}=${q}…${r}，每人 ${q} 顆，還剩 ${r} 顆。` };
        },
      ]);
      return pickType([
        () => {
          const b = R(3, 9), q = R(2, 9), r = R(1, b - 1);
          return { skill: 'ceil', prompt: `有 ${b * q + r} 位同學坐車，每輛車坐 ${b} 人，最少要幾輛車？`, type: 'num', unit: '輛', answer: q + 1, hint: `${b * q + r}÷${b}=${q}…${r}，剩下的 ${r} 人也要坐車，所以要再多一輛。` };
        },
        () => {
          const b = R(3, 9), q = R(2, 9), r = R(1, b - 1);
          return { skill: 'check', prompt: `□÷${b}=${q}…${r}，□是多少？`, type: 'num', answer: b * q + r, hint: `驗算：除數×商+餘數=被除數，${b}×${q}+${r}。` };
        },
        () => {
          const b = R(3, 9), q = R(2, 9), r = R(0, b - 1), wrong = b + R(0, 3);
          const ans = `${q}…${r}`, opts = choiceOf(ans, () => `${q + P([-1, 1])}…${P([r, r + b, wrong])}`);
          return { skill: 'pickAns', prompt: `${b * q + r}÷${b}=？`, type: 'choice', answer: r ? ans : `${q}`, options: r ? opts : choiceOf(`${q}`, () => `${q + P([-1, 1, 2])}`), hint: `${b}×${q}=${b * q}${r ? `，餘 ${r}` : '，剛好除盡'}。` };
        },
      ]);
    },
  };

  // ==================== 公分與毫米 ====================
  T.length = {
    name: '公分與毫米', code: 'N-3-12',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const c = R(1, 15); return { skill: 'cmToMm', prompt: `${c} 公分是幾毫米？`, type: 'num', unit: '毫米', answer: c * 10, hint: '1 公分 = 10 毫米。' }; },
        () => { const c = R(1, 15); return { skill: 'mmToCm', prompt: `${c * 10} 毫米是幾公分？`, type: 'num', unit: '公分', answer: c, hint: '10 毫米 = 1 公分。' }; },
        () => {
          const it = P([['鉛筆的長', '公分'], ['一隻小螞蟻的長', '毫米'], ['教室的長', '公尺'], ['一張紙的厚度', '毫米'], ['課本的寬', '公分']]);
          return { skill: 'pickUnit', prompt: `量「${it[0]}」用哪一個單位最適合？`, type: 'choice', answer: it[1], options: ['毫米', '公分', '公尺'], hint: '很小的用毫米，一般小東西用公分，很長的用公尺。' };
        },
      ]);
      if (tier === 2) return pickType([
        () => { const c = R(1, 15), m = R(1, 9); return { skill: 'mixToMm', prompt: `${c} 公分 ${m} 毫米是幾毫米？`, type: 'num', unit: '毫米', answer: c * 10 + m, hint: `${c} 公分 = ${c * 10} 毫米，再加 ${m} 毫米。` }; },
        () => { const mm = R(11, 159); if (mm % 10 === 0) return T.length.gen(2); return { skill: 'mmSplit', prompt: `${mm} 毫米 = □ 公分 ${mm % 10} 毫米，□是多少？`, type: 'num', unit: '公分', answer: Math.floor(mm / 10), hint: '每 10 毫米換成 1 公分。' }; },
        () => {
          const a = R(10, 99), b = R(10, 99);
          const ans = a > b ? '>' : a < b ? '<' : '=';
          return { skill: 'cmpUnit', prompt: `在□填入 >、< 或 =：　${Math.floor(a / 10)} 公分 ${a % 10} 毫米 □ ${b} 毫米`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: '先都換成毫米再比。' };
        },
      ]);
      return pickType([
        () => { const a = R(3, 12), am = R(1, 9), b = R(2, 9), bm = R(1, 9); const t = a * 10 + am + b * 10 + bm; return { skill: 'addLen', prompt: `${a} 公分 ${am} 毫米 + ${b} 公分 ${bm} 毫米，一共是幾毫米？`, type: 'num', unit: '毫米', answer: t, hint: '先都換成毫米再相加。' }; },
        () => { const a = R(8, 15), b = R(1, a - 2), bm = R(1, 9); return { skill: 'subLen', prompt: `一條緞帶長 ${a} 公分，剪掉 ${b} 公分 ${bm} 毫米，剩下幾毫米？`, type: 'num', unit: '毫米', answer: a * 10 - b * 10 - bm, hint: `${a * 10}−${b * 10 + bm}。` }; },
        () => { const m = R(1, 9), c = R(1, 99); return { skill: 'mToCm', prompt: `${m} 公尺 ${c} 公分是幾公分？`, type: 'num', unit: '公分', answer: m * 100 + c, hint: '1 公尺 = 100 公分。' }; },
      ]);
    },
  };

  // ==================== 時間 ====================
  const hhmm = (h, m) => `${h} 時 ${m} 分`;
  T.time = {
    name: '時間', code: 'N-3-17',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const m = R(1, 5); return { skill: 'minToSec', prompt: `${m} 分鐘是幾秒？`, type: 'num', unit: '秒', answer: m * 60, hint: '1 分 = 60 秒。' }; },
        () => { const h = R(1, 4); return { skill: 'hourToMin', prompt: `${h} 小時是幾分鐘？`, type: 'num', unit: '分鐘', answer: h * 60, hint: '1 小時 = 60 分鐘。' }; },
        () => { const m = R(1, 59); return { skill: 'minPlus', prompt: `1 小時 ${m} 分鐘是幾分鐘？`, type: 'num', unit: '分鐘', answer: 60 + m, hint: `60+${m}。` }; },
      ]);
      if (tier === 2) return pickType([
        () => { const h = R(7, 16), m = R(0, 11) * 5, d = R(2, 11) * 5; const e = h * 60 + m + d; return { skill: 'after', prompt: `現在是 ${hhmm(h, m)}，再過 ${d} 分鐘是幾時幾分？請寫「分」是多少。`, type: 'num', unit: '分', answer: e % 60, hint: `${m}+${d}=${m + d}，${m + d >= 60 ? '滿 60 分要進 1 時。' : '還沒滿 60 分，時不變。'}` }; },
        () => { const h = R(7, 16), m1 = R(0, 5) * 5, d = R(3, 10) * 5; return { skill: 'elapsed', prompt: `從 ${hhmm(h, m1)} 到 ${hhmm(h + Math.floor((m1 + d) / 60), (m1 + d) % 60)}，經過幾分鐘？`, type: 'num', unit: '分鐘', answer: d, hint: '算兩個時刻差多少分鐘。' }; },
        () => { const s = R(61, 299); return { skill: 'secSplit', prompt: `${s} 秒 = □ 分 ${s % 60} 秒，□是多少？`, type: 'num', unit: '分', answer: Math.floor(s / 60), hint: '每 60 秒換成 1 分。' }; },
      ]);
      return pickType([
        () => { const h = R(8, 14), m = R(1, 11) * 5, d = R(13, 22) * 5, e = h * 60 + m + d; return { skill: 'afterHour', prompt: `電影 ${hhmm(h, m)}開始，演了 ${Math.floor(d / 60) ? `${Math.floor(d / 60)} 小時 ${d % 60} 分鐘` : `${d} 分鐘`}，幾時結束？請寫「時」。`, type: 'num', unit: '時', answer: Math.floor(e / 60), hint: `${m}+${d} 分，滿 60 分進 1 時。` }; },
        () => { const h = R(8, 10), m = R(0, 5) * 10, h2 = h + R(1, 3), m2 = R(0, 5) * 10; const d = (h2 * 60 + m2) - (h * 60 + m); return { skill: 'elapsedLong', prompt: `從 ${hhmm(h, m)} 到 ${hhmm(h2, m2)}，一共經過幾分鐘？`, type: 'num', unit: '分鐘', answer: d, hint: '先算經過幾小時，再換成分鐘，加上多出來的分鐘。' }; },
        () => { const pm = R(1, 9), m = R(0, 11) * 5; return { skill: 'h24', prompt: `下午 ${pm} 時 ${m} 分，用 24 時制是幾時？`, type: 'num', unit: '時', answer: pm + 12, hint: '下午的時刻，24 時制要加 12。' }; },
      ]);
    },
  };

  // ==================== 角、正方形和長方形 ====================
  T.shapes = {
    name: '角與四邊形', code: 'S-3-1、S-3-2',
    // 周長題另加 S-4-3（挑戰）
    codeBy: { squarePeri: 'S-3-1、S-3-2、S-4-3', rectPeri: 'S-3-1、S-3-2、S-4-3', squareSide: 'S-3-1、S-3-2、S-4-3', rectWidth: 'S-3-1、S-3-2、S-4-3', twoSquares: 'S-3-1、S-3-2、S-4-3' },
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const s = P(['正方形', '長方形']); return { skill: 'corners', prompt: `${s}有幾個直角？`, type: 'num', unit: '個', answer: 4, hint: `${s}的四個角都是直角。` }; },
        () => { const q = P([['一個角有幾個頂點？', 1, '個'], ['一個角由幾條邊組成？', 2, '條'], ['三角形有幾個角？', 3, '個'], ['正方形有幾個角？', 4, '個']]); return { skill: 'angleParts', prompt: q[0], type: 'num', unit: q[2], answer: q[1], hint: '角由一個頂點和兩條邊組成。' }; },
        () => { const ans = '四個邊一樣長'; return { skill: 'squareProp', prompt: '正方形的邊有什麼特性？', type: 'choice', answer: ans, options: DK.shuffle([ans, '只有兩個邊一樣長', '四個邊都不一樣長', '沒有邊']), hint: '正方形四個邊一樣長，四個角都是直角。' }; },
      ]);
      if (tier === 2) return pickType([
        () => { const s = R(3, 15); return { skill: 'squarePeri', prompt: `正方形一邊長 ${s} 公分，四個邊合起來長幾公分？`, type: 'num', unit: '公分', answer: 4 * s, hint: `正方形四邊一樣長：${s}×4。` }; },
        () => { const l = R(5, 15), w = R(2, l - 1); return { skill: 'rectPeri', prompt: `長方形長 ${l} 公分、寬 ${w} 公分，四個邊合起來長幾公分？`, type: 'num', unit: '公分', answer: 2 * (l + w), hint: `(${l}+${w})×2。` }; },
        () => { const ans = '張開的程度'; return { skill: 'angleSize', prompt: '角的大小，要看什麼？', type: 'choice', answer: ans, options: DK.shuffle([ans, '邊的長短', '畫的顏色', '頂點的大小']), hint: '角的大小看兩條邊張開的程度，和邊畫多長沒有關係。' }; },
      ]);
      return pickType([
        () => { const p = R(3, 12) * 4; return { skill: 'squareSide', prompt: `正方形四個邊合起來長 ${p} 公分，一邊長幾公分？`, type: 'num', unit: '公分', answer: p / 4, hint: `${p}÷4。` }; },
        () => { const l = R(6, 15), w = R(2, l - 1); return { skill: 'rectWidth', prompt: `長方形四個邊合起來長 ${2 * (l + w)} 公分，長是 ${l} 公分，寬是幾公分？`, type: 'num', unit: '公分', answer: w, hint: `一個長加一個寬是 ${l + w}，再減掉長。` }; },
        () => { const s = R(2, 6); return { skill: 'twoSquares', prompt: `兩個一邊 ${s} 公分的正方形，並排拼成一個長方形，這個長方形四個邊合起來長幾公分？`, type: 'num', unit: '公分', answer: 2 * (2 * s + s), hint: `拼起來長 ${2 * s} 公分、寬 ${s} 公分。` }; },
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
  DK.QB.math_3a = { topics: T, make, grade: 3, semester: '上', subject: 'math' };
})(window.DK);

// 測試版：主題代號加上 g3a-，才不會和二年級的主題代號（multiply、length…）重複
(function (DK) {
  const m = DK.QB.math_3a, T2 = {}, make = m.make;
  Object.keys(m.topics).forEach((k) => (T2['g3a-' + k] = m.topics[k]));
  m.topics = T2;
  m.make = (topic, tier) => { const q = make(topic.replace(/^g3a-/, ''), tier); q.sig = topic + q.sig.slice(q.topic.length); q.topic = topic; return q; };
})(window.DK);
