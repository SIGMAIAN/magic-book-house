// 二年級上學期數學題庫（題目產生器）
// 對照 108 課綱第一學習階段數學「學習內容」。題目由程式隨機產生，跟著網頁一起載入，不放資料庫。
// 每個主題分三級：1 基礎、2 熟練、3 挑戰。每個產生器回傳一題：
// { prompt, type:'num'|'choice', answer, options?, unit?, visual?(HTML/SVG 字串), hint, speak? }
(function (DK) {
  const R = DK.rand, P = DK.pick;

  // ---------- 圖示 ----------
  const V = {};
  // 位值積木：百格板、十條、一個
  V.blocks = (h, t, o) => {
    let x = 6, parts = [];
    for (let i = 0; i < h; i++) {
      parts.push(`<g transform="translate(${x},6)"><rect width="60" height="60" rx="3" fill="#ffd166" stroke="#c98a1b" stroke-width="2"/>${[...Array(9)].map((_, k) => `<line x1="${(k + 1) * 6}" y1="0" x2="${(k + 1) * 6}" y2="60" stroke="#c98a1b" stroke-width=".7"/><line x1="0" y1="${(k + 1) * 6}" x2="60" y2="${(k + 1) * 6}" stroke="#c98a1b" stroke-width=".7"/>`).join('')}</g>`);
      x += 70;
    }
    for (let i = 0; i < t; i++) {
      parts.push(`<g transform="translate(${x},6)"><rect width="8" height="60" rx="2" fill="#7ed6c1" stroke="#2f9c84" stroke-width="1.5"/>${[...Array(9)].map((_, k) => `<line x1="0" y1="${(k + 1) * 6}" x2="8" y2="${(k + 1) * 6}" stroke="#2f9c84" stroke-width=".7"/>`).join('')}</g>`);
      x += 12;
    }
    if (t) x += 8;
    for (let i = 0; i < o; i++) {
      const col = Math.floor(i / 5), row = i % 5;
      parts.push(`<rect x="${x + col * 11}" y="${8 + row * 12}" width="8" height="8" rx="1.5" fill="#ff8fab" stroke="#d6577a" stroke-width="1.2"/>`);
    }
    if (o) x += Math.ceil(o / 5) * 11;
    return `<svg viewBox="0 0 ${Math.max(x + 6, 80)} 72" class="qv" style="max-width:${Math.min(x + 6, 520)}px">${parts.join('')}</svg>`;
  };
  // 錢幣
  V.money = (list) => {
    // list: [{v:100,n:1},{v:10,n:3},...]
    let x = 6, parts = [];
    list.forEach(({ v, n }) => {
      for (let i = 0; i < n; i++) {
        if (v >= 100) {
          parts.push(`<g transform="translate(${x},14)"><rect width="78" height="42" rx="5" fill="#9ad0f5" stroke="#3a86c8" stroke-width="2"/><text x="39" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#1d4f7a">${v}元</text></g>`);
          x += 86;
        } else {
          const r = v === 50 ? 22 : v === 10 ? 19 : v === 5 ? 16 : 13;
          parts.push(`<g transform="translate(${x + r},35)"><circle r="${r}" fill="${v === 1 ? '#e0a96d' : '#d9d9d9'}" stroke="${v === 1 ? '#a8692b' : '#8f8f8f'}" stroke-width="2"/><text y="5" text-anchor="middle" font-size="${r > 15 ? 13 : 11}" font-weight="700" fill="#444">${v}</text></g>`);
          x += r * 2 + 6;
        }
      }
      x += 8;
    });
    return `<svg viewBox="0 0 ${x + 4} 70" class="qv" style="max-width:${Math.min(x + 4, 560)}px">${parts.join('')}</svg>`;
  };
  // 直式
  V.vertical = (a, b, op) => {
    const digits = (n) => String(n).padStart(3, ' ').split('').map((c) => `<span>${c === ' ' ? '' : c}</span>`).join('');
    return `<div class="vert"><div class="r"><span class="op"></span>${digits(a)}</div><div class="r"><span class="op">${op}</span>${digits(b)}</div><div class="line"></div><div class="r"><span class="op"></span><span></span><span></span><span></span></div></div>`;
  };
  // 尺
  V.ruler = (start, len, item) => {
    const max = Math.max(15, start + len + 1), unit = 30, W = max * unit + 40;
    const x0 = 20 + start * unit, x1 = 20 + (start + len) * unit;
    const colors = { pencil: '#ffb703', crayon: '#ef476f', ribbon: '#8e7dff', straw: '#06d6a0' };
    const c = colors[item] || '#ffb703';
    let obj;
    if (item === 'pencil') obj = `<rect x="${x0}" y="14" width="${x1 - x0 - 18}" height="18" fill="${c}" stroke="#b07a00" stroke-width="1.5"/><polygon points="${x1 - 18},14 ${x1},23 ${x1 - 18},32" fill="#f6d7a7" stroke="#b07a00" stroke-width="1.5"/><polygon points="${x1 - 6},20.5 ${x1},23 ${x1 - 6},25.5" fill="#333"/>`;
    else obj = `<rect x="${x0}" y="14" width="${x1 - x0}" height="18" rx="${item === 'straw' ? 9 : 4}" fill="${c}" stroke="#555" stroke-width="1.2" opacity=".95"/>`;
    let ticks = '';
    for (let i = 0; i <= max; i++) {
      const x = 20 + i * unit;
      ticks += `<line x1="${x}" y1="44" x2="${x}" y2="${i % 5 === 0 ? 62 : 56}" stroke="#5a3825" stroke-width="1.5"/><text x="${x}" y="78" text-anchor="middle" font-size="13" fill="#5a3825">${i}</text>`;
      if (i < max) ticks += `<line x1="${x + unit / 2}" y1="44" x2="${x + unit / 2}" y2="50" stroke="#5a3825" stroke-width="1"/>`;
    }
    return `<svg viewBox="0 0 ${W} 88" class="qv" style="max-width:${Math.min(W, 600)}px">${obj}<line x1="${x0}" y1="32" x2="${x0}" y2="44" stroke="#999" stroke-dasharray="3 2"/><line x1="${x1}" y1="32" x2="${x1}" y2="44" stroke="#999" stroke-dasharray="3 2"/><rect x="8" y="42" width="${W - 16}" height="44" rx="4" fill="#fff3c4" stroke="#c9a227" stroke-width="1.5"/>${ticks}</svg>`;
  };
  // 方格圖形（多格骨牌）
  const polyomino = (n, cols = 6, rows = 4) => {
    const cells = new Set([`${R(1, cols - 2)},${R(1, rows - 2)}`]);
    let guard = 0;
    while (cells.size < n && guard++ < 500) {
      const [cx, cy] = P([...cells]).split(',').map(Number);
      const [dx, dy] = P([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      const nx = cx + dx, ny = cy + dy;
      if (nx >= 0 && ny >= 0 && nx < cols && ny < rows) cells.add(`${nx},${ny}`);
    }
    return [...cells].map((s) => s.split(',').map(Number));
  };
  V.grid = (shapes) => {
    // shapes: [{cells, label, color}]
    const cs = 22, cols = 6, rows = 4, gw = cols * cs, gap = 30;
    const parts = shapes.map((s, i) => {
      const ox = 10 + i * (gw + gap);
      let g = '';
      for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) g += `<rect x="${ox + x * cs}" y="${10 + y * cs}" width="${cs}" height="${cs}" fill="#fff" stroke="#e3cfc0"/>`;
      g += s.cells.map(([x, y]) => `<rect x="${ox + x * cs}" y="${10 + y * cs}" width="${cs}" height="${cs}" fill="${s.color}" stroke="#5a3825" stroke-width="1.2"/>`).join('');
      if (s.label) g += `<text x="${ox + gw / 2}" y="${rows * cs + 34}" text-anchor="middle" font-size="16" font-weight="700" fill="#5a3825">${s.label}</text>`;
      return g;
    }).join('');
    const W = 20 + shapes.length * gw + (shapes.length - 1) * gap;
    return `<svg viewBox="0 0 ${W} ${rows * cs + 44}" class="qv" style="max-width:${Math.min(W * 1.3, 560)}px">${parts}</svg>`;
  };
  // 分組（乘法）
  V.groups = (per, groups, kind) => {
    const icon = {
      candy: (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#ff8fab" stroke="#d6577a" stroke-width="1.2"/>`,
      berry: (x, y) => `<path d="M${x - 6} ${y - 3} Q${x} ${y + 11} ${x + 6} ${y - 3} Z" fill="#ef476f"/><rect x="${x - 4}" y="${y - 6}" width="8" height="3" rx="1.5" fill="#06d6a0"/>`,
      cookie: (x, y) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#e0a96d" stroke="#a8692b" stroke-width="1.2"/><circle cx="${x - 2}" cy="${y - 1}" r="1.2" fill="#5a3825"/><circle cx="${x + 2.5}" cy="${y + 2}" r="1.2" fill="#5a3825"/>`,
    }[kind] || ((x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#ff8fab"/>`);
    const colsIn = per <= 4 ? 2 : 3, rowsIn = Math.ceil(per / colsIn);
    const pw = colsIn * 16 + 14, ph = rowsIn * 16 + 14;
    const perRow = Math.min(groups, 5);
    let out = '';
    for (let g = 0; g < groups; g++) {
      const gx = 6 + (g % perRow) * (pw + 8), gy = 6 + Math.floor(g / perRow) * (ph + 8);
      out += `<rect x="${gx}" y="${gy}" width="${pw}" height="${ph}" rx="${ph / 2.2}" fill="#fff4e0" stroke="#d9a066" stroke-width="1.5"/>`;
      for (let i = 0; i < per; i++) out += icon(gx + 14 + (i % colsIn) * 16, gy + 14 + Math.floor(i / colsIn) * 16);
    }
    const W = 12 + perRow * (pw + 8), H = 12 + Math.ceil(groups / perRow) * (ph + 8);
    return `<svg viewBox="0 0 ${W} ${H}" class="qv" style="max-width:${Math.min(W * 1.25, 540)}px">${out}</svg>`;
  };
  // 時鐘
  V.clock = (h, m) => {
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    let nums = '';
    for (let i = 1; i <= 12; i++) {
      const a = (i * 30 - 90) * Math.PI / 180;
      nums += `<text x="${60 + Math.cos(a) * 40}" y="${60 + Math.sin(a) * 40 + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#5a3825">${i}</text>`;
    }
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const a = (i * 6 - 90) * Math.PI / 180, r1 = i % 5 === 0 ? 48 : 51;
      ticks += `<line x1="${60 + Math.cos(a) * r1}" y1="${60 + Math.sin(a) * r1}" x2="${60 + Math.cos(a) * 54}" y2="${60 + Math.sin(a) * 54}" stroke="#5a3825" stroke-width="${i % 5 === 0 ? 2 : 0.8}"/>`;
    }
    return `<svg viewBox="0 0 120 120" class="qv" style="max-width:170px"><circle cx="60" cy="60" r="57" fill="#fff" stroke="#ff8fab" stroke-width="5"/>${ticks}${nums}<line x1="60" y1="60" x2="60" y2="34" stroke="#d6577a" stroke-width="5" stroke-linecap="round" transform="rotate(${ha} 60 60)"/><line x1="60" y1="60" x2="60" y2="16" stroke="#3a86c8" stroke-width="3" stroke-linecap="round" transform="rotate(${ma} 60 60)"/><circle cx="60" cy="60" r="4" fill="#5a3825"/></svg>`;
  };
  DK.QV = V;

  // ---------- 小工具 ----------
  const carryHint = (a, b) => {
    const ao = a % 10, bo = b % 10, s = ao + bo;
    if (s >= 10) return `個位 ${ao}+${bo}=${s}，個位寫 ${s - 10}，進 1 到十位；十位記得多加 1。`;
    return `先算個位 ${ao}+${bo}=${s}，再算十位。`;
  };
  const borrowHint = (a, b) => {
    const ao = a % 10, bo = b % 10;
    if (ao < bo) return `個位 ${ao} 不夠減 ${bo}，向十位借 1（10 個一）：${ao + 10}−${bo}=${ao + 10 - bo}；十位借走後要少 1。`;
    return `先算個位 ${ao}−${bo}=${ao - bo}，再算十位。`;
  };
  const timeStr = (h, m) => (m === 0 ? `${h}時` : `${h}時${m}分`);
  const choiceOf = (answer, gen) => DK.distractors(answer, gen, 3);
  const names = ['小兔', '小熊', '小貓', '小狗', '小鹿'];

  // ---------- 主題 ----------
  const T = {};

  T.num200 = {
    name: '200 以內的數', code: 'N-2-1、R-2-1、N-2-5',
    gen(tier) {
      if (tier === 1) {
        if (Math.random() < 0.55) {
          const h = R(0, 1), t = R(h ? 0 : 1, 9), o = R(0, 9), n = h * 100 + t * 10 + o;
          return { skill: 'blocks', prompt: '這些積木合起來是多少？', type: 'num', answer: n, visual: V.blocks(h, t, o), hint: '1 片大方板是 100，1 條是 10，1 顆小方塊是 1。先數百、再數十、最後數一。' };
        }
        let a = R(20, 199), b = Math.random() < 0.15 ? a : R(20, 199);
        const ans = a > b ? '>' : a < b ? '<' : '=';
        return { skill: 'compare', prompt: `在□填入 >、< 或 =：　${a} □ ${b}`, speak: `${a} 和 ${b}，哪一個比較大？`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: '先比百位，百位一樣再比十位，十位也一樣再比個位。開口朝向大的數。' };
      }
      if (tier === 2) {
        if (Math.random() < 0.5) {
          const n = R(100, 199), which = P(['百', '十', '個']);
          const d = which === '百' ? Math.floor(n / 100) : which === '十' ? Math.floor(n / 10) % 10 : n % 10;
          return { skill: 'digit', prompt: `${n} 的${which}位數字是多少？`, type: 'num', answer: d, hint: `把 ${n} 拆開：${Math.floor(n / 100)} 個百、${Math.floor(n / 10) % 10} 個十、${n % 10} 個一。` };
        }
        const hund = R(0, 1), ten = R(1, 6), five = R(0, 1), one = R(0, 4);
        const list = [{ v: 100, n: hund }, { v: 10, n: ten }, { v: 5, n: five }, { v: 1, n: one }].filter((x) => x.n);
        const total = hund * 100 + ten * 10 + five * 5 + one;
        return { skill: 'money', prompt: '小兔的錢包裡一共有多少元？', type: 'num', unit: '元', answer: total, visual: V.money(list), hint: '先數大的錢：100 元，再 10 元一個一個數，最後加上 5 元和 1 元。' };
      }
      if (Math.random() < 0.5) {
        const step = P([2, 5, 10]), dir = P([1, -1]);
        let s = dir > 0 ? R(20, 199 - step * 4) : R(20 + step * 4, 199);
        const seq = [0, 1, 2, 3].map((i) => s + dir * step * i), ans = s + dir * step * 4;
        return { skill: 'pattern', prompt: `照規律，下一個數是多少？　${seq.join('、')}、□`, speak: `${seq.join('、')}，下一個數是多少？`, type: 'num', answer: ans, hint: `每次${dir > 0 ? '多' : '少'} ${step}。` };
      }
      const n = R(30, 185), k = P([1, 10]), more = Math.random() < 0.5;
      return { skill: 'moreLess', prompt: `比 ${n} ${more ? '多' : '少'} ${k} 的數是多少？`, type: 'num', answer: more ? n + k : n - k, hint: k === 10 ? `${more ? '多' : '少'} 10 就是十位${more ? '加' : '減'} 1，個位不變。` : `${more ? '多' : '少'} 1 就是往${more ? '後' : '前'}數一個。` };
    },
  };

  T.addsub2 = {
    name: '二位數的直式加減', code: 'N-2-2',
    gen(tier) {
      const add = Math.random() < 0.5;
      let a, b;
      if (tier === 1) {
        if (add) { do { a = R(11, 78); b = R(1, 30); } while ((a % 10) + (b % 10) > 9 || a + b > 99); }
        else { a = R(25, 99); const bo = R(0, a % 10), bt = R(0, Math.floor(a / 10) - 1); b = bt * 10 + bo || 1; }
      } else if (tier === 2) {
        if (add) { do { a = R(12, 79); b = R(12, 79); } while ((a % 10) + (b % 10) < 10 || a + b > 99); }
        else { do { a = R(30, 98); b = R(11, a - 5); } while ((a % 10) >= (b % 10)); }
      } else {
        if (add) { do { a = R(35, 99); b = R(35, 99); } while (a + b < 100); }
        else { a = R(50, 99); b = R(10, a - 10); if (Math.random() < 0.5) { a = 100; b = R(11, 89); } }
      }
      const ans = add ? a + b : a - b;
      const word = tier === 3 && Math.random() < 0.4;
      if (word) {
        const who = P(names);
        const prompt = add ? `${who}烤了 ${a} 個杯子蛋糕，又烤了 ${b} 個，一共烤了幾個？` : `${who}有 ${a} 顆糖果，送出 ${b} 顆，還剩幾顆？`;
        return { skill: add ? 'add' : 'sub', prompt, type: 'num', unit: add ? '個' : '顆', answer: ans, visual: V.vertical(a, b, add ? '+' : '−'), hint: add ? carryHint(a, b) : borrowHint(a, b) };
      }
      return { skill: add ? 'add' : 'sub', prompt: `用直式算算看：${a} ${add ? '+' : '−'} ${b} = ？`, speak: `${a} ${add ? '加' : '減'} ${b} 等於多少？`, type: 'num', answer: ans, visual: V.vertical(a, b, add ? '+' : '−'), hint: add ? carryHint(a, b) : borrowHint(a, b) };
    },
  };

  T.length = {
    name: '量長度（公分）', code: 'N-2-11、S-2-3',
    gen(tier) {
      const item = P(['pencil', 'crayon', 'ribbon', 'straw']);
      const itemName = { pencil: '鉛筆', crayon: '蠟筆', ribbon: '緞帶', straw: '吸管' }[item];
      if (tier === 1) {
        const len = R(3, 14);
        return { skill: 'ruler0', prompt: `${itemName}長幾公分？`, type: 'num', unit: '公分', answer: len, visual: V.ruler(0, len, item), hint: '一端對齊 0，另一端對到幾，就是幾公分。' };
      }
      if (tier === 2) {
        const s = R(1, 5), len = R(3, 10);
        return { skill: 'rulerShift', prompt: `${itemName}沒有對齊 0，它長幾公分？`, type: 'num', unit: '公分', answer: len, visual: V.ruler(s, len, item), hint: `從 ${s} 量到 ${s + len}，中間有 ${s + len}−${s}=${len} 個 1 公分。` };
      }
      const r = Math.random();
      if (r < 0.3) {
        const opts = [['一枝鉛筆', '15 公分', ['15 公尺', '150 公分', '1 公分']], ['一塊橡皮擦', '4 公分', ['4 公尺', '40 公分', '400 公分']], ['一張課桌的長', '60 公分', ['6 公分', '60 公尺', '600 公尺']], ['教室門的高', '2 公尺', ['2 公分', '20 公分', '20 公尺']]];
        const [what, ans, wrong] = P(opts);
        return { skill: 'estimate', prompt: `${what}的長大約是多少？`, type: 'choice', answer: ans, options: DK.shuffle([ans, ...wrong]), hint: '想一想手掌、尺的長度。1 公尺等於 100 公分，很長喔！' };
      }
      const a = R(8, 40), b = R(3, 15);
      const kind = P(['longer', 'join', 'cut']);
      if (kind === 'longer') return { skill: 'longer', prompt: `紅色緞帶長 ${a} 公分，藍色緞帶比紅色長 ${b} 公分。藍色緞帶長幾公分？`, type: 'num', unit: '公分', answer: a + b, hint: `比它長，要用加法：${a}+${b}。` };
      if (kind === 'join') return { skill: 'join', prompt: `把 ${a} 公分和 ${b} 公分的兩條吸管接起來（不重疊），一共長幾公分？`, type: 'num', unit: '公分', answer: a + b, hint: `接起來就是合起來：${a}+${b}。` };
      return { skill: 'cut', prompt: `一條 ${a + b} 公分的緞帶，剪掉 ${b} 公分，還剩幾公分？`, type: 'num', unit: '公分', answer: a, hint: `剪掉要用減法：${a + b}−${b}。` };
    },
  };

  T.addsubWord = {
    name: '加減關係與應用', code: 'N-2-3、R-2-4、N-2-8、R-2-2',
    gen(tier) {
      if (tier === 1) {
        const c = R(30, 99), b = R(5, c - 10), a = c - b;
        if (Math.random() < 0.5) return { skill: 'boxFirst', prompt: `□ + ${b} = ${c}，□ 是多少？`, type: 'num', answer: a, hint: `□ = ${c} − ${b}，用減法找出來，再用加法驗算。` };
        return { skill: 'boxSecond', prompt: `${a} + □ = ${c}，□ 是多少？`, type: 'num', answer: b, hint: `□ = ${c} − ${a}，用減法找出來。` };
      }
      if (tier === 2) {
        const r = Math.random(), who = P(names);
        if (r < 0.35) { const b = R(10, 40), c = R(10, 55); return { skill: 'boxSub', prompt: `□ − ${b} = ${c}，□ 是多少？`, type: 'num', answer: b + c, hint: `□ = ${c} + ${b}，減掉的要加回來。` }; }
        if (r < 0.7) { const b = R(8, 35), c = R(10, 50); return { skill: 'original', prompt: `${who}有一些餅乾，吃掉 ${b} 片後還剩 ${c} 片。原來有幾片？`, type: 'num', unit: '片', answer: b + c, hint: `原來的 = 吃掉的 + 剩下的：${b}+${c}。` }; }
        const a = R(40, 95), c = R(10, a - 10);
        return { skill: 'given', prompt: `${who}有 ${a} 張貼紙，送給朋友一些後還剩 ${c} 張。送出了幾張？`, type: 'num', unit: '張', answer: a - c, hint: `送出的 = 原來的 − 剩下的：${a}−${c}。` };
      }
      const r = Math.random();
      if (r < 0.35) {
        const a = R(11, 49), s = R(1, 9), x = 10 - (a % 10) + (Math.random() < 0.5 ? 0 : 10), b = R(11, 45);
        return { skill: 'three', prompt: `${a} + ${b} + ${x} = ？`, speak: `${a} 加 ${b} 加 ${x} 等於多少？`, type: 'num', answer: a + b + x, hint: `可以先算 ${a}+${x}=${a + x}（湊成整十比較好算），再加 ${b}。` };
      }
      const a = R(30, 80), b = R(5, 25), c = R(5, 30);
      if (r < 0.7) return { skill: 'twoStep', prompt: `盒子裡有 ${a} 顆草莓，小兔吃掉 ${b} 顆，又放進 ${c} 顆。現在有幾顆？`, type: 'num', unit: '顆', answer: a - b + c, hint: `兩個步驟：先算 ${a}−${b}=${a - b}，再算 ${a - b}+${c}。` };
      return { skill: 'twoStep', prompt: `麵包店早上做了 ${a} 個麵包，中午又做了 ${c} 個，賣掉 ${b} 個。還剩幾個？`, type: 'num', unit: '個', answer: a + c - b, hint: `先算一共做了 ${a}+${c}=${a + c} 個，再減掉賣掉的 ${b} 個。` };
    },
  };

  T.area = {
    name: '面積、容量與重量的比較', code: 'N-2-12、S-2-5',
    gen(tier) {
      if (tier === 1) {
        let na = R(4, 9), nb = R(4, 9); if (Math.random() < 0.15) nb = na;
        const A = polyomino(na), B = polyomino(nb);
        const ans = na > nb ? '甲' : na < nb ? '乙' : '一樣大';
        return { skill: 'compareGrid', prompt: '甲、乙哪一個圖形的面積比較大？', type: 'choice', answer: ans, options: ['甲', '乙', '一樣大'], visual: V.grid([{ cells: A, label: '甲', color: '#ffb3c6' }, { cells: B, label: '乙', color: '#a0e7d8' }]), hint: `數一數格子：甲有 ${na} 格，乙有 ${nb} 格。格子多的面積比較大。` };
      }
      if (tier === 2) {
        if (Math.random() < 0.55) {
          const n = R(5, 12), S = polyomino(n);
          return { skill: 'countGrid', prompt: '這個圖形的面積是幾格？', type: 'num', unit: '格', answer: n, visual: V.grid([{ cells: S, color: '#ffd166' }]), hint: '一格一格數，數過的可以用手指點一下，才不會重複。' };
        }
        let a = R(4, 12), b = R(4, 12); if (a === b) b++;
        const ans = a > b ? '水壺' : '水瓶';
        return { skill: 'capacity', prompt: `用同樣的杯子倒水：水壺倒滿了 ${a} 杯，水瓶倒滿了 ${b} 杯。哪一個裝得比較多？`, type: 'choice', answer: ans, options: ['水壺', '水瓶', '一樣多'], hint: '杯子一樣大時，倒的杯數越多，裝得越多。' };
      }
      if (Math.random() < 0.55) {
        let na = R(6, 12), nb = R(3, na - 1);
        const A = polyomino(na), B = polyomino(nb);
        return { skill: 'diffGrid', prompt: '甲比乙多幾格？', type: 'num', unit: '格', answer: na - nb, visual: V.grid([{ cells: A, label: '甲', color: '#ffb3c6' }, { cells: B, label: '乙', color: '#a0e7d8' }]), hint: `甲 ${na} 格，乙 ${nb} 格，${na}−${nb}。` };
      }
      const a = R(10, 30), b = R(5, a - 2);
      return { skill: 'weight', prompt: `西瓜和 ${a} 個積木一樣重，鳳梨和 ${b} 個積木一樣重。西瓜比鳳梨重幾個積木？`, type: 'num', unit: '個', answer: a - b, hint: `用同樣的積木比，${a}−${b}。` };
    },
  };

  const multTopic = (name, set) => ({
    name, code: 'N-2-6、N-2-7、R-2-3',
    gen(tier) {
      const f = P(set), k = R(tier === 1 ? 2 : 1, 9), p = f * k;
      const skip = [...Array(k)].map((_, i) => f * (i + 1)).join('、');
      if (tier === 1) {
        const kind = P(['candy', 'berry', 'cookie']), what = { candy: '顆糖', berry: '顆草莓', cookie: '片餅乾' }[kind];
        return { skill: 'groups', prompt: `每盤 ${f} ${what}，${k} 盤一共幾${what.slice(0, 1)}？（${f} × ${k}）`, speak: `每盤 ${f} ${what}，${k} 盤一共有幾${what.slice(0, 1)}？`, type: 'num', unit: what.slice(0, 1), answer: p, visual: V.groups(f, k, kind), hint: `${f} 個 ${f} 個數，數 ${k} 次：${skip}。` };
      }
      if (tier === 2) return { skill: 'fact', prompt: `${f} × ${k} = ？`, speak: `${f} 乘以 ${k} 等於多少？`, type: 'num', answer: p, hint: `${f} 的乘法：${skip}。` };
      const r = Math.random();
      if (r < 0.35) return { skill: 'missing', prompt: `${f} × □ = ${p}，□ 是多少？`, type: 'num', answer: k, hint: `${f} 個一數：${skip}，數到 ${p} 數了幾次？` };
      if (r < 0.65) return { skill: 'times', prompt: `${f} 的 ${k} 倍是多少？`, type: 'num', answer: p, hint: `${f} 的 ${k} 倍就是 ${f} × ${k}。` };
      const who = P(names);
      return { skill: 'word', prompt: `一包馬卡龍有 ${f} 個，${who}買了 ${k} 包，一共有幾個？`, type: 'num', unit: '個', answer: p, hint: `每包 ${f} 個，${k} 包，用乘法 ${f} × ${k}。` };
    },
  });
  T.mult2548 = multTopic('2、5、4、8 的乘法', [2, 5, 4, 8]);
  T.mult3697 = multTopic('3、6、9、7 的乘法', [3, 6, 9, 7]);

  T.clock = {
    name: '幾時幾分', code: 'N-2-13',
    gen(tier) {
      let h = R(1, 12), m;
      if (tier === 1) m = P([0, 30]); else if (tier === 2) m = R(1, 11) * 5; else m = R(1, 59);
      if (tier === 3 && Math.random() < 0.45) {
        const add = P([10, 15, 20]);
        m = R(0, 59 - add);
        const ans = timeStr(h, m + add);
        const options = choiceOf(ans, () => timeStr(P([h, h + 1 > 12 ? 1 : h + 1]), DK.clamp(m + add + P([-10, -5, 5, 10, 0]), 1, 59)));
        return { skill: 'later', prompt: `鐘面上現在的時刻，再過 ${add} 分鐘是幾時幾分？`, type: 'choice', answer: ans, options, visual: V.clock(h, m), hint: `現在是 ${timeStr(h, m)}，分針再走 ${add} 分鐘。` };
      }
      const ans = timeStr(h, m);
      const options = choiceOf(ans, () => {
        const t = Math.random();
        if (t < 0.3 && m % 5 === 0) return timeStr((m / 5) || 12, (h % 12) * 5); // 長短針看反
        if (t < 0.6) return timeStr(h === 12 ? 1 : h + 1, m);
        if (tier === 1) return timeStr(h, m === 0 ? 30 : 0);
        return timeStr(h, DK.clamp(m + P([-5, 5, 10]), 0, 55));
      });
      return { skill: 'read', prompt: '鐘面上是幾時幾分？', type: 'choice', answer: ans, options, visual: V.clock(h, m), hint: '短的紅色針是時針，指著或剛過幾，就是幾時；長的藍色針是分針，從 12 開始一大格是 5 分鐘。' };
    },
  };

  // ---------- 對外介面 ----------
  const make = (topic, tier) => {
    const t = T[topic];
    const q = t.gen(DK.clamp(tier, 1, 3));
    q.topic = topic; q.tier = tier; q.element = 'math'; q.id = DK.uid();
    if (q.type === 'choice') q.answer = String(q.answer);
    q.sig = `${topic}|${q.prompt}|${q.answer}`;
    q.skill = q.skill || 'main'; // 技能小類：錯題菁英怪換題時，出同一種題型的新題
    return q;
  };
  // 多科目：每科把自己的題庫登記在 DK.QB，js/questions/registry.js 再合成 DK.Q
  DK.QB = DK.QB || {};
  DK.QB.math = { topics: T, make, grade: 2, subject: 'math' };
  DK.Q = DK.QB.math;
})(window.DK);
