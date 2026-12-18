// 二年級上學期數學題庫（題目產生器）
// 對照 108 課綱第一學習階段數學「學習內容」。題目由程式隨機產生，跟著網頁一起載入，不放資料庫。
// 每個主題分三級：1 基礎、2 熟練、3 挑戰。每個產生器回傳一題：
// { prompt, type:'num'|'choice', answer, options?, unit?, visual?(HTML/SVG 字串), hint, speak? }
(function (DK) {
  const R = DK.rand, P = DK.pick;

  // ---------- 圖示 ----------
  const V = {};
  // 布偶立體：只「多加」淡淡的影子和亮面（class="d3"），原本的形狀、格線、刻度、數字一個都不動、不移位。
  // 不用亂數，所以出題順序和答案完全不變。
  let g3 = 0;
  const D3 = () => {
    const id = `q3d${++g3}`;
    return {
      defs: `<defs><linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3d2c5e" stop-opacity=".14"/></linearGradient><radialGradient id="${id}r" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3d2c5e" stop-opacity=".18"/></radialGradient></defs>`,
      L: `url(#${id}l)`, C: `url(#${id}r)`,
    };
  };
  const shR = (x, y, w, h, rx = 0, dy = 2) => `<rect class="d3" x="${x}" y="${y + dy}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''} fill="#3d2c5e" opacity=".16"/>`; // 下面的影子
  const glR = (d, x, y, w, h, rx = 0, k = 1) => `<rect class="d3" x="${x + k}" y="${y + k}" width="${w - 2 * k}" height="${h - 2 * k}"${rx ? ` rx="${rx}"` : ''} fill="${d.L}"/>`; // 上亮下暗
  // 位值積木：百格板、十條、一個
  V.blocks = (h, t, o) => {
    const d = D3();
    let x = 6, parts = [];
    for (let i = 0; i < h; i++) {
      parts.push(`<g transform="translate(${x},6)">${shR(0, 0, 60, 60, 3)}<rect width="60" height="60" rx="3" fill="#ffd166" stroke="#c98a1b" stroke-width="2"/>${glR(d, 0, 0, 60, 60, 3)}${[...Array(9)].map((_, k) => `<line x1="${(k + 1) * 6}" y1="0" x2="${(k + 1) * 6}" y2="60" stroke="#c98a1b" stroke-width=".7"/><line x1="0" y1="${(k + 1) * 6}" x2="60" y2="${(k + 1) * 6}" stroke="#c98a1b" stroke-width=".7"/>`).join('')}</g>`);
      x += 70;
    }
    for (let i = 0; i < t; i++) {
      parts.push(`<g transform="translate(${x},6)"><rect width="8" height="60" rx="2" fill="#7ed6c1" stroke="#2f9c84" stroke-width="1.5"/>${glR(d, 0, 0, 8, 60, 2, 0.75)}${[...Array(9)].map((_, k) => `<line x1="0" y1="${(k + 1) * 6}" x2="8" y2="${(k + 1) * 6}" stroke="#2f9c84" stroke-width=".7"/>`).join('')}</g>`);
      x += 12;
    }
    if (t) x += 8;
    for (let i = 0; i < o; i++) {
      const col = Math.floor(i / 5), row = i % 5;
      parts.push(`<rect x="${x + col * 11}" y="${8 + row * 12}" width="8" height="8" rx="1.5" fill="#ff8fab" stroke="#d6577a" stroke-width="1.2"/>`);
    }
    if (o) x += Math.ceil(o / 5) * 11;
    return `<svg viewBox="0 0 ${Math.max(x + 6, 80)} 72" class="qv" style="max-width:${Math.min(x + 6, 520)}px">${d.defs}${parts.join('')}</svg>`;
  };
  // 錢幣
  V.money = (list) => {
    // list: [{v:100,n:1},{v:10,n:3},...]
    const d = D3();
    let x = 6, parts = [];
    list.forEach(({ v, n }) => {
      for (let i = 0; i < n; i++) {
        if (v >= 100) {
          parts.push(`<g transform="translate(${x},14)">${shR(0, 0, 78, 42, 5)}<rect width="78" height="42" rx="5" fill="#9ad0f5" stroke="#3a86c8" stroke-width="2"/>${glR(d, 0, 0, 78, 42, 5)}<text x="39" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#1d4f7a">${v}元</text></g>`);
          x += 86;
        } else {
          const r = v === 50 ? 22 : v === 10 ? 19 : v === 5 ? 16 : 13;
          parts.push(`<g transform="translate(${x + r},35)"><circle class="d3" cy="2" r="${r}" fill="#3d2c5e" opacity=".16"/><circle r="${r}" fill="${v === 1 ? '#e0a96d' : '#d9d9d9'}" stroke="${v === 1 ? '#a8692b' : '#8f8f8f'}" stroke-width="2"/><circle class="d3" r="${r - 1}" fill="${d.C}"/><text y="5" text-anchor="middle" font-size="${r > 15 ? 13 : 11}" font-weight="700" fill="#444">${v}</text></g>`);
          x += r * 2 + 6;
        }
      }
      x += 8;
    });
    return `<svg viewBox="0 0 ${x + 4} 70" class="qv" style="max-width:${Math.min(x + 4, 560)}px">${d.defs}${parts.join('')}</svg>`;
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
    const d = D3();
    let obj;
    if (item === 'pencil') obj = `${shR(x0, 14, x1 - x0 - 18, 18)}<rect x="${x0}" y="14" width="${x1 - x0 - 18}" height="18" fill="${c}" stroke="#b07a00" stroke-width="1.5"/>${glR(d, x0, 14, x1 - x0 - 18, 18, 0, 0.75)}<polygon points="${x1 - 18},14 ${x1},23 ${x1 - 18},32" fill="#f6d7a7" stroke="#b07a00" stroke-width="1.5"/><polygon points="${x1 - 6},20.5 ${x1},23 ${x1 - 6},25.5" fill="#333"/>`;
    else obj = `${shR(x0, 14, x1 - x0, 18, item === 'straw' ? 9 : 4)}<rect x="${x0}" y="14" width="${x1 - x0}" height="18" rx="${item === 'straw' ? 9 : 4}" fill="${c}" stroke="#555" stroke-width="1.2" opacity=".95"/>${glR(d, x0, 14, x1 - x0, 18, item === 'straw' ? 8 : 3, 0.6)}`;
    let ticks = '';
    for (let i = 0; i <= max; i++) {
      const x = 20 + i * unit;
      ticks += `<line x1="${x}" y1="44" x2="${x}" y2="${i % 5 === 0 ? 62 : 56}" stroke="#5a3825" stroke-width="1.5"/><text x="${x}" y="78" text-anchor="middle" font-size="13" fill="#5a3825">${i}</text>`;
      if (i < max) ticks += `<line x1="${x + unit / 2}" y1="44" x2="${x + unit / 2}" y2="50" stroke="#5a3825" stroke-width="1"/>`;
    }
    return `<svg viewBox="0 0 ${W} 88" class="qv" style="max-width:${Math.min(W, 600)}px">${d.defs}${obj}<line x1="${x0}" y1="32" x2="${x0}" y2="44" stroke="#999" stroke-dasharray="3 2"/><line x1="${x1}" y1="32" x2="${x1}" y2="44" stroke="#999" stroke-dasharray="3 2"/>${shR(8, 42, W - 16, 44, 4, 1.5)}<rect x="8" y="42" width="${W - 16}" height="44" rx="4" fill="#fff3c4" stroke="#c9a227" stroke-width="1.5"/>${glR(d, 8, 42, W - 16, 44, 4, 0.75)}${ticks}</svg>`;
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
    const cs = 22, cols = 6, rows = 4, gw = cols * cs, gap = 30, d = D3();
    const parts = shapes.map((s, i) => {
      const ox = 10 + i * (gw + gap);
      let g = '';
      for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) g += `<rect x="${ox + x * cs}" y="${10 + y * cs}" width="${cs}" height="${cs}" fill="#fff" stroke="#e3cfc0"/>`;
      g += s.cells.map(([x, y]) => `<rect x="${ox + x * cs}" y="${10 + y * cs}" width="${cs}" height="${cs}" fill="${s.color}" stroke="#5a3825" stroke-width="1.2"/>${glR(d, ox + x * cs, 10 + y * cs, cs, cs, 0, 0.6)}`).join('');
      if (s.label) g += `<text x="${ox + gw / 2}" y="${rows * cs + 34}" text-anchor="middle" font-size="16" font-weight="700" fill="#5a3825">${s.label}</text>`;
      return g;
    }).join('');
    const W = 20 + shapes.length * gw + (shapes.length - 1) * gap;
    return `<svg viewBox="0 0 ${W} ${rows * cs + 44}" class="qv" style="max-width:${Math.min(W * 1.3, 560)}px">${d.defs}${parts}</svg>`;
  };
  // 分組（乘法）
  V.groups = (per, groups, kind) => {
    const d = D3();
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
      out += `${shR(gx, gy, pw, ph, ph / 2.2)}<rect x="${gx}" y="${gy}" width="${pw}" height="${ph}" rx="${ph / 2.2}" fill="#fff4e0" stroke="#d9a066" stroke-width="1.5"/>${glR(d, gx, gy, pw, ph, ph / 2.2 - 0.75, 0.75)}`;
      for (let i = 0; i < per; i++) out += icon(gx + 14 + (i % colsIn) * 16, gy + 14 + Math.floor(i / colsIn) * 16);
    }
    const W = 12 + perRow * (pw + 8), H = 12 + Math.ceil(groups / perRow) * (ph + 8);
    return `<svg viewBox="0 0 ${W} ${H}" class="qv" style="max-width:${Math.min(W * 1.25, 540)}px">${d.defs}${out}</svg>`;
  };
  // 時鐘
  V.clock = (h, m) => {
    const d = D3();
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
    return `<svg viewBox="0 0 120 120" class="qv" style="max-width:170px">${d.defs}<circle class="d3" cx="60" cy="61.5" r="58" fill="#3d2c5e" opacity=".14"/><circle cx="60" cy="60" r="57" fill="#fff" stroke="#ff8fab" stroke-width="5"/><circle class="d3" cx="60" cy="60" r="54.5" fill="${d.C}" opacity=".7"/>${ticks}${nums}<line x1="60" y1="60" x2="60" y2="34" stroke="#d6577a" stroke-width="5" stroke-linecap="round" transform="rotate(${ha} 60 60)"/><line x1="60" y1="60" x2="60" y2="16" stroke="#3a86c8" stroke-width="3" stroke-linecap="round" transform="rotate(${ma} 60 60)"/><circle cx="60" cy="60" r="4" fill="#5a3825"/></svg>`;
  };
  // 一排 1 公分小方塊和上面的鉛筆（數幾個小方塊一樣長）
  V.cubes = (n) => {
    const u = 30, x0 = 14, W = x0 * 2 + n * u;
    const x1 = x0 + n * u, d = D3();
    const pencil = `${shR(x0, 10, n * u - 18, 18)}<rect x="${x0}" y="10" width="${n * u - 18}" height="18" fill="#ffb703" stroke="#b07a00" stroke-width="1.5"/>${glR(d, x0, 10, n * u - 18, 18, 0, 0.75)}<polygon points="${x1 - 18},10 ${x1},19 ${x1 - 18},28" fill="#f6d7a7" stroke="#b07a00" stroke-width="1.5"/><polygon points="${x1 - 6},16.5 ${x1},19 ${x1 - 6},21.5" fill="#333"/>`;
    let cubes = '';
    for (let i = 0; i < n; i++) cubes += `${shR(x0 + i * u + 1, 40, u - 2, u - 2, 3)}<rect x="${x0 + i * u + 1}" y="40" width="${u - 2}" height="${u - 2}" rx="3" fill="${i % 2 ? '#a0e7d8' : '#ffb3c6'}" stroke="#5a3825" stroke-width="1.2"/>${glR(d, x0 + i * u + 1, 40, u - 2, u - 2, 2.4, 0.6)}`;
    return `<svg viewBox="0 0 ${W} 80" class="qv" style="max-width:${Math.min(W, 560)}px">${d.defs}${pencil}<line x1="${x0}" y1="30" x2="${x0}" y2="40" stroke="#999" stroke-dasharray="3 2"/><line x1="${x1}" y1="30" x2="${x1}" y2="40" stroke="#999" stroke-dasharray="3 2"/>${cubes}</svg>`;
  };
  // 天平：比較重的那一邊比較低
  V.balance = (left, right, heavy) => {
    const tilt = heavy === 'L' ? -10 : heavy === 'R' ? 10 : 0;
    const a = tilt * Math.PI / 180, cx = 150, cy = 52, half = 100;
    const lx = cx - Math.cos(a) * half, ly = cy - Math.sin(a) * half;
    const rx = cx + Math.cos(a) * half, ry = cy + Math.sin(a) * half, d = D3();
    const pan = (x, y, label, color) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 22}" stroke="#5a3825" stroke-width="2"/><path d="M${x - 44} ${y + 22} Q${x} ${y + 44} ${x + 44} ${y + 22} Z" fill="#ffe8b6" stroke="#c98a1b" stroke-width="2"/><path class="d3" d="M${x - 44} ${y + 22} Q${x} ${y + 44} ${x + 44} ${y + 22} Z" fill="${d.L}"/>${shR(x - 38, y - 6, 76, 26, 8)}<rect x="${x - 38}" y="${y - 6}" width="76" height="26" rx="8" fill="${color}" stroke="#5a3825" stroke-width="1.5"/>${glR(d, x - 38, y - 6, 76, 26, 7.25, 0.75)}<text x="${x}" y="${y + 12}" text-anchor="middle" font-size="15" font-weight="700" fill="#5a3825">${label}</text>`;
    return `<svg viewBox="0 0 300 150" class="qv" style="max-width:320px">${d.defs}<polygon points="${cx},${cy} ${cx - 26},140 ${cx + 26},140" fill="#c9a227" stroke="#8a6a12" stroke-width="2"/><polygon class="d3" points="${cx},${cy} ${cx - 26},140 ${cx + 26},140" fill="${d.L}"/><line x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" stroke="#5a3825" stroke-width="6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="6" fill="#5a3825"/>${pan(lx, ly - 30, left, '#ffb3c6')}${pan(rx, ry - 30, right, '#a0e7d8')}</svg>`;
  };
  // 兩排杯子（倒滿幾杯）
  V.cups = (rows) => {
    // rows: [{label, n}]
    const d = D3();
    const cup = (x, y) => `<path d="M${x} ${y} L${x + 22} ${y} L${x + 19} ${y + 28} L${x + 3} ${y + 28} Z" fill="#9ad0f5" stroke="#3a86c8" stroke-width="1.6"/><path class="d3" d="M${x + 1} ${y + 1} L${x + 21} ${y + 1} L${x + 18.1} ${y + 27} L${x + 3.9} ${y + 27} Z" fill="${d.L}"/><rect x="${x + 2}" y="${y + 6}" width="18" height="4" fill="#d6ecfb" opacity=".8"/>`;
    let out = '', W = 0;
    rows.forEach((r, i) => {
      const y = 8 + i * 42;
      out += `<text x="8" y="${y + 21}" font-size="15" font-weight="700" fill="#5a3825">${r.label}</text>`;
      for (let k = 0; k < r.n; k++) out += cup(64 + k * 30, y);
      W = Math.max(W, 64 + r.n * 30 + 8);
    });
    return `<svg viewBox="0 0 ${W} ${16 + rows.length * 42}" class="qv" style="max-width:${Math.min(W * 1.2, 480)}px">${d.defs}${out}</svg>`;
  };
  DK.QV = V;

  // ---------- 小工具 ----------
  const carryHint = (a, b) => {
    const ao = a % 10, bo = b % 10, s = ao + bo;
    const at = Math.floor(a / 10), bt = Math.floor(b / 10), ts = at + bt + (s >= 10 ? 1 : 0);
    if (a + b >= 100) { // 進位到百位：十位也寫完整
      const one = s >= 10 ? `個位 ${ao}+${bo}=${s}，個位寫 ${s - 10}，進 1 到十位，十位 ${at}+${bt}+1=${ts}` : `個位 ${ao}+${bo}=${s}，十位 ${at}+${bt}=${ts}`;
      return `${one}，十位寫 ${ts - 10}，進 1 到百位。`;
    }
    if (s >= 10) return `個位 ${ao}+${bo}=${s}，個位寫 ${s - 10}，進 1 到十位；十位記得多加 1。`;
    return `先算個位 ${ao}+${bo}=${s}，再算十位。`;
  };
  const borrowHint = (a, b) => {
    const ao = a % 10, bo = b % 10, bt = Math.floor(b / 10) % 10;
    if (a === 100 && ao < bo) return `個位 0 不夠減 ${bo}，先向百位借 1 到十位，再向十位借 1 給個位：10−${bo}=${10 - bo}，十位剩下 9，9−${bt}=${9 - bt}。`;
    if (a === 100) return `個位 0−0=0；十位 0 不夠減 ${bt}，向百位借 1 變成 10，10−${bt}=${10 - bt}。`;
    if (ao < bo) return `個位 ${ao} 不夠減 ${bo}，向十位借 1（10 個一）：${ao + 10}−${bo}=${ao + 10 - bo}；十位借走後要少 1。`;
    return `先算個位 ${ao}−${bo}=${ao - bo}，再算十位。`;
  };
  const moneyHint = (list) => {
    const say = list.map((x) => (x.n === 1 ? `${x.v} 元` : `${x.n} 個 ${x.v} 元`));
    if (say.length === 1) return `數一數：${say[0]}。`;
    return say.map((w, i) => (i === 0 ? `先數 ${w}` : i === say.length - 1 && say.length > 2 ? `最後數 ${w}` : `再數 ${w}`)).join('，') + '。';
  };
  const timeStr = (h, m) => (m === 0 ? `${h}時` : `${h}時${m}分`);
  const choiceOf = (answer, gen) => DK.distractors(answer, gen, 3);
  const names = ['小兔', '小熊', '小貓', '小狗', '小鹿'];
  const twoNames = () => { const a = P(names); let b = P(names); while (b === a) b = P(names); return [a, b]; };
  const next12 = (h) => (h === 12 ? 1 : h + 1);
  const prev12 = (h) => (h === 1 ? 12 : h - 1);
  // 同一級裡每一種題型出現的機會一樣
  const pickType = (list) => P(list)();

  // ---------- 主題 ----------
  const T = {};

  T.num200 = {
    name: '200 以內的數', code: 'N-2-1、R-2-1、N-2-5',
    gen(tier) {
      if (tier === 1) return pickType([
        () => {
          const h = R(0, 1), t = R(h ? 0 : 1, 9), o = R(0, 9), n = h * 100 + t * 10 + o;
          return { skill: 'blocks', prompt: '這些積木合起來是多少？', type: 'num', answer: n, visual: V.blocks(h, t, o), hint: '1 片大方板是 100，1 條是 10，1 顆小方塊是 1。先數百、再數十、最後數一。' };
        },
        () => {
          let a = R(20, 199), b = Math.random() < 0.15 ? a : R(20, 199);
          const ans = a > b ? '>' : a < b ? '<' : '=';
          return { skill: 'compare', prompt: `在□填入 >、< 或 =：　${a} □ ${b}`, speak: `${a} 和 ${b}，哪一個比較大？`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: '位數多的數比較大；位數一樣，從最高位開始比。開口朝向大的數。' };
        },
        () => {
          const n = R(21, 198);
          return { skill: 'between', prompt: `哪一個數在 ${n - 1} 和 ${n + 1} 的中間？`, type: 'num', answer: n, hint: `${n - 1} 的下一個數就是答案，它也比 ${n + 1} 少 1。` };
        },
        () => {
          const h = R(0, 1), t = R(h ? 0 : 1, 9), o = R(0, 9), n = h * 100 + t * 10 + o;
          const parts = [];
          if (h) parts.push(`${h} 個百`);
          parts.push(`${t} 個十`, `${o} 個一`);
          const order = Math.random() < 0.3 ? parts.slice().reverse() : parts;
          const text = order.length === 3 ? `${order[0]}、${order[1]}和${order[2]}` : `${order[0]}和${order[1]}`;
          return { skill: 'compose', prompt: `${text}合起來是多少？`, type: 'num', answer: n, hint: h ? `百位寫 ${h}、十位寫 ${t}、個位寫 ${o}。` : `沒有百，從十位開始寫：十位寫 ${t}、個位寫 ${o}。` };
        },
      ]);
      if (tier === 2) return pickType([
        () => {
          const n = R(100, 199), which = P(['百', '十', '個']);
          const d = which === '百' ? Math.floor(n / 100) : which === '十' ? Math.floor(n / 10) % 10 : n % 10;
          return { skill: 'digit', prompt: `${n} 的${which}位數字是多少？`, type: 'num', answer: d, hint: `把 ${n} 拆開：${Math.floor(n / 100)} 個百、${Math.floor(n / 10) % 10} 個十、${n % 10} 個一。` };
        },
        () => {
          const hund = R(0, 1), ten = R(1, 6), five = R(0, 1), one = R(0, 4);
          const list = [{ v: 100, n: hund }, { v: 10, n: ten }, { v: 5, n: five }, { v: 1, n: one }].filter((x) => x.n);
          const total = hund * 100 + ten * 10 + five * 5 + one;
          return { skill: 'money', prompt: '小兔的錢包裡一共有多少元？', type: 'num', unit: '元', answer: total, visual: V.money(list), hint: moneyHint(list) };
        },
        () => {
          const n = R(100, 199), h = 1, t = Math.floor(n / 10) % 10, o = n % 10, hide = P(['百', '十', '一']);
          const box = (k, v) => (hide === k ? '□' : v);
          return { skill: 'decompose', prompt: `${n} = ${box('百', h)} 個百 + ${box('十', t)} 個十 + ${box('一', o)} 個一，□ 是多少？`, speak: `${n} 等於幾個百、幾個十、幾個一？□ 是多少？`, type: 'num', answer: hide === '百' ? h : hide === '十' ? t : o, hint: `${n} 的百位是 ${h}、十位是 ${t}、個位是 ${o}。` };
        },
        () => {
          const k = R(2, 19);
          if (Math.random() < 0.5) return { skill: 'money10', prompt: `幾個 10 元合起來是 ${k * 10} 元？`, type: 'num', unit: '個', answer: k, hint: `10 個 10 元是 100 元。${k * 10} 有 ${k} 個十。` };
          return { skill: 'money10', prompt: `${k} 個 10 元合起來是多少元？`, type: 'num', unit: '元', answer: k * 10, hint: `${k} 個十就是 ${k * 10}。` };
        },
      ]);
      return pickType([
        () => {
          const step = P([2, 5, 10]), dir = P([1, -1]);
          let s = dir > 0 ? R(20, 199 - step * 4) : R(20 + step * 4, 199);
          const seq = [0, 1, 2, 3].map((i) => s + dir * step * i), ans = s + dir * step * 4;
          return { skill: 'pattern', prompt: `照規律，下一個數是多少？　${seq.join('、')}、□`, speak: `${seq.join('、')}，下一個數是多少？`, type: 'num', answer: ans, hint: `每次${dir > 0 ? '多' : '少'} ${step}。` };
        },
        () => {
          const n = R(30, 185), k = P([1, 10]), more = Math.random() < 0.5;
          return { skill: 'moreLess', prompt: `比 ${n} ${more ? '多' : '少'} ${k} 的數是多少？`, type: 'num', answer: more ? n + k : n - k, hint: k === 10 ? `${more ? '多' : '少'} 10 就是十位${more ? '加' : '減'} 1，個位不變。` : `${more ? '多' : '少'} 1 就是往${more ? '後' : '前'}數一個。` };
        },
        () => {
          // 四個很像的三位數（100～199），比大小
          const big = Math.random() < 0.5, set = new Set();
          let guard = 0;
          const a = R(1, 9), b = R(0, 9);
          while (set.size < 4 && guard++ < 200) {
            const t = P([a, b, R(0, 9)]), o = P([a, b, R(0, 9)]);
            set.add(100 + t * 10 + o);
          }
          const nums = DK.shuffle([...set]);
          const ans = big ? Math.max(...nums) : Math.min(...nums);
          return { skill: 'largest', prompt: `${nums.join('、')}，哪一個${big ? '最大' : '最小'}？`, type: 'choice', answer: ans, options: nums.map(String), hint: '百位都是 1，先比十位；十位一樣，再比個位。' };
        },
        () => {
          // 有 1 的三張數字卡，排出最小的三位數（一定在 100～199）
          const pool = [0, 2, 3, 4, 5, 6, 7, 8, 9], x = P(pool);
          let y = P(pool); while (y === x) y = P(pool);
          const cards = DK.shuffle([1, x, y]);
          const rest = [x, y].sort((p, q) => p - q);
          const ans = 100 + rest[0] * 10 + rest[1];
          return { skill: 'cardsMin', prompt: `用 ${cards.join('、')} 三張數字卡排成三位數，最小是多少？`, type: 'num', answer: ans, hint: cards.includes(0) ? '百位不能是 0，要放 1；剩下的數字小的放十位、大的放個位。' : '百位放最小的數字 1，剩下的數字小的放十位、大的放個位。' };
        },
      ]);
    },
  };

  T.addsub2 = {
    name: '二位數的直式加減', code: 'N-2-2',
    gen(tier) {
      const calc = (add) => {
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
      };
      const plain = [() => calc(true), () => calc(false)];
      if (tier === 1) return pickType([...plain,
        () => {
          const add = Math.random() < 0.5;
          let a, b;
          if (add) { a = R(1, 8) * 10; b = R(1, 9 - a / 10) * 10; } else { a = R(2, 9) * 10; b = R(1, a / 10 - 1) * 10; }
          return { skill: 'tens', prompt: `${a} ${add ? '+' : '−'} ${b} = ？`, speak: `${a} ${add ? '加' : '減'} ${b} 等於多少？`, type: 'num', answer: add ? a + b : a - b, hint: `把整十想成幾個十：${a / 10} 個十 ${add ? '加' : '減'} ${b / 10} 個十。` };
        },
        () => {
          const add = Math.random() < 0.5, who = P(names);
          let a, b;
          if (add) { do { a = R(11, 78); b = R(10, 40); } while ((a % 10) + (b % 10) > 9 || a + b > 99); }
          else { do { a = R(25, 99); b = R(10, a - 5); } while ((a % 10) < (b % 10)); }
          const t = P([['彈珠', '顆'], ['貼紙', '張'], ['餅乾', '片']]);
          const prompt = add ? `${who}有 ${a} ${t[1]}${t[0]}，又拿到 ${b} ${t[1]}，現在有幾${t[1]}？` : `${who}有 ${a} ${t[1]}${t[0]}，用掉 ${b} ${t[1]}，還剩幾${t[1]}？`;
          return { skill: 'word', prompt, type: 'num', unit: t[1], answer: add ? a + b : a - b, hint: add ? `又拿到，合起來用加法：${a}+${b}。` : `用掉，要用減法：${a}−${b}。` };
        },
      ]);
      if (tier === 2) return pickType([...plain,
        () => {
          if (Math.random() < 0.5) {
            let a, b; do { a = R(30, 98); b = R(11, a - 5); } while ((a % 10) >= (b % 10) || a - b === b);
            const d = a - b, ans = `${d} + ${b}`;
            const wrong = [`${a} + ${d}`, `${a} + ${b}`, d > b ? `${d} − ${b}` : `${b} − ${d}`];
            return { skill: 'check', prompt: `${a} − ${b} = ${d}，要用哪一個算式驗算？`, speak: `${a} 減 ${b} 等於 ${d}，要用哪一個算式驗算？`, type: 'choice', answer: ans, options: DK.shuffle([ans, ...wrong]), hint: '減法用加法驗算：答案加上減掉的數，要等於原來的數。' };
          }
          let a, b; do { a = R(12, 79); b = R(12, 79); } while ((a % 10) + (b % 10) < 10 || a + b > 99);
          const s = a + b, ans = `${s} − ${b}`;
          const wrong = [`${s} + ${b}`, `${a} − ${b}`, `${a} + ${s}`];
          return { skill: 'check', prompt: `${a} + ${b} = ${s}，要用哪一個算式驗算？`, speak: `${a} 加 ${b} 等於 ${s}，要用哪一個算式驗算？`, type: 'choice', answer: ans, options: DK.shuffle([ans, ...wrong]), hint: `加法用減法驗算：${s} 減掉其中一個數，要等於另一個數。` };
        },
        () => {
          let a, b; do { a = R(12, 79); b = R(12, 79); } while ((a % 10) + (b % 10) < 10 || a + b > 99);
          const at = Math.floor(a / 10), ao = a % 10;
          return { skill: 'missingDigit', prompt: `${at}□ + ${b} = ${a + b}，□ 是多少？`, speak: `${at}幾 加 ${b} 等於 ${a + b}？□ 是多少？`, type: 'num', answer: ao, hint: `看個位：□ + ${b % 10} 的個位要是 ${(a + b) % 10}，而且要進位。` };
        },
      ]);
      return pickType([...plain,
        () => {
          const who = P(names);
          if (Math.random() < 0.5) {
            let a, b; do { a = R(50, 99); b = R(11, a - 10); } while ((a % 10) >= (b % 10));
            const wrong = (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs((a % 10) - (b % 10));
            return { skill: 'fixErr', prompt: `${who}算 ${a} − ${b} = ${wrong}，算錯了。正確答案是多少？`, speak: `${who}算 ${a} 減 ${b} 等於 ${wrong}，算錯了。正確答案是多少？`, type: 'num', answer: a - b, visual: V.vertical(a, b, '−'), hint: `個位 ${a % 10} 不夠減 ${b % 10}，不能反過來減，要向十位借 1 變 ${a % 10 + 10}，${a % 10 + 10}−${b % 10}=${a % 10 + 10 - (b % 10)}，十位 ${Math.floor(a / 10)} 借走 1 剩 ${Math.floor(a / 10) - 1}，${Math.floor(a / 10) - 1}−${Math.floor(b / 10)}=${Math.floor(a / 10) - 1 - Math.floor(b / 10)}。` };
          }
          let a, b; do { a = R(15, 79); b = R(15, 79); } while ((a % 10) + (b % 10) < 10 || a + b > 99);
          const wrong = (Math.floor(a / 10) + Math.floor(b / 10)) * 10 + ((a % 10) + (b % 10) - 10);
          return { skill: 'fixErr', prompt: `${who}算 ${a} + ${b} = ${wrong}，算錯了。正確答案是多少？`, speak: `${who}算 ${a} 加 ${b} 等於 ${wrong}，算錯了。正確答案是多少？`, type: 'num', answer: a + b, visual: V.vertical(a, b, '+'), hint: `個位 ${a % 10}+${b % 10} 滿十要進位，${who}忘了在十位加 1。` };
        },
        () => {
          const mk = () => { if (Math.random() < 0.6) { const a = R(25, 89), b = R(11, 99 - a + 9); return { t: `${a} + ${b}`, v: a + b }; } const a = R(60, 99), b = R(11, a - 20); return { t: `${a} − ${b}`, v: a - b }; };
          let x = mk(), y = mk(), guard = 0;
          const same = Math.random() < 0.15;
          while (guard++ < 300 && (x.t === y.t || (same ? x.v !== y.v : (x.v === y.v || Math.abs(x.v - y.v) > 20)))) y = mk();
          if (x.t === y.t || (same && x.v !== y.v)) { do { y = mk(); } while (y.t === x.t || y.v === x.v); }
          const ans = x.v > y.v ? x.t : x.v < y.v ? y.t : '一樣大';
          return { skill: 'compareExpr', prompt: `${x.t} 和 ${y.t}，哪一個的答案比較大？`, type: 'choice', answer: ans, options: [x.t, y.t, '一樣大'], hint: `先各自算出來：${x.t} 和 ${y.t}，再比大小。` };
        },
      ]);
    },
  };

  T.length = {
    name: '量長度（公分）', code: 'N-2-11、S-2-3',
    gen(tier) {
      const item = P(['pencil', 'crayon', 'ribbon', 'straw']);
      const itemName = { pencil: '鉛筆', crayon: '蠟筆', ribbon: '緞帶', straw: '吸管' }[item];
      if (tier === 1) return pickType([
        () => {
          const len = R(3, 14);
          return { skill: 'ruler0', prompt: `${itemName}長幾公分？`, type: 'num', unit: '公分', answer: len, visual: V.ruler(0, len, item), hint: '一端對齊 0，另一端對到幾，就是幾公分。' };
        },
        () => {
          const a = R(3, 20); let b = Math.random() < 0.15 ? a : R(3, 20);
          const ans = a > b ? '紅色' : a < b ? '藍色' : '一樣長';
          return { skill: 'compareLen', prompt: `紅色緞帶長 ${a} 公分，藍色緞帶長 ${b} 公分。哪一條比較長？`, type: 'choice', answer: ans, options: ['紅色', '藍色', '一樣長'], hint: a === b ? `兩條都是 ${a} 公分，公分數一樣，所以一樣長。` : '公分數比較大的，就比較長。' };
        },
        () => {
          const n = R(3, 12);
          return { skill: 'cubes', prompt: '每個小方塊長 1 公分。鉛筆長幾公分？', type: 'num', unit: '公分', answer: n, visual: V.cubes(n), hint: '鉛筆和幾個小方塊一樣長，就是幾公分。' };
        },
        () => {
          const lens = DK.shuffle([...Array(20)].map((_, i) => i + 3)).slice(0, 3);
          const cols = ['紅色', '黃色', '綠色'], i = lens.indexOf(Math.min(...lens));
          return { skill: 'shortest', prompt: `紅色吸管長 ${lens[0]} 公分，黃色吸管長 ${lens[1]} 公分，綠色吸管長 ${lens[2]} 公分。哪一枝最短？`, type: 'choice', answer: cols[i], options: cols, hint: '公分數最小的，就是最短的。' };
        },
      ]);
      if (tier === 2) return pickType([
        () => {
          const s = R(1, 5), len = R(3, 10);
          return { skill: 'rulerShift', prompt: `${itemName}沒有對齊 0，它長幾公分？`, type: 'num', unit: '公分', answer: len, visual: V.ruler(s, len, item), hint: `從 ${s} 量到 ${s + len}，中間有 ${s + len}−${s}=${len} 個 1 公分。` };
        },
        () => {
          const s = R(1, 6), len = R(3, 9);
          return { skill: 'drawLine', prompt: `從尺上的 ${s} 開始，畫一條 ${len} 公分的線。線的另一端會在尺上的幾？`, type: 'num', answer: s + len, hint: `從 ${s} 往後數 ${len} 個 1 公分：${s}+${len}。` };
        },
        () => {
          const s = R(1, 5), l1 = R(3, 10); let l2 = Math.random() < 0.15 ? l1 : R(3, 10);
          const ans = l1 > l2 ? '緞帶' : l1 < l2 ? '鉛筆' : '一樣長';
          return { skill: 'shiftCompare', prompt: `用尺量：緞帶從 ${s} 量到 ${s + l1}，鉛筆從 0 量到 ${l2}。哪一個比較長？`, type: 'choice', answer: ans, options: ['緞帶', '鉛筆', '一樣長'], hint: `緞帶長 ${s + l1}−${s}=${l1} 公分，鉛筆長 ${l2} 公分。不能只看量到的數字。` };
        },
        () => {
          const a = R(8, 30), b = R(3, a - 1);
          return { skill: 'diffLen', prompt: `紅色緞帶長 ${a} 公分，藍色緞帶長 ${b} 公分。紅色緞帶比藍色緞帶長幾公分？`, type: 'num', unit: '公分', answer: a - b, hint: `比長多少，用減法：${a}−${b}。` };
        },
      ]);
      return pickType([
        () => {
          const opts = [
            ['一枝鉛筆', '15 公分', ['150 公分', '1 公分', '5 公分']],
            ['一塊橡皮擦', '4 公分', ['40 公分', '400 公分', '1 公分']],
            ['一張課桌的長', '60 公分', ['2 公分', '20 公分', '200 公分']],
            ['一根手指頭的寬', '1 公分', ['20 公分', '10 公分', '100 公分']],
            ['一本故事書的長', '25 公分', ['2 公分', '250 公分', '5 公分']],
            ['一支湯匙', '15 公分', ['1 公分', '150 公分', '60 公分']],
            ['一個鉛筆盒的長', '20 公分', ['2 公分', '200 公分', '5 公分']],
            ['一片樹葉的長', '8 公分', ['80 公分', '800 公分', '1 公分']],
            ['一隻螞蟻的長', '1 公分', ['10 公分', '100 公分', '20 公分']],
          ];
          const [what, ans, wrong] = P(opts);
          return { skill: 'estimate', prompt: `${what}大約是多少？`, type: 'choice', answer: ans, options: DK.shuffle([ans, ...wrong]), hint: `想一想手掌、尺的長度，${what}大約是 ${ans}。` };
        },
        () => { const a = R(8, 40), b = R(3, 15); return { skill: 'longer', prompt: `紅色緞帶長 ${a} 公分，藍色緞帶比紅色長 ${b} 公分。藍色緞帶長幾公分？`, type: 'num', unit: '公分', answer: a + b, hint: `比它長，要用加法：${a}+${b}。` }; },
        () => { const a = R(8, 20), b = R(3, 15); return { skill: 'join', prompt: `把 ${a} 公分和 ${b} 公分的兩條吸管接起來（不重疊），一共長幾公分？`, type: 'num', unit: '公分', answer: a + b, hint: `接起來就是合起來：${a}+${b}。` }; },
        () => { const a = R(8, 40), b = R(3, 15); return { skill: 'cut', prompt: `一條 ${a + b} 公分的緞帶，剪掉 ${b} 公分，還剩幾公分？`, type: 'num', unit: '公分', answer: a, hint: `剪掉要用減法：${a + b}−${b}。` }; },
      ]);
    },
  };

  T.addsubWord = {
    name: '加減關係與應用', code: 'N-2-3、R-2-4、N-2-8、R-2-2',
    gen(tier) {
      if (tier === 1) return pickType([
        () => { const c = R(30, 99), b = R(5, c - 10), a = c - b; return { skill: 'boxFirst', prompt: `□ + ${b} = ${c}，□ 是多少？`, type: 'num', answer: a, hint: `□ = ${c} − ${b}，用減法找出來，再用加法驗算。` }; },
        () => { const c = R(30, 99), b = R(5, c - 10), a = c - b; return { skill: 'boxSecond', prompt: `${a} + □ = ${c}，□ 是多少？`, type: 'num', answer: b, hint: `□ = ${c} − ${a}，用減法找出來。` }; },
        () => { const c = R(30, 99), d = R(5, c - 5); return { skill: 'boxMinus', prompt: `${c} − □ = ${d}，□ 是多少？`, speak: `${c} 減掉多少等於 ${d}？`, type: 'num', answer: c - d, hint: `□ = ${c} − ${d}，原來的減掉剩下的，就是減掉的。` }; },
        () => {
          const c = R(30, 99), b = R(5, c - 10), a = c - b;
          if (Math.random() < 0.5) return { skill: 'family', prompt: `${a} + ${b} = ${c}，那 ${c} − ${b} = ？`, speak: `${a} 加 ${b} 等於 ${c}，那 ${c} 減 ${b} 等於多少？`, type: 'num', answer: a, hint: `加法和減法是一家人：${c} 拿走 ${b}，就剩 ${a}。` };
          return { skill: 'family', prompt: `${a} + ${b} = ${c}，那 ${c} − ${a} = ？`, speak: `${a} 加 ${b} 等於 ${c}，那 ${c} 減 ${a} 等於多少？`, type: 'num', answer: b, hint: `加法和減法是一家人：${c} 拿走 ${a}，就剩 ${b}。` };
        },
      ]);
      if (tier === 2) return pickType([
        () => { const b = R(10, 40), c = R(10, 55); return { skill: 'boxSub', prompt: `□ − ${b} = ${c}，□ 是多少？`, type: 'num', answer: b + c, hint: `□ = ${c} + ${b}，減掉的要加回來。` }; },
        () => { const who = P(names), b = R(8, 35), c = R(10, 50); return { skill: 'original', prompt: `${who}有一些餅乾，吃掉 ${b} 片後還剩 ${c} 片。原來有幾片？`, type: 'num', unit: '片', answer: b + c, hint: `原來的 = 吃掉的 + 剩下的：${b}+${c}。` }; },
        () => { const who = P(names), a = R(40, 95), c = R(10, a - 10); return { skill: 'given', prompt: `${who}有 ${a} 張貼紙，送給朋友一些後還剩 ${c} 張。送出了幾張？`, type: 'num', unit: '張', answer: a - c, hint: `送出的 = 原來的 − 剩下的：${a}−${c}。` }; },
        () => {
          const who = P(names), a = R(10, 60), c = R(a + 8, 99);
          const t = P([['彈珠', '顆', '撿到'], ['貼紙', '張', '收到'], ['郵票', '張', '收到'], ['積木', '個', '買了']]);
          return { skill: 'gotSome', prompt: `${who}有 ${a} ${t[1]}${t[0]}，${t[2]}一些後變成 ${c} ${t[1]}。${t[2]}幾${t[1]}？`, type: 'num', unit: t[1], answer: c - a, hint: `後來的 − 原來的 = 多出來的：${c}−${a}。` };
        },
      ]);
      return pickType([
        () => {
          const a = R(11, 49), x = 10 - (a % 10) + (Math.random() < 0.5 ? 0 : 10), b = R(11, 45);
          return { skill: 'three', prompt: `${a} + ${b} + ${x} = ？`, speak: `${a} 加 ${b} 加 ${x} 等於多少？`, type: 'num', answer: a + b + x, hint: `可以先算 ${a}+${x}=${a + x}（湊成整十比較好算），再加 ${b}。` };
        },
        () => {
          const a = R(30, 80), b = R(5, 25), c = R(5, 30);
          if (Math.random() < 0.5) return { skill: 'twoStep', prompt: `盒子裡有 ${a} 顆草莓，小兔吃掉 ${b} 顆，又放進 ${c} 顆。現在有幾顆？`, type: 'num', unit: '顆', answer: a - b + c, hint: `兩個步驟：先算 ${a}−${b}=${a - b}，再算 ${a - b}+${c}。` };
          return { skill: 'twoStep', prompt: `麵包店早上做了 ${a} 個麵包，中午又做了 ${c} 個，賣掉 ${b} 個。還剩幾個？`, type: 'num', unit: '個', answer: a + c - b, hint: `先算一共做了 ${a}+${c}=${a + c} 個，再減掉賣掉的 ${b} 個。` };
        },
        () => {
          const [p, q] = twoNames(), d = R(5, 25);
          if (Math.random() < 0.5) { const a = R(d + 10, 95); return { skill: 'compareWord', prompt: `${p}有 ${a} 張貼紙，比${q}多 ${d} 張。${q}有幾張？`, type: 'num', unit: '張', answer: a - d, hint: `${p}比較多，${q}比較少：${a}−${d}。` }; }
          const a = R(10, 99 - d); return { skill: 'compareWord', prompt: `${p}有 ${a} 張貼紙，比${q}少 ${d} 張。${q}有幾張？`, type: 'num', unit: '張', answer: a + d, hint: `${p}比較少，${q}比較多：${a}+${d}。` };
        },
        () => {
          let a, x, b, guard = 0;
          do { a = R(11, 49); x = 10 - (a % 10) + 10 * R(0, 2); b = R(11, 45); } while (guard++ < 100 && ((a + b) % 10 === 0 || (b + x) % 10 === 0 || a % 10 === 0 || x === b || a === b || a === x));
          const nums = DK.shuffle([{ v: a, k: 'a' }, { v: b, k: 'b' }, { v: x, k: 'x' }]);
          const pair = nums.filter((n) => n.k !== 'b');
          const ans = `${pair[0].v} + ${pair[1].v}`;
          const others = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => `${nums[i].v} + ${nums[j].v}`);
          return { skill: 'easyPair', prompt: `${nums.map((n) => n.v).join(' + ')}，先算哪兩個數比較好算？`, speak: `${nums.map((n) => n.v).join(' 加 ')}，先算哪兩個數比較好算？`, type: 'choice', answer: ans, options: others, hint: '找加起來剛好是整十的兩個數，個位加起來是 10。' };
        },
      ]);
    },
  };

  T.area = {
    name: '面積、容量與重量的比較', code: 'N-2-12、S-2-5',
    gen(tier) {
      const objs = ['書包', '皮球', '玩偶', '鉛筆盒', '水壺', '故事書', '積木盒', '小鼓'];
      const twoObjs = () => { const a = P(objs); let b = P(objs); while (b === a) b = P(objs); return [a, b]; };
      if (tier === 1) return pickType([
        () => {
          let na = R(4, 9), nb = R(4, 9); if (Math.random() < 0.15) nb = na;
          const A = polyomino(na), B = polyomino(nb);
          const ans = na > nb ? '甲' : na < nb ? '乙' : '一樣大';
          return { skill: 'compareGrid', prompt: '甲、乙哪一個圖形的面積比較大？', type: 'choice', answer: ans, options: ['甲', '乙', '一樣大'], visual: V.grid([{ cells: A, label: '甲', color: '#ffb3c6' }, { cells: B, label: '乙', color: '#a0e7d8' }]), hint: na === nb ? `數一數格子：甲有 ${na} 格，乙有 ${nb} 格，格子一樣多，面積一樣大。` : `數一數格子：甲有 ${na} 格，乙有 ${nb} 格。格子多的面積比較大。` };
        },
        () => {
          const [l, r] = twoObjs(), heavy = P(['L', 'R']);
          return { skill: 'balance', prompt: `看天平，${l}和${r}哪一個比較重？`, type: 'choice', answer: heavy === 'L' ? l : r, options: [l, r], visual: V.balance(l, r, heavy), hint: '天平往下沉的那一邊比較重。' };
        },
        () => {
          const pairs = [['手帕', '桌墊'], ['色紙', '圖畫紙'], ['杯墊', '餐墊'], ['郵票', '明信片'], ['便條紙', '作業本封面'], ['小貼紙', '卡片']];
          const [small, big] = P(pairs), r = Math.random();
          if (r < 0.12) return { skill: 'overlap', prompt: `把${small}疊在${big}上，兩張剛好完全疊在一起，沒有露出來。哪一個的面積比較大？`, type: 'choice', answer: '一樣大', options: [small, big, '一樣大'], hint: '完全疊在一起，沒有多出來，就是一樣大。' };
          if (r < 0.56) return { skill: 'overlap', prompt: `把${small}疊在${big}上，${big}的四邊都露出來。哪一個的面積比較大？`, type: 'choice', answer: big, options: [small, big, '一樣大'], hint: '疊在一起比，露出來、多出來的那一個比較大。' };
          return { skill: 'overlap', prompt: `把${big}蓋在${small}上，${small}完全被蓋住了，${big}還多出一圈。哪一個的面積比較大？`, type: 'choice', answer: big, options: [small, big, '一樣大'], hint: '疊在一起比，多出來的那一個比較大。' };
        },
        () => {
          let a = R(1, 6), b = R(1, 6); if (Math.random() < 0.15) b = a; else if (a === b) b = a === 6 ? 5 : a + 1;
          const ans = a > b ? '水壺' : a < b ? '水瓶' : '一樣多';
          return { skill: 'cupsSmall', prompt: `用同樣的杯子倒水：水壺倒滿 ${a} 杯，水瓶倒滿 ${b} 杯。哪一個裝得比較多？`, type: 'choice', answer: ans, options: ['水壺', '水瓶', '一樣多'], visual: V.cups([{ label: '水壺', n: a }, { label: '水瓶', n: b }]), hint: a === b ? `杯子一樣大，倒的杯數都是 ${a} 杯，所以裝得一樣多。` : '杯子一樣大時，倒的杯數越多，裝得越多。' };
        },
      ]);
      if (tier === 2) return pickType([
        () => { const n = R(5, 12), S = polyomino(n); return { skill: 'countGrid', prompt: '這個圖形的面積是幾格？', type: 'num', unit: '格', answer: n, visual: V.grid([{ cells: S, color: '#ffd166' }]), hint: '一格一格數，數過的可以用手指點一下，才不會重複。' }; },
        () => {
          let a = R(4, 12), b = R(4, 12); if (a === b) b++;
          const ans = a > b ? '水壺' : '水瓶';
          return { skill: 'capacity', prompt: `用同樣的杯子倒水：水壺倒滿了 ${a} 杯，水瓶倒滿了 ${b} 杯。哪一個裝得比較多？`, type: 'choice', answer: ans, options: ['水壺', '水瓶', '一樣多'], hint: '杯子一樣大時，倒的杯數越多，裝得越多。' };
        },
        () => {
          const fruits = ['蘋果', '橘子', '芭樂', '梨子', '香蕉', '柚子'];
          const x = P(fruits); let y = P(fruits); while (y === x) y = P(fruits);
          let a = R(3, 15), b = R(3, 15); if (Math.random() < 0.15) b = a; else if (a === b) b = a + 1;
          const ans = a > b ? x : a < b ? y : '一樣重';
          return { skill: 'weightCompare', prompt: `${x}和 ${a} 個積木一樣重，${y}和 ${b} 個積木一樣重。哪一個比較重？`, type: 'choice', answer: ans, options: [x, y, '一樣重'], hint: '用同樣的積木比，積木越多的越重。' };
        },
        () => {
          const same = R(4, 8); let other = R(4, 9); while (other === same) other = R(4, 9);
          const labels = ['甲', '乙', '丙'], oddIdx = R(0, 2);
          const counts = labels.map((_, i) => (i === oddIdx ? other : same));
          const colors = ['#ffb3c6', '#a0e7d8', '#ffd166'];
          const shapes = counts.map((n, i) => ({ cells: polyomino(n), label: labels[i], color: colors[i] }));
          const pairs = ['甲和乙', '乙和丙', '甲和丙'];
          const ans = pairs[[1, 2, 0][oddIdx]]; // 甲不同→乙和丙；乙不同→甲和丙；丙不同→甲和乙
          return { skill: 'sameArea', sigKey: counts.join(','), prompt: '甲、乙、丙裡，哪兩個圖形的面積一樣大？', type: 'choice', answer: ans, options: pairs, visual: V.grid(shapes), hint: `數一數格子：甲 ${counts[0]} 格、乙 ${counts[1]} 格、丙 ${counts[2]} 格。` };
        },
      ]);
      return pickType([
        () => {
          let na = R(6, 12), nb = R(3, na - 1);
          const A = polyomino(na), B = polyomino(nb);
          return { skill: 'diffGrid', prompt: '甲比乙多幾格？', type: 'num', unit: '格', answer: na - nb, visual: V.grid([{ cells: A, label: '甲', color: '#ffb3c6' }, { cells: B, label: '乙', color: '#a0e7d8' }]), hint: `甲 ${na} 格，乙 ${nb} 格，${na}−${nb}。` };
        },
        () => { const a = R(10, 30), b = R(5, a - 2); return { skill: 'weight', prompt: `西瓜和 ${a} 個積木一樣重，鳳梨和 ${b} 個積木一樣重。西瓜比鳳梨重幾個積木？`, type: 'num', unit: '個', answer: a - b, hint: `用同樣的積木比，${a}−${b}。` }; },
        () => { const a = R(8, 20), b = R(3, a - 2); return { skill: 'capacityDiff', prompt: `用同樣的杯子倒水：水壺倒滿 ${a} 杯，水瓶倒滿 ${b} 杯。水壺比水瓶多裝幾杯？`, type: 'num', unit: '杯', answer: a - b, hint: `杯子一樣大，就比杯數：${a}−${b}。` }; },
        () => {
          const a = R(3, 6), b = R(a + 1, 9);
          return { skill: 'unitTrap', prompt: `水壺用大杯子倒了 ${a} 杯，水瓶用小杯子倒了 ${b} 杯。哪一個裝得比較多？`, type: 'choice', answer: '不一定，杯子不一樣大', options: ['水壺', '水瓶', '不一定，杯子不一樣大'], hint: '杯子大小不一樣，不能只比杯數。要用同樣的杯子才能比。' };
        },
      ]);
    },
  };

  const multTopic = (name, set) => ({
    name, code: 'N-2-6、N-2-7、R-2-3',
    gen(tier) {
      const f = P(set), k = R(tier === 1 ? 2 : 1, 9), p = f * k;
      const skip = [...Array(k)].map((_, i) => f * (i + 1)).join('、');
      // 能比較的乘法算式：乘數 1～9，被乘數用這一課或前面學過的數
      const known = set.includes(3) ? [2, 3, 4, 5, 6, 7, 8, 9] : [2, 4, 5, 8];
      if (tier === 1) return pickType([
        () => {
          const kind = P(['candy', 'berry', 'cookie']), what = { candy: '顆糖', berry: '顆草莓', cookie: '片餅乾' }[kind];
          return { skill: 'groups', prompt: `每盤 ${f} ${what}，${k} 盤一共幾${what.slice(0, 1)}？（${f} × ${k}）`, speak: `每盤 ${f} ${what}，${k} 盤一共有幾${what.slice(0, 1)}？`, type: 'num', unit: what.slice(0, 1), answer: p, visual: V.groups(f, k, kind), hint: `${f} 個 ${f} 個數，數 ${k} 次：${skip}。` };
        },
        () => {
          const n = R(3, 8), seq = [...Array(n)].map((_, i) => f * (i + 1));
          return { skill: 'skip', prompt: `${f} 個 ${f} 個數：${seq.join('、')}、□`, speak: `${f} 個 ${f} 個數，${seq.join('、')}，下一個是多少？`, type: 'num', answer: f * (n + 1), hint: `每次多 ${f}：${seq[n - 1]}+${f}。` };
        },
        () => {
          const n = R(2, 6), ans = `${f} × ${n}`;
          const val = (w) => { const [x, op, y] = w.split(' '); return op === '+' ? +x + +y : x * y; };
          const wrong = DK.shuffle([`${f} + ${n}`, `${f} × ${n + 1}`, `${f} × ${n - 1 || 3}`, `${n} × ${n}`, `${f} × ${f}`, `${f + 1} × ${n}`]).filter((w) => w !== ans && w !== `${n} × ${f}` && val(w) !== f * n);
          const options = DK.shuffle([ans, ...[...new Set(wrong)].slice(0, 3)]);
          return { skill: 'toMult', prompt: `${Array(n).fill(f).join(' + ')}，寫成乘法是哪一個？`, speak: `${n} 個 ${f} 加起來，寫成乘法是哪一個？`, type: 'choice', answer: ans, options, hint: `有 ${n} 個 ${f}，就是 ${f} × ${n}。` };
        },
        () => {
          const n = R(2, 6);
          return { skill: 'repAdd', prompt: `${Array(n).fill(f).join(' + ')} = ？`, speak: `${n} 個 ${f} 加起來是多少？`, type: 'num', answer: f * n, hint: `${n} 個 ${f}，就是 ${f} × ${n}。` };
        },
      ]);
      if (tier === 2) return pickType([
        () => ({ skill: 'fact', prompt: `${f} × ${k} = ？`, speak: `${f} 乘以 ${k} 等於多少？`, type: 'num', answer: p, hint: `${f} 的乘法：${skip}。` }),
        () => {
          const kk = P(known.filter((g) => g !== 1));
          return { skill: 'commute', prompt: `${f} × ${kk} = ${f * kk}，那 ${kk} × ${f} = ？`, speak: `${f} 乘以 ${kk} 等於 ${f * kk}，那 ${kk} 乘以 ${f} 等於多少？`, type: 'num', answer: f * kk, hint: '兩個數交換位置相乘，答案一樣。' };
        },
        () => {
          const kk = R(1, 8);
          return { skill: 'plusOne', prompt: `${f} × ${kk} = ${f * kk}，那 ${f} × ${kk + 1} = ？`, speak: `${f} 乘以 ${kk} 等於 ${f * kk}，那 ${f} 乘以 ${kk + 1} 等於多少？`, type: 'num', answer: f * (kk + 1), hint: `多一個 ${f}：${f * kk}+${f}。` };
        },
        () => {
          const k1 = R(1, 9);
          const pool = [];
          known.forEach((g) => { for (let j = 1; j <= 9; j++) if (!(g === f && j === k1)) pool.push([g, j]); });
          const eq = pool.filter(([g, j]) => g * j === f * k1);
          const near = pool.filter(([g, j]) => g * j !== f * k1 && Math.abs(g * j - f * k1) <= 8);
          const [g, j] = eq.length && Math.random() < 0.3 ? P(eq) : P(near.length ? near : pool);
          const a = f * k1, b = g * j, ans = a > b ? '>' : a < b ? '<' : '=';
          return { skill: 'compareMult', prompt: `在□填入 >、< 或 =：　${f} × ${k1} □ ${g} × ${j}`, speak: `${f} 乘以 ${k1}，和 ${g} 乘以 ${j}，哪一個比較大？`, type: 'choice', answer: ans, options: ['>', '<', '='], hint: `先算出來：${f} × ${k1} 和 ${g} × ${j}，再比大小。` };
        },
      ]);
      return pickType([
        () => ({ skill: 'missing', prompt: `${f} × □ = ${p}，□ 是多少？`, type: 'num', answer: k, hint: `${f} 個一數：${skip}，數到 ${p} 數了幾次？` }),
        () => ({ skill: 'times', prompt: `${f} 的 ${k} 倍是多少？`, type: 'num', answer: p, hint: `${f} 的 ${k} 倍就是 ${f} × ${k}。` }),
        () => { const who = P(names); return { skill: 'word', prompt: `一包馬卡龍有 ${f} 個，${who}買了 ${k} 包，一共有幾個？`, type: 'num', unit: '個', answer: p, hint: `每包 ${f} 個，${k} 包，用乘法 ${f} × ${k}。` }; },
        () => {
          const kk = R(2, 9), target = f * kk, ans = `${f} × ${kk}`;
          const pool = [];
          known.forEach((g) => { for (let j = 2; j <= 9; j++) if (g * j !== target && Math.abs(g * j - target) <= 10) pool.push(`${g} × ${j}`); });
          if (new Set(pool).size < 3) { // 附近的算式不夠三個：從最接近的補，選項一定有四個
            const all = [];
            known.forEach((g) => { for (let j = 2; j <= 9; j++) if (g * j !== target) all.push([Math.abs(g * j - target), `${g} × ${j}`]); });
            all.sort((x, y) => x[0] - y[0]);
            for (const [, t] of all) { if (new Set(pool).size >= 3) break; if (!pool.includes(t)) pool.push(t); }
          }
          const options = choiceOf(ans, () => (pool.length ? P(pool) : undefined));
          return { skill: 'whichFact', prompt: `哪一個算式的答案是 ${target}？`, type: 'choice', answer: ans, options, hint: '把每一個算式算出來，看哪一個等於題目的數。' };
        },
      ]);
    },
  });
  T.mult2548 = multTopic('2、5、4、8 的乘法', [2, 5, 4, 8]);
  T.mult3697 = multTopic('3、6、9、7 的乘法', [3, 6, 9, 7]);

  const readHint3 = (h, m) => {
    const big = Math.floor(m / 5), small = m % 5, num = big || 12;
    const minute = small ? `指在 ${num}（${big * 5} 分）後面 ${small} 小格，是 ${m} 分` : `指著 ${num}，是 ${m} 分`;
    return `短針過了 ${h}、還沒到 ${next12(h)}，是 ${h} 時，分針一大格 5 分鐘、一小格 1 分鐘，${minute}。`;
  };
  T.clock = {
    name: '幾時幾分', code: 'N-2-13',
    gen(tier) {
      const read = () => {
        let h = R(1, 12), m;
        if (tier === 1) m = P([0, 30]); else if (tier === 2) m = R(1, 11) * 5; else m = R(1, 59);
        const ans = timeStr(h, m);
        const options = choiceOf(ans, () => {
          const t = Math.random();
          if (t < 0.3 && m % 5 === 0) return timeStr((m / 5) || 12, (h % 12) * 5); // 長短針看反
          if (t < 0.6) return timeStr(next12(h), m);
          if (tier === 1) return timeStr(t < 0.8 ? h : next12(h), m === 0 ? 30 : 0);
          return timeStr(h, DK.clamp(m + P([-10, -5, 5, 10]), 0, 55));
        });
        return { skill: 'read', prompt: '鐘面上是幾時幾分？', type: 'choice', answer: ans, options, visual: V.clock(h, m), hint: tier === 3 ? readHint3(h, m) : '短的紅色針是時針，指著或剛過幾，就是幾時；長的藍色針是分針，從 12 開始一大格是 5 分鐘。' };
      };
      if (tier === 1) return pickType([read,
        () => { const h = R(1, 12); return { skill: 'readHour', prompt: '鐘面上是幾時整？', type: 'num', unit: '時', answer: h, visual: V.clock(h, 0), hint: '長針指著 12 是整點，短針指著幾，就是幾時。' }; },
        () => {
          const h = R(1, 12), half = Math.random() < 0.5;
          return { skill: 'wholeHalf', sigKey: `${h}`, prompt: '鐘面上是整點，還是半點？', type: 'choice', answer: half ? '半點' : '整點', options: ['整點', '半點'], visual: V.clock(h, half ? 30 : 0), hint: '長針指著 12 是整點，指著 6 是半點（30 分）。' };
        },
        () => {
          const h = R(1, 12), half = Math.random() < 0.6;
          if (half) {
            const ans = `${h} 和 ${next12(h)} 的中間`;
            const options = DK.shuffle([ans, `指著 ${h}`, `指著 ${next12(h)}`, `${prev12(h)} 和 ${h} 的中間`]);
            return { skill: 'handPos', prompt: `${h} 時 30 分，短針在哪裡？`, type: 'choice', answer: ans, options, hint: `半點時，短針走了一半，在 ${h} 和 ${next12(h)} 的中間。` };
          }
          const ans = `指著 ${h}`;
          const options = DK.shuffle([ans, `指著 ${next12(h)}`, `${h} 和 ${next12(h)} 的中間`, h === 12 ? '指著 6' : next12(h) === 12 ? `指著 ${prev12(h)}` : '指著 12']);
          return { skill: 'handPos', prompt: `${h} 時整，短針在哪裡？`, type: 'choice', answer: ans, options, hint: `整點時，短針剛好指著 ${h}，長針指著 12。` };
        },
      ]);
      if (tier === 2) return pickType([read,
        () => { const n = R(1, 11); return { skill: 'minHand', prompt: `長針指著 ${n}，是幾分？`, type: 'num', unit: '分', answer: n * 5, hint: `從 12 開始，一大格是 5 分鐘：5 個 5 個數，數 ${n} 次。` }; },
        () => { const h = R(1, 12), m = R(1, 11) * 5; return { skill: 'readMin', sigKey: `${h}`, prompt: '鐘面上的長針（分針）指的是幾分？', type: 'num', unit: '分', answer: m, visual: V.clock(h, m), hint: '從 12 開始，一大格是 5 分鐘，5 個 5 個數。' }; },
        () => {
          const h = R(1, 12), n = R(1, 11), ans = timeStr(h, n * 5);
          const options = choiceOf(ans, () => P([timeStr(next12(h), n * 5), timeStr(h, n), timeStr(prev12(h), n * 5), timeStr(h, n === 11 ? 50 : (n + 1) * 5)]));
          return { skill: 'describe', prompt: `短針在 ${h} 和 ${next12(h)} 之間，長針指著 ${n}。是幾時幾分？`, type: 'choice', answer: ans, options, hint: `短針過了 ${h}、還沒到 ${next12(h)}，是 ${h} 時，長針指著 ${n}，是 ${n * 5} 分。` };
        },
      ]);
      return pickType([read,
        () => {
          const h = R(1, 12), add = P([10, 15, 20]), m = R(0, 59 - add);
          const ans = timeStr(h, m + add);
          const options = choiceOf(ans, () => timeStr(P([h, next12(h)]), DK.clamp(m + add + P([-10, -5, 5, 10, 0]), 1, 59)));
          return { skill: 'later', code: 'N-2-13、N-3-17', prompt: `鐘面上現在的時刻，再過 ${add} 分鐘是幾時幾分？`, type: 'choice', answer: ans, options, visual: V.clock(h, m), hint: `現在是 ${timeStr(h, m)}，分針再走 ${add} 分鐘。` };
        },
        () => {
          const h = R(1, 12), sub = P([5, 10, 15]), m = R(sub + 1, 59);
          const ans = timeStr(h, m - sub);
          const options = choiceOf(ans, () => P([timeStr(h, Math.min(m + sub, 59)), timeStr(prev12(h), m - sub), timeStr(h, Math.max(m - sub - 5, 1)), timeStr(h, Math.min(m - sub + 5, 59))]));
          return { skill: 'earlier', code: 'N-2-13、N-3-17', prompt: `鐘面上現在的時刻，${sub} 分鐘以前是幾時幾分？`, type: 'choice', answer: ans, options, visual: V.clock(h, m), hint: `現在是 ${timeStr(h, m)}，往回倒 ${sub} 分鐘，分鐘要減 ${sub}。` };
        },
        () => {
          const [p, q] = twoNames(), h = R(1, 10), m1 = R(0, 55), gap = R(5, 40);
          const t2 = h * 60 + m1 + gap, h2 = Math.floor(t2 / 60), m2 = t2 % 60;
          const firstIsP = Math.random() < 0.5;
          const [tp, tq] = firstIsP ? [[h, m1], [h2, m2]] : [[h2, m2], [h, m1]];
          return { skill: 'whoFirst', prompt: `上午，${p} ${timeStr(...tp)}到公園，${q} ${timeStr(...tq)}到公園。誰先到？`, type: 'choice', answer: firstIsP ? p : q, options: [p, q], hint: '先比幾時，時比較小的先到；幾時一樣，再比幾分。' };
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
    q.sig = `${topic}|${q.prompt}|${q.answer}${q.sigKey ? '|' + q.sigKey : ''}`; // sigKey：題目文字一樣、圖不一樣的題型用來分辨（舊題型沒有，存檔裡的舊題號不變）
    q.skill = q.skill || 'main'; // 技能小類：錯題菁英怪換題時，出同一種題型的新題
    return q;
  };
  // 多科目：每科把自己的題庫登記在 DK.QB，js/questions/registry.js 再合成 DK.Q
  DK.QB = DK.QB || {};
  DK.QB.math = { topics: T, make, grade: 2, subject: 'math' };
  DK.Q = DK.QB.math;
})(window.DK);
