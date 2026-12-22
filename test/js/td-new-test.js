// 測試版（2026-12-22）：保衛戰新玩法，從 js/modes/td.js 複製來改，改過的地方標了「新玩法」。
//   1. 10 條路線，每關隨機抽一條（不跟上一關重複），每條路線 5 個空位都通過檢查（離路線 62～90、射程 120 打得到 150 以上的路、空位相距 110 以上）。
//   2. 開場先答題，沒有怪也不計時；答對一題選一張卡放進想放的空位，5 張放好倒數 3 秒才出怪。
//   3. 卡牌自己普通攻擊（現在的 15%），答對後 7 秒放絕招（現在的攻擊和特殊能力）；15 秒沒答對普攻慢慢降到 25%，30 秒後停在 25%。
//   4. 墨水怪數量 ×1.4、血量 ×1.3（三種難度都是）。
// 二下（mbh-v36）：加 4 種新墨水怪（只出現在二下的 4 張地圖）和小斯芬克斯的能力，改過的地方標了「二下」。
// 戰鬥模式一：守塔關（含菁英關）
// 墨水怪沿著地毯走向魔法書（數字之書或文字之書），想偷吃書頁。點幻想生物（或按 1-5）跳出題目，答對才施放魔法，答得快有連擊；
// 答錯不扣血，只是魔法沒放出去並顯示提示，同類題很快再出現。發光的錯題菁英怪要直接點它答題（錯題複習）。
(function (DK) {
  const W = 960, H = 540;
  // 最後一點停在背景圖右下角的魔法書上（3D 背景的書頁中央大約在 (845, 420)）
  // 新玩法：10 條路線和各自的 5 個空位（最後一點都停在背景圖右下角的魔法書上）
  const MAPS = [
    { path: [[-30,140],[220,140],[220,390],[480,390],[480,150],[735,150],[735,410],[850,420]], slots: [[130,240],[352,300],[608,240],[825,300],[350,480]] },
    { path: [[-30,420],[180,420],[180,150],[420,150],[420,420],[640,420],[640,170],[740,170],[740,415],[850,420]], slots: [[100,335],[295,215],[530,335],[575,185],[805,310]] },
    { path: [[-30,130],[640,130],[640,265],[110,265],[110,415],[850,420]], slots: [[220,350],[275,195],[480,355],[530,195],[725,355]] },
    { path: [[-30,300],[150,300],[150,140],[330,140],[330,460],[530,460],[530,140],[720,140],[720,415],[850,420]], slots: [[75,210],[240,245],[430,395],[620,240],[785,320]] },
    { path: [[-30,180],[280,180],[280,330],[560,330],[560,140],[740,140],[740,415],[850,420]], slots: [[125,245],[365,260],[485,255],[650,245],[805,315]] },
    { path: [[-30,470],[260,470],[260,300],[90,300],[90,130],[470,130],[470,300],[700,300],[700,415],[850,420]], slots: [[150,385],[175,215],[385,210],[615,370],[765,335]] },
    { path: [[-30,140],[700,140],[700,260],[380,260],[380,410],[850,420]], slots: [[115,205],[350,205],[495,335],[725,335],[765,175]] },
    { path: [[-30,360],[160,360],[160,190],[360,190],[360,450],[600,450],[600,250],[740,250],[740,415],[850,420]], slots: [[90,270],[260,280],[445,370],[665,360],[805,315]] },
    { path: [[-30,130],[150,130],[150,460],[350,460],[350,220],[560,220],[560,460],[850,420]], slots: [[75,220],[240,250],[245,370],[460,305],[660,380]] },
    { path: [[-30,300],[90,300],[90,130],[720,130],[720,280],[280,280],[280,420],[850,420]], slots: [[155,215],[375,215],[395,345],[610,195],[645,355]] },
  ];
  let PATH = MAPS[0].path;
  const NEW = { count: 1.4, hp: 1.3, normal: 0.15, restFrom: 15, restTo: 30, restFloor: 0.25 };
  // 地毯畫到書的左邊緣就收尾，最後一小段怪物直接走上書頁
  const CARPET_END = 775;
  let SLOTS = MAPS[0].slots;
  const MON = {
    bug: { hp: 10, speed: 50, size: 46, steal: 1 },
    fast: { hp: 7, speed: 84, size: 42, steal: 1 },
    fat: { hp: 28, speed: 34, size: 58, steal: 1 },
    elite: { hp: 55, speed: 26, size: 66, steal: 2 },
    // 第二階段新墨水怪（第 3 關以後才出現）
    plane: { hp: 6, speed: 92, size: 46, steal: 1, fly: true }, // 紙飛機怪：不走地毯，直線飛向數字之書
    cover: { hp: 14, speed: 40, size: 54, steal: 1, guard: 4 }, // 書皮盾牌怪：前面的書皮盾要先打掉 4 下
    bubble: { hp: 12, speed: 44, size: 52, steal: 1, split: 2 }, // 墨水泡泡怪：打破會分成 2 個小泡泡
    bubblet: { hp: 3, speed: 60, size: 30, steal: 1 }, // 小泡泡
    ghost: { hp: 10, speed: 46, size: 48, steal: 1, hidden: true }, // 隱形墨怪：看不見、打不到，答對一題才現形
    abacus: { hp: 16, speed: 62, size: 52, steal: 1, stopGo: true }, // 算盤蟲：走走停停，停下來縮成一團時比較耐打
    glutton: { hp: 110, speed: 19, size: 96, steal: 0, boss: true }, // 第 4 關小頭目大胃書蟲：吃到路上的書頁會變快，要打倒才過關
    // 二下：4 種新墨水怪，只出現在二下的 4 張地圖
    eraser: { hp: 14, speed: 48, size: 52, steal: 1, erase: 90 }, // 橡皮擦怪：走到塔旁邊 90 以內，每 1.5 秒擦掉那座塔 1 秒充能
    glue: { hp: 12, speed: 44, size: 52, steal: 1, sticky: true }, // 黏黏膠水怪：第一發打到它會被黏住，沒有傷害
    shaving: { hp: 3, speed: 70, size: 30, steal: 1 }, // 鉛筆屑小隊：小小的、血很少，一次來一群
    whiteout: { hp: 12, speed: 42, size: 52, steal: 1, cloak: 110 }, // 修正液幽靈：旁邊 110 以內的墨水怪一起變隱形，答對一題現形
  };
  // 紙飛機怪的直線航道（從左上飛向數字之書）
  const FLY = { x1: -30, y1: 118, x2: 900, y2: 380 }; FLY.len = Math.hypot(FLY.x2 - FLY.x1, FLY.y2 - FLY.y1);
  // 大胃書蟲會吃的書頁，放在地毯上這些位置（佔全程的比例）
  const FOOD_AT = [0.3, 0.55, 0.8];
  // 新墨水怪的名字和介紹（關卡準備畫面用）
  DK.MONSTER_INFO = {
    bug: { name: '墨水滴', desc: '最常見的墨水怪。' },
    fast: { name: '書蟲', desc: '跑得快，但血很少。' },
    fat: { name: '胖墨水團', desc: '走得慢，血很多。' },
    elite: { name: '菁英怪', desc: '有護盾，點它答題才打得破。' },
    plane: { name: '紙飛機怪', desc: '不走地毯，直線飛過來！望遠貓頭鷹和會飛的生物打它特別痛。', isNew: true },
    cover: { name: '書皮盾牌怪', desc: '前面有書皮盾，要多打幾下才打得破。書殼烏龜破盾最快。', isNew: true },
    bubble: { name: '墨水泡泡怪', desc: '打破會分成兩個小泡泡。泡泡水母一次炸掉一群。', isNew: true },
    ghost: { name: '隱形墨怪', desc: '一開始看不見也打不到，答對一題它就會現形！望遠貓頭鷹看得見它。', isNew: true },
    abacus: { name: '算盤蟲', desc: '走走停停，停下來縮成一團時比較難打，趁它走路時打！', isNew: true },
    glutton: { name: '大胃書蟲', desc: '小頭目！會吃掉地毯上的書頁變快，一定要打倒它才過關。', isNew: true, boss: true },
    // 二下
    eraser: { name: '橡皮擦怪', desc: '走過生物旁邊，會擦掉牠一點充能。射得遠的生物先在遠處打倒它！', isNew: true },
    glue: { name: '黏黏膠水怪', desc: '第一下打到它會被黏住，沒有傷害。連打的生物最剋它。', isNew: true },
    shaving: { name: '鉛筆屑小隊', desc: '一次來一大群小小的，血很少。爆炸、旋風、閃電一次打好多隻。', isNew: true },
    whiteout: { name: '修正液幽靈', desc: '讓旁邊的墨水怪一起變隱形！答對一題就現形，看得見隱形墨怪的生物也打得到。', isNew: true },
  };
  const MAX_CAKES = 10;
  const seg = []; let totalLen = 0;
  const buildSeg = () => {
    seg.length = 0; totalLen = 0;
    for (let i = 0; i < PATH.length - 1; i++) {
      const [x1, y1] = PATH[i], [x2, y2] = PATH[i + 1], len = Math.hypot(x2 - x1, y2 - y1);
      seg.push({ x1, y1, x2, y2, len, start: totalLen }); totalLen += len;
    }
  };
  buildSeg();
  const posAt = (d) => {
    for (const s of seg) if (d <= s.start + s.len) { const t = (d - s.start) / s.len; return { x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t, dx: s.x2 - s.x1 }; }
    const s = seg[seg.length - 1]; return { x: s.x2, y: s.y2, dx: 1 };
  };

  // ---------- 背景：魔法書屋的書架房間 ----------
  const deco = [];
  for (let i = 0; i < 26; i++) deco.push({ x: Math.random() * W, y: 50 + Math.random() * (H - 60), k: Math.floor(Math.random() * 4), s: 0.7 + Math.random() * 0.6, c: Math.floor(Math.random() * 5) });
  const nearPath = (x, y, r) => seg.some((s) => {
    const t = DK.clamp(((x - s.x1) * (s.x2 - s.x1) + (y - s.y1) * (s.y2 - s.y1)) / (s.len * s.len), 0, 1);
    return Math.hypot(x - (s.x1 + (s.x2 - s.x1) * t), y - (s.y1 + (s.y2 - s.y1) * t)) < r;
  }) || SLOTS.some(([sx, sy]) => Math.hypot(x - sx, y - sy) < r + 10) || (x > 850 && y > 320);
  let decoOk = deco.filter((d) => !nearPath(d.x, d.y, 50));
  // 新玩法：換一條路線（地毯圖、裝飾跟著重算）
  let lastMap = -1;
  function useMap(i) {
    PATH = MAPS[i].path; SLOTS = MAPS[i].slots; buildSeg();
    decoOk = deco.filter((d) => !nearPath(d.x, d.y, 50)); carpetCache = null;
  }
  const BOOK = ['#ef476f', '#7b5cff', '#4fc7a2', '#ffb000', '#5b7cff'];
  // 魔法地毯（怪物走的路）：沒有地毯圖時畫平面的紫色地毯
  function drawCarpetFlat(ctx) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const pts = DK.Art.custom.field_bg ? carpetPts() : PATH; // 有 3D 背景時不蓋住圖上的書
    const stroke = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
    stroke(66, '#3d2c5e'); stroke(60, '#ffd166'); stroke(50, '#8a5fd6');
    ctx.setLineDash([3, 20]); stroke(6, '#ffe27a'); ctx.setLineDash([]);
    ctx.restore();
  }
  // 有 art/carpet.jpg：把長條地毯圖沿著每一段路鋪上去，轉角用斜角接起來再修成圓角，加上厚度和陰影。
  // 只在第一次畫的時候做一張整個戰場大小的地毯圖存起來，之後每格直接貼上。
  const CW = 64, HW = CW / 2; // 地毯寬度
  let carpetCache = null;
  // 地毯走的點：前面和怪物路線一樣，最後一段停在書的左邊緣
  const carpetPts = () => {
    const pts = PATH.slice(0, -1).map((p) => p.slice()), [ax, ay] = PATH[PATH.length - 2], [bx, by] = PATH[PATH.length - 1];
    const t = (CARPET_END - ax) / (bx - ax); pts.push([CARPET_END, ay + (by - ay) * t]); return pts;
  };
  function buildCarpet(tex) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); if (!c) return null;
    const pts = carpetPts(), n = pts.length;
    const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    // 一層：只有地毯圖案（每段用斜接的四邊形裁切，圖案順著路走）
    const tile = (tex.naturalWidth || tex.width) * CW / (tex.naturalHeight || tex.height);
    const layer = document.createElement('canvas'); layer.width = W; layer.height = H;
    const g = layer.getContext('2d');
    let along = 0;
    for (let i = 0; i < n - 1; i++) {
      const a = pts[i], b = pts[i + 1], d = unit(a, b), nr = [-d[1], d[0]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const R = HW + 2;
      // 起點、終點的斜接線（和前後段法線的平均方向）；路的兩頭往外多延伸一點
      const miter = (p, other, isStart) => {
        if (!other) { const e = isStart ? -R : R; return [[p[0] + nr[0] * R + d[0] * e, p[1] + nr[1] * R + d[1] * e], [p[0] - nr[0] * R + d[0] * e, p[1] - nr[1] * R + d[1] * e]]; }
        const od = isStart ? unit(other, p) : unit(p, other), on = [-od[1], od[0]];
        const k = 1 + nr[0] * on[0] + nr[1] * on[1], mx = (nr[0] + on[0]) / k, my = (nr[1] + on[1]) / k;
        return [[p[0] + mx * R, p[1] + my * R], [p[0] - mx * R, p[1] - my * R]];
      };
      const [s1, s2] = miter(a, pts[i - 1], true), [e1, e2] = miter(b, pts[i + 2], false);
      g.save(); g.beginPath(); g.moveTo(s1[0], s1[1]); g.lineTo(e1[0], e1[1]); g.lineTo(e2[0], e2[1]); g.lineTo(s2[0], s2[1]); g.closePath(); g.clip();
      g.translate(a[0], a[1]); g.rotate(Math.atan2(d[1], d[0]));
      for (let x = -((along % tile) + tile); x < len + R + tile; x += tile) g.drawImage(tex, x, -HW, tile + 0.5, CW);
      g.restore(); along += len;
    }
    // 修成圓角：只留下圓角粗線範圍內的圖案
    const line = (ctx, w, color) => { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = w; ctx.strokeStyle = color; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
    g.globalCompositeOperation = 'destination-in'; line(g, CW, '#000'); g.globalCompositeOperation = 'source-over';
    // 陰影和厚度：先畫一條往下偏的深紫色邊（地毯的厚度，帶柔和陰影），再貼上圖案
    c.save(); c.shadowColor = 'rgba(40, 20, 70, .38)'; c.shadowBlur = 12; c.shadowOffsetY = 7;
    c.translate(0, 5); line(c, CW, '#5b3f8c'); c.restore();
    c.drawImage(layer, 0, 0);
    return cv;
  }
  function drawCarpet(ctx) {
    const tex = DK.Art.custom.carpet && DK.Art.img('carpet');
    if (!tex) return drawCarpetFlat(ctx);
    if (!carpetCache || carpetCache.tex !== tex) { const cv = buildCarpet(tex); carpetCache = cv ? { tex, cv } : null; }
    if (carpetCache) ctx.drawImage(carpetCache.cv, 0, 0); else drawCarpetFlat(ctx);
  }
  function drawBackground(ctx) {
    const bg = DK.Art.custom.field_bg && DK.Art.img('field_bg');
    // 有 3D 背景圖：只在圖上照原路線畫魔法地毯（背景圖本身已經有書架和右下角的魔法書，不再畫程式的小裝飾和書）
    if (bg) { ctx.drawImage(bg, 0, 0, W, H); drawCarpet(ctx); return; }
    // 木頭地板
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#ecdff9'); g.addColorStop(1, '#dccbf2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(122,92,180,.12)'; ctx.lineWidth = 2;
    for (let y = 70; y < H; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let r = 0, y = 70; y < H; y += 46, r++) for (let x = (r % 2) * 90; x < W; x += 180) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 46); ctx.stroke(); }
    // 上方一排書架
    ctx.fillStyle = '#9c6b3f'; ctx.fillRect(0, 0, W, 58); ctx.fillStyle = '#7d5230'; ctx.fillRect(0, 52, W, 8);
    for (let x = 6, i = 0; x < W - 10; i++) { const w = 12 + ((i * 7) % 9), h = 34 + ((i * 13) % 14); ctx.fillStyle = BOOK[i % 5]; ctx.fillRect(x, 52 - h, w, h); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 2, 52 - h + 6, w - 4, 3); x += w + 2 + (i % 6 === 5 ? 18 : 0); }
    // 飄浮的小星星
    ctx.fillStyle = 'rgba(255,214,102,.55)';
    for (let i = 0; i < 40; i++) { const x = (i * 137) % W, y = 70 + ((i * 89) % (H - 80)); ctx.beginPath(); ctx.arc(x, y, 1.8 + (i % 3), 0, 7); ctx.fill(); }
    drawCarpet(ctx);
    // 裝飾：一疊書、蠟燭、藥水瓶、星星
    decoOk.forEach((d) => {
      ctx.save(); ctx.translate(d.x, d.y); ctx.scale(d.s, d.s);
      if (d.k === 0) { for (let j = 0; j < 3; j++) { ctx.fillStyle = BOOK[(d.c + j) % 5]; ctx.fillRect(-14 + j * 2, 6 - j * 8, 26 - j * 3, 7); } }
      else if (d.k === 1) { ctx.fillStyle = '#fff6dd'; ctx.fillRect(-4, -10, 8, 20); ctx.fillStyle = '#ffb000'; ctx.beginPath(); ctx.ellipse(0, -15, 3.5, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,214,102,.25)'; ctx.beginPath(); ctx.arc(0, -14, 12, 0, 7); ctx.fill(); }
      else if (d.k === 2) { ctx.fillStyle = ['#7ee0a8', '#ff8fc1', '#7cc6ff'][d.c % 3]; ctx.beginPath(); ctx.arc(0, 2, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-3, -12, 6, 8); ctx.fillStyle = '#a8743d'; ctx.fillRect(-4, -15, 8, 4); }
      else { ctx.fillStyle = '#ffd166'; ctx.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + (j * Math.PI) / 5, r = j % 2 ? 4 : 9; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); }
      ctx.restore();
    });
    // 數字之書（要守住的魔法書）
    ctx.save(); ctx.translate(905, 400);
    ctx.fillStyle = 'rgba(255,214,102,.25)'; ctx.beginPath(); ctx.arc(0, -20, 66, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3d2c5e'; ctx.lineWidth = 3;
    ctx.fillStyle = '#c98a4b'; ctx.beginPath(); ctx.rect(-22, 4, 44, 30); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7b5cff'; ctx.beginPath(); ctx.moveTo(-56, -6); ctx.lineTo(0, 4); ctx.lineTo(56, -6); ctx.lineTo(52, -50); ctx.lineTo(0, -40); ctx.lineTo(-52, -50); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.moveTo(-48, -12); ctx.lineTo(-2, -4); ctx.lineTo(-2, -42); ctx.lineTo(-46, -50); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(48, -12); ctx.lineTo(2, -4); ctx.lineTo(2, -42); ctx.lineTo(46, -50); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7b5cff'; ctx.font = '700 15px Huninn, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const bk = DK.curMap || { book: '數字之書', glyphs: ['1 2 3', '+ − ×'] }; // 數字之書或文字之書
    ctx.fillText(bk.glyphs[0], -24, -26); ctx.fillText(bk.glyphs[1], 24, -26);
    ctx.fillStyle = '#3d2c5e'; ctx.font = '700 13px Huninn, sans-serif'; ctx.fillText(bk.book, 0, 52);
    ctx.restore();
  }

  // ---------- 角色動作（只改「畫出來的樣子」，不改位置、血量、速度） ----------
  // 每種墨水怪有自己的走法：dy 上下、sx/sy 壓扁拉長、rot 搖擺。calm = 系統設定「減少動態效果」時，全部不動。
  function monPose(m, calm) {
    const w = m.wob, p = { dy: 0, sx: 1, sy: 1, rot: 0 };
    if (calm) { if (m.stopped) { p.sx = 1.06; p.sy = 0.84; } return p; } // 算盤蟲停下縮成一團是遊戲訊息，照樣顯示
    switch (m.type) {
      case 'bug': { const h = Math.abs(Math.sin(w)), l = (1 - h) * (1 - h); p.dy = -h * 5; p.sx = 1 + 0.08 * l; p.sy = 1 - 0.08 * l; break; } // 跳跳走，落地壓扁
      case 'fast': p.dy = -Math.abs(Math.sin(w * 1.3)) * 3; p.rot = Math.sin(w * 1.3) * 0.13; break; // 扭來扭去快跑
      case 'fat': { const q = Math.sin(w * 0.5); p.sx = 1 + 0.06 * q; p.sy = 1 - 0.06 * q; p.dy = -Math.abs(Math.sin(w * 0.5)) * 2; break; } // 慢慢一擠一擠
      case 'plane': p.dy = Math.sin(w * 0.6) * 6; p.rot = Math.sin(w * 0.6 + 1) * 0.12; break; // 飄著飛、機身傾斜
      case 'bubble': case 'bubblet': { const q = Math.sin(w * 0.7); p.dy = Math.sin(w * 0.5) * 4; p.sx = 1 + 0.05 * q; p.sy = 1 - 0.05 * q; break; } // 飄浮、像呼吸
      case 'ghost': p.dy = Math.sin(w * 0.45) * 6; p.rot = Math.sin(w * 0.3) * 0.06; break; // 幽幽飄動
      case 'abacus': if (m.stopped) { p.sx = 1.06; p.sy = 0.84; } else { p.dy = -Math.abs(Math.sin(w)) * 3; p.rot = Math.sin(w) * 0.1; } break; // 走路左右搖、停下縮成一團
      case 'cover': p.dy = -Math.abs(Math.sin(w * 0.9)) * 3; p.rot = Math.sin(w * 0.9) * 0.05; break; // 一步一步踏步
      case 'elite': { const q = Math.sin(w * 0.4); p.sx = p.sy = 1 + 0.04 * q; p.dy = -Math.abs(Math.sin(w * 0.5)) * 3; break; } // 大大地呼吸
      case 'glutton': { const q = Math.sin(w * 0.35); p.sx = 1 + 0.04 * q; p.sy = 1 - 0.04 * q;
        if (m.chomp > 0) { const c = Math.abs(Math.sin((0.6 - m.chomp) / 0.6 * Math.PI * 3)); p.sx += 0.09 * c; p.sy -= 0.09 * c; } break; } // 呼吸，吃到書頁時嚼三下
      default: p.dy = -Math.abs(Math.sin(w)) * 4;
    }
    return p;
  }
  // 布偶立體：子彈是預先畫好的發光小球（每種顏色畫一次就重複用），血條、泡泡、標籤加亮面和不模糊的影子
  const shotSprites = {};
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  function shotSprite(c, r) {
    const key = c + r;
    if (shotSprites[key] !== undefined) return shotSprites[key];
    let cv = null;
    try {
      const S = 4, R = r + 5; // 4 倍解析度，放大也清楚
      cv = document.createElement('canvas'); cv.width = cv.height = R * 2 * S;
      const g = cv.getContext('2d'); g.scale(S, S); g.translate(R, R);
      const glow = g.createRadialGradient(0, 0, r * 0.6, 0, 0, R); glow.addColorStop(0, c); glow.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalAlpha = 0.45; g.fillStyle = glow; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.globalAlpha = 1;
      const ball = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); ball.addColorStop(0, '#ffffff'); ball.addColorStop(0.35, c); ball.addColorStop(1, shade(c, 0.72));
      g.fillStyle = ball; g.strokeStyle = '#3d2c5e'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
      cv.R = R;
    } catch (e) { cv = null; }
    return (shotSprites[key] = cv);
  }
  // 圓角長條血條：底槽、顏色、上緣亮線（位置和長度跟原本一樣）
  function hpBar(ctx, x, y, w, h, ratio, col, track) {
    const r = h / 2, fw = w * Math.max(0, Math.min(1, ratio));
    ctx.fillStyle = track; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
    if (fw > 0) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, fw, h, Math.min(r, fw / 2)); ctx.fill();
      if (fw > 4) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x + 2, y + 1, fw - 4, Math.max(1, h * 0.28)); }
    }
  }
  const HERO_AT = { x: 712, y: 514, size: 78 }; // 主角站在右下角魔法書旁邊（只是陪著，不能點）

  // ---------- 遊戲本體 ----------
  class Game {
    constructor(opts) {
      this.o = opts; this.child = opts.child; this.stage = opts.stage; this.mode = DK.MODES[opts.mode];
      this.idx = opts.stageIndex;
      this.quiz = new DK.Quiz(this.child, this.stage.topics);
      this.cakes = MAX_CAKES; this.t = 0; this.scale = 1; this.paused = false; this.over = false;
      this.mons = []; this.shots = []; this.fx = []; this.combo = 0; this.bestCombo = 0;
      this.res = { correct: 0, wrong: 0, reviewed: 0, killed: 0 };
      this.calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      this.hero = { art: DK.Art.hero(this.child), t: 0, act: '', actT: 0 };
      // 新玩法：每關隨機一條路線（測試可用 opts.mapIndex 或 DK.TD.forceMap 指定）
      let mi = Number.isInteger(opts.mapIndex) ? opts.mapIndex : Number.isInteger(DK.TD.forceMap) ? DK.TD.forceMap : -1;
      if (!(mi >= 0 && mi < MAPS.length)) { do mi = Math.floor(Math.random() * MAPS.length); while (MAPS.length > 1 && mi === lastMap); }
      lastMap = mi; this.mapNo = mi; useMap(mi);
      // 新玩法：卡牌先拿在手上，開場答對一題放一張
      this.towers = []; this.hand = opts.deck.slice(0, SLOTS.length).filter((id) => DK.CARDS[id]);
      this.slotTaken = SLOTS.map(() => false);
      this.phase = this.hand.length ? 'place' : 'fight'; this.picking = false; this.sel = null; this.placeWait = 0.4;
      this.lastGood = 0; this.tiredMsg = false;
      if (this.phase === 'fight') this.t = 4;
      this.buildSchedule();
    }
    buildSchedule() {
      const m = this.mode, list = []; let t = 7;
      const hpScale = (1 + this.idx * 0.12) * m.hp * NEW.hp; // 新玩法：血量 ×1.3
      const cnt = m.count * NEW.count; // 新玩法：數量 ×1.4
      this.stage.waves.forEach((w) => {
        if (w.wait) { t += w.wait; return; }
        const n = w.type === 'elite' || w.type === 'glutton' ? w.n : Math.max(1, Math.round(w.n * cnt * 1.35));
        for (let i = 0; i < n; i++) { list.push({ t, type: w.type }); t += (w.gap || 3) / Math.sqrt(cnt); }
      });
      // 錯題複習怪：到期的錯題，最多 3 隻
      const due = DK.Review.due(this.child, 3);
      const eliteSlots = list.filter((s) => s.type === 'elite');
      due.forEach((r, i) => {
        if (eliteSlots[i]) eliteSlots[i].review = r;
        else { const at = list[Math.min(list.length - 1, Math.floor(list.length * (0.35 + i * 0.25)))].t + 1.2; list.push({ t: at, type: 'elite', review: r }); }
      });
      list.sort((a, b) => a.t - b.t);
      this.schedule = list; this.total = list.length; this.spawned = 0; this.hpScale = hpScale;
      this.food = list.some((s) => s.type === 'glutton') ? FOOD_AT.map((f) => ({ d: f * totalLen, eaten: false, ...posAt(f * totalLen) })) : [];
    }
    spawn(s) {
      const b = MON[s.type];
      const hp = Math.round(b.hp * this.hpScale);
      const mon = { id: DK.uid(), type: s.type, hp, maxHp: hp, speed: b.speed * this.mode.speed, size: b.size, steal: b.steal, d: 0, x: -30, y: 140, slowT: 0, slowF: 1, wob: Math.random() * 6, hit: 0 };
      if (s.type === 'elite') { mon.shield = true; mon.review = s.review || null; }
      if (b.fly) { mon.fly = true; mon.fd = 0; mon.x = FLY.x1; mon.y = FLY.y1; }
      if (b.guard) mon.guard = b.guard;
      if (b.hidden) mon.hidden = true;
      if (b.stopGo) { mon.stopGo = true; mon.sgT = 0; mon.stopped = false; }
      if (b.sticky) mon.sticky = true; // 二下
      if (b.erase) { mon.erase = b.erase; mon.eraseCd = 0; }
      if (b.cloak) mon.cloak = b.cloak;
      if (b.boss) { mon.boss = true; this.toast('小頭目大胃書蟲來了！'); }
      if (s.d) { mon.d = s.d; const p = posAt(s.d); mon.x = p.x; mon.y = p.y; }
      this.mons.push(mon);
      return mon;
    }
    // ---------- 新玩法：開場放卡 ----------
    mkTower(cardId, slot) {
      const card = DK.CARDS[cardId], pw = DK.cardPower(this.child, cardId), td = card.td;
      return { i: slot, cardId, card, name: DK.cardName(this.child, cardId), art: DK.cardArt(this.child, cardId), mult: pw.mult, x: SLOTS[slot][0], y: SLOTS[slot][1], charge: 0, chargeMax: 1, cd: 0, bob: Math.random() * 6, flash: 0, kick: 0, hop: 0,
        ntd: { range: td.range, rate: td.rate, dmg: td.dmg, seeGhost: td.seeGhost, normal: true } }; // 普通攻擊：同樣射程和速度，沒有特殊能力
    }
    askPlace() {
      if (this.over || DK.Ask.isOpen() || this.paused) return;
      const q = this.quiz.next();
      DK.Ask.open(q, { title: `答對就能拉一張卡牌上場（還有 ${this.hand.length} 張）`, autoSpeak: false, onDone: (ok, ms) => this.answered(q, ok, ms, (good) => {
        this.placeWait = 0.6;
        if (!good || this.over) return;
        this.picking = true; this.sel = this.hand.length === 1 ? 0 : null;
        DK.Sound.tap();
      }) });
    }
    placeAt(slot) {
      const cardId = this.hand[this.sel];
      const tw = this.mkTower(cardId, slot);
      this.towers.push(tw); this.slotTaken[slot] = true; this.hand.splice(this.sel, 1);
      this.picking = false; this.sel = null; this.placeWait = 0.6; tw.flash = 0.6; tw.hop = 0.3;
      this.fx.push({ kind: 'ring', x: tw.x, y: tw.y - 6, r: 70, t: 0.45, c: '#ffd166' }); DK.Sound.tap();
      if (!this.hand.length) { this.phase = 'fight'; this.t = 4; this.lastGood = this.t; this.toast('卡牌都上場了！'); } // 倒數 3 秒出怪
      this.updateHud();
    }
    trayAt(k) { const n = this.hand.length; return { x: 480 + (k - (n - 1) / 2) * 104, y: 272 }; }
    // ---------- 答題 ----------
    askTower(tw) {
      if (this.over || DK.Ask.isOpen() || this.paused) return;
      const q = this.quiz.next();
      this.asking = true; DK.Sound.tap(); tw.hop = 0.3;
      DK.Ask.open(q, { title: `${tw.name}　答對就放絕招！`, autoSpeak: false, onDone: (ok, ms) => this.answered(q, ok, ms, (good) => {
        if (!good) return;
        const comboMult = 1 + 0.15 * Math.min(this.combo, 4);
        tw.chargeMax = tw.charge = tw.card.td.charge * comboMult; tw.flash = 0.6;
        this.fx.push({ kind: 'ring', x: tw.x, y: tw.y - 6, r: 70, t: 0.45, c: '#ffd166' });
        if (tw.card.td.heal) { const before = this.cakes; this.cakes = Math.min(MAX_CAKES, this.cakes + tw.card.td.heal); if (this.cakes > before) this.float(tw.x, tw.y - 50, `+${this.cakes - before} 書頁`, '#ef476f'); }
      }) });
    }
    askElite(mon) {
      if (this.over || DK.Ask.isOpen() || this.paused) return;
      let q;
      if (mon.review) {
        // 第一次出原本答錯的題目；答錯後再點，每次換一題同題型、同難度的新題
        const src = mon.reviewMiss ? DK.Review.fresh(mon.review.q, mon.reviewSeen) : mon.review.q;
        q = Object.assign({}, src, { id: DK.uid(), isReview: true });
      } else q = this.quiz.next();
      mon.asking = true; DK.Sound.tap();
      DK.Ask.open(q, { title: mon.review ? (mon.reviewMiss ? '錯題菁英怪：同一種題目，換一題試試' : '錯題菁英怪：上次答錯的題目') : '菁英怪：答對打破護盾', onDone: (ok, ms) => this.answered(q, ok, ms, (good) => {
        mon.asking = false;
        if (!good && mon.review) { mon.reviewMiss = (mon.reviewMiss || 0) + 1; (mon.reviewSeen = mon.reviewSeen || []).push(q.sig); }
        if (!good || mon.dead) return;
        if (mon.review) { DK.Review.done(this.child, mon.review.q.sig); this.res.reviewed++; this.float(mon.x, mon.y - 50, '複習完成！', '#e09b00'); this.kill(mon); }
        else { mon.shield = false; this.damage(mon, mon.maxHp * 0.5, true); this.float(mon.x, mon.y - 50, '護盾破了！', '#e09b00'); }
      }) });
    }
    answered(q, ok, ms, then) {
      this.asking = false;
      this.quiz.report(q, ok, ms);
      if (ok) {
        this.res.correct++;
        this.lastGood = this.t; this.tiredMsg = false; // 新玩法：答對就恢復普攻力氣
        this.combo = ms < 9000 ? this.combo + 1 : 1;
        this.bestCombo = Math.max(this.bestCombo, this.combo);
        this.heroAct('cast', 0.6);
        if (this.combo >= 2) { DK.Sound.combo(this.combo); this.toast(`連擊 ×${this.combo}`); }
        // 答對一題：場上的隱形墨怪全部現形
        this.mons.filter((m) => !m.dead && m.hidden).forEach((m) => { m.hidden = false; this.float(m.x, m.y - 40, '現形了！', '#5a3ec8'); });
        this.cloakOff = 4; // 二下：答對後 4 秒內修正液幽靈不會再把別的墨水怪變隱形
        // 二下：小斯芬克斯在場上時，答對一題全場墨水怪都被打一下
        this.towers.filter((t) => t.card.td.correctAll).forEach((t) => {
          const hit = t.card.td.correctAll * t.mult;
          this.mons.filter((m) => !m.dead && !m.hidden).forEach((m) => this.damage(m, hit, false, t.card.td));
          this.fx.push({ kind: 'ring', x: t.x, y: t.y, r: 220, t: 0.45, c: '#e9c46a' }); this.float(t.x, t.y - 56, '謎題光波！', '#c98a00');
        });
      } else { this.res.wrong++; this.combo = 0; }
      then(ok);
      DK.Store.touch(this.child);
      this.updateHud();
    }
    // ---------- 戰鬥 ----------
    damage(mon, dmg, ignoreShield, td) {
      if (mon.dead) return;
      if (mon.sticky) { mon.sticky = false; mon.hit = 0.12; this.float(mon.x, mon.y - 44, '黏住了！', '#3a86c8'); return; } // 二下：黏黏膠水怪第一下沒有傷害
      let d = mon.shield && !ignoreShield ? dmg * 0.2 : dmg;
      if (td && td.vs && td.vs[mon.type]) d *= td.vs[mon.type]; // 卡牌對某種墨水怪特別有效
      if (mon.guard > 0) { // 書皮盾：每下只打進 35%，盾牌少 1 格（書殼烏龜一次 2 格）
        d *= 0.35; mon.guard -= (td && td.guardBreak) || 1;
        if (mon.guard <= 0) { mon.guard = 0; this.float(mon.x, mon.y - 44, '盾牌破了！', '#3a86c8'); }
      }
      if (mon.stopped) d *= 0.4; // 算盤蟲縮成一團
      mon.hp -= d; mon.hit = 0.12;
      if (mon.hp <= 0) this.kill(mon);
    }
    // 新能力（mbh-v30）：定身、擊退、閃電。打中之後才發動
    hitExtra(m, td, dmg) {
      if (!td) return;
      const big = m.type === 'elite' || m.boss;
      if (td.stun && !m.dead && !(m.stunCd > 0)) { // 定住：同一隻 3 秒內不會再被定住
        m.stunT = td.stun; m.stunCd = 3; this.float(m.x, m.y - 46, '定住了！', '#c98a00');
      }
      if (td.knock && !m.dead) { // 擊退：往回推一小段，不會推出起點；精英怪和小頭目只推一半
        const k = td.knock * (big ? 0.5 : 1);
        if (m.fly) m.fd = Math.max(0, m.fd - k); else m.d = Math.max(0, m.d - k);
        this.fx.push({ kind: 'ring', x: m.x, y: m.y, r: 30, t: 0.25, c: '#ffb703' });
      }
      if (td.chain) { // 閃電：從被打中的那隻跳到旁邊最近的墨水怪，傷害 6 成
        const near = this.mons.filter((o) => o !== m && !o.dead && (!o.hidden || td.seeGhost) && Math.hypot(o.x - m.x, o.y - m.y) <= 120)
          .sort((p, q) => Math.hypot(p.x - m.x, p.y - m.y) - Math.hypot(q.x - m.x, q.y - m.y)).slice(0, td.chain);
        near.forEach((o) => { this.fx.push({ kind: 'bolt', x: m.x, y: m.y - 10, x2: o.x, y2: o.y - 10, t: 0.25 }); this.damage(o, dmg * 0.6, false, Object.assign({}, td, { chain: 0 })); });
      }
    }
    kill(mon) {
      if (mon.dead) return;
      mon.dead = true; this.res.killed++; DK.Sound.pop();
      const sp = MON[mon.type] && MON[mon.type].split;
      if (sp) { for (let i = 0; i < sp; i++) this.spawn({ type: 'bubblet', d: Math.max(0, mon.d - 10 - i * 22) }); this.float(mon.x, mon.y - 40, '分裂了！', '#5a3ec8'); }
      if (mon.boss) { this.float(mon.x, mon.y - 60, '打倒大胃書蟲了！', '#e09b00'); this.toast('打倒小頭目！'); }
      if (!this.calm) this.fx.push({ kind: 'poof', k: DK.Art.monster[mon.type] || mon.type, x: mon.x, y: mon.y, size: mon.size, dir: mon.dir || 1, t: 0.4, t0: 0.4 }); // 只是消失的樣子，怪物已經算打倒了
      for (let i = 0; i < 8; i++) this.fx.push({ kind: 'spark', x: mon.x, y: mon.y, vx: (Math.random() - 0.5) * 220, vy: (Math.random() - 0.8) * 200, t: 0.6, c: DK.pick(['#8b6cff', '#ffd166', '#7ed6c1', '#c9b6ff']) });
    }
    heroAct(act, t) { if (!this.calm) { this.hero.act = act; this.hero.actT = t; } }
    float(x, y, text, color) { this.fx.push({ kind: 'text', x, y, text, color, t: 1.2 }); }
    toast(text) { const el = DK.$('#tdToast'); if (!el) return; el.textContent = text; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
    update(dt) {
      this.tickHero(dt);
      if (this.over) { this.tickFx(dt); return; }
      if (this.phase === 'place') { // 新玩法：放卡階段沒有怪也不計時
        if (!this.picking && !this.paused && !DK.Ask.isOpen()) { this.placeWait -= dt; if (this.placeWait <= 0) this.askPlace(); }
        for (const tw of this.towers) { tw.bob += dt * 3; if (tw.flash > 0) tw.flash -= dt; }
        this.tickFx(dt); return;
      }
      const scale = DK.Ask.isOpen() ? this.mode.pauseWhileAnswer : 1;
      if (this.paused || scale === 0) { this.tickFx(dt); return; }
      dt *= scale; this.t += dt;
      while (this.spawned < this.schedule.length && this.schedule[this.spawned].t <= this.t) this.spawn(this.schedule[this.spawned++]);
      for (const m of this.mons) {
        if (m.dead) continue;
        if (m.slowT > 0) m.slowT -= dt; else m.slowF = 1;
        if (m.stunT > 0) m.stunT -= dt; if (m.stunCd > 0) m.stunCd -= dt; // 定身（mbh-v30）
        m.wob += dt * 8; if (m.hit > 0) m.hit -= dt; if (m.chomp > 0) m.chomp -= dt;
        if (m.stopGo) { m.sgT += dt; const cyc = m.sgT % 3.6; m.stopped = cyc > 2.2; } // 走 2.2 秒、停 1.4 秒
        const v = m.stopped || m.stunT > 0 ? 0 : m.speed * m.slowF * dt;
        if (m.fly) { // 紙飛機：直線飛，進度換算成地毯上的距離（給塔判斷誰跑最前面）
          m.fd += v; const f = Math.min(1, m.fd / FLY.len);
          m.x = FLY.x1 + (FLY.x2 - FLY.x1) * f; m.y = FLY.y1 + (FLY.y2 - FLY.y1) * f; m.dir = 1; m.d = f * totalLen;
        } else {
          m.d += v;
          const p = posAt(m.d); m.x = p.x; m.y = p.y; m.dir = p.dx >= 0 ? 1 : -1; if (p.dx === 0) m.dir = m.dir || 1;
        }
        if (m.boss) this.food.forEach((f) => { if (!f.eaten && m.d >= f.d) { f.eaten = true; m.speed *= 1.3; m.chomp = 0.6; this.float(m.x, m.y - 70, '吃掉書頁，變快了！', '#ef476f'); DK.Sound.steal(); } });
        if (m.boss && m.d >= totalLen) { m.dead = true; m.escaped = true; this.res.why = 'glutton'; this.cakes = 0; DK.Sound.steal(); this.updateHud(); this.end(false); continue; }
        if (m.d >= totalLen) {
          m.dead = true; m.escaped = true; this.cakes -= m.steal; DK.Sound.steal();
          this.float(900, 330, `被偷走 ${m.steal} 張書頁`, '#5a3ec8'); this.heroAct('flinch', 0.5);
          if (this.cakes <= 0) { this.cakes = 0; this.end(false); }
          this.updateHud();
        }
      }
      // 二下：橡皮擦怪擦掉旁邊生物的充能；修正液幽靈讓旁邊的墨水怪變隱形
      if (this.cloakOff > 0) this.cloakOff -= dt;
      for (const m of this.mons) {
        if (m.dead) continue;
        if (m.erase) {
          m.eraseCd -= dt;
          const tw = m.eraseCd <= 0 && this.towers.find((t) => t.charge > 0 && Math.hypot(t.x - m.x, t.y - m.y) <= m.erase);
          if (tw) { tw.charge = Math.max(0, tw.charge - 1); m.eraseCd = 1.5; this.float(tw.x, tw.y - 50, '充能被擦掉了！', '#e07a9a'); }
        }
        if (m.cloak && !(this.cloakOff > 0)) {
          this.mons.forEach((o) => {
            if (o === m || o.dead || o.hidden || o.cloak || o.shield || o.boss) return;
            if (Math.hypot(o.x - m.x, o.y - m.y) <= m.cloak) { o.hidden = true; this.float(o.x, o.y - 40, '變隱形了！', '#7a7a9a'); }
          });
        }
      }
      // 光環（mbh-v30）：有光環的生物充能時，旁邊的塔打得比較快
      const auras = this.towers.filter((a) => a.card.td.aura && a.charge > 0);
      // 新玩法：普通攻擊的力氣（15 秒沒答對開始慢慢降，30 秒後停在 25%）
      const since = this.t - this.lastGood;
      const rest = since <= NEW.restFrom ? 1 : since >= NEW.restTo ? NEW.restFloor : 1 - (1 - NEW.restFloor) * (since - NEW.restFrom) / (NEW.restTo - NEW.restFrom);
      if (rest < 1 && !this.tiredMsg && this.towers.length) { this.tiredMsg = true; this.toast('卡牌累了！答對一題就恢復力氣'); }
      this.rest = rest;
      for (const tw of this.towers) {
        tw.bob += dt * 3; if (tw.flash > 0) tw.flash -= dt; if (tw.kick > 0) tw.kick -= dt;
        const sp = tw.charge > 0; // 絕招中
        if (sp) tw.charge -= dt;
        tw.cd -= dt;
        if (tw.cd > 0) continue;
        const td = sp ? tw.card.td : tw.ntd, inRange = this.mons.filter((m) => !m.dead && (!m.hidden || td.seeGhost) && Math.hypot(m.x - tw.x, m.y - tw.y) <= td.range);
        if (!inRange.length) continue;
        const aura = auras.reduce((best, a) => (a !== tw && Math.hypot(a.x - tw.x, a.y - tw.y) <= (a.card.td.auraR || 0) ? Math.max(best, a.card.td.aura) : best), 1);
        tw.cd = td.rate / aura; tw.kick = 0.25;
        const dmg = sp ? td.dmg * tw.mult * (1 + 0.1 * Math.min(this.combo, 5)) : td.dmg * tw.mult * NEW.normal * rest;
        if (sp && td.all) {
          inRange.forEach((m) => { this.damage(m, dmg, false, td); if (td.slow) { m.slowF = td.slow; m.slowT = 1.5; } this.hitExtra(m, td, dmg); });
          this.fx.push({ kind: 'ring', x: tw.x, y: tw.y, r: td.range, t: 0.4 });
        } else {
          const target = inRange.sort((a, b) => b.d - a.d)[0];
          this.shots.push({ x: tw.x, y: tw.y - 20, target, dmg, splash: td.splash || 0, slow: td.slow || 0, card: tw.cardId, td, normal: !sp });
        }
        DK.Sound.shoot();
      }
      for (const s of this.shots) {
        if (s.done) continue;
        const tx = s.target.x, ty = s.target.y, dx = tx - s.x, dy = ty - s.y, dist = Math.hypot(dx, dy), step = 520 * dt;
        if (dist <= step + 6 || s.target.dead) {
          s.done = true;
          if (s.target.dead && !s.splash) continue;
          if (s.splash) { this.mons.forEach((m) => { if (!m.dead && (!m.hidden || s.td.seeGhost) && Math.hypot(m.x - tx, m.y - ty) <= s.splash) this.damage(m, s.dmg, false, s.td); }); this.fx.push({ kind: 'ring', x: tx, y: ty, r: s.splash, t: 0.3 }); }
          else this.damage(s.target, s.dmg, false, s.td);
          if (s.slow && !s.target.dead) { s.target.slowF = s.slow; s.target.slowT = 2; }
          this.hitExtra(s.target, s.td, s.dmg);
        } else { s.x += (dx / dist) * step; s.y += (dy / dist) * step; }
      }
      this.shots = this.shots.filter((s) => !s.done);
      this.mons = this.mons.filter((m) => !m.dead || (m.fade = (m.fade || 0) + dt) < 0.01);
      this.tickFx(dt);
      if (this.spawned >= this.schedule.length && !this.mons.some((m) => !m.dead) && this.t > 3) this.end(true);
      this.hudTimer = (this.hudTimer || 0) + dt; if (this.hudTimer > 0.25) { this.hudTimer = 0; this.updateHud(); }
    }
    tickHero(dt) { // 主角和「點一下跳一下」在答題暫停時也繼續動
      for (const tw of this.towers) if (tw.hop > 0) tw.hop -= dt;
      const h = this.hero; h.t += dt; if (h.actT > 0 && h.act !== 'win' && h.act !== 'lose') { h.actT -= dt; if (h.actT <= 0) h.act = ''; } }
    tickFx(dt) {
      for (const f of this.fx) { f.t -= dt; if (f.kind === 'spark') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 400 * dt; } if (f.kind === 'text') f.y -= 30 * dt; }
      this.fx = this.fx.filter((f) => f.t > 0);
    }
    end(win) {
      if (this.over) return;
      this.over = true; DK.Ask.close(); this.heroAct(win ? 'win' : 'lose', 1);
      const lost = MAX_CAKES - this.cakes;
      const stars = win ? (lost <= 1 ? 3 : lost <= 4 ? 2 : 1) : 0;
      win ? DK.Sound.win() : DK.Sound.lose();
      setTimeout(() => this.o.onEnd({ win, stars, cakes: this.cakes, ...this.res, bestCombo: this.bestCombo }), 900);
    }
    // ---------- 畫面 ----------
    draw(ctx) {
      drawBackground(ctx);
      const A = DK.Art, calm = this.calm;
      const cs = Math.min(3, (DK.View && DK.View.canvasScale) || 1);
      const spr = (k, sz) => (A.sprite && A.sprite(k, sz * cs)) || A.img(k); // 先縮好的小圖，手機比較順
      // 塔
      for (const tw of this.towers) {
        const s = 74, by = calm ? 0 : Math.sin(tw.bob) * (tw.charge > 0 ? 1.5 : 0);
        ctx.save();
        if (tw.charge > 0) { ctx.fillStyle = 'rgba(255,209,102,.18)'; ctx.beginPath(); ctx.arc(tw.x, tw.y, tw.card.td.range, 0, 7); ctx.fill(); }
        ctx.fillStyle = 'rgba(61,44,94,.14)'; ctx.beginPath(); ctx.ellipse(tw.x, tw.y + 30, 40, 12, 0, 0, 7); ctx.fill();
        if (tw.flash > 0) { ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 30; }
        // 平常慢慢呼吸；被點到跳一下；施放魔法時「砰」一下變大、往前傾
        let sx = 1, sy = 1, dy = by, rot = 0;
        if (!calm) {
          const br = Math.sin(tw.bob * 0.8); sx = 1 - 0.015 * br; sy = 1 + 0.025 * br;
          if (tw.hop > 0) dy -= Math.sin((1 - tw.hop / 0.3) * Math.PI) * 12;
          if (tw.kick > 0) { const k = tw.kick / 0.25; sx += 0.12 * k; sy += 0.12 * k; rot = -0.12 * k; }
        }
        ctx.translate(tw.x, tw.y + 31 + dy); ctx.rotate(rot); ctx.scale(sx, sy); // 從腳底縮放，看起來站在地上
        ctx.drawImage(spr(tw.art, s), -s / 2, -s - 6 + 6, s, s);
        ctx.restore();
        // 充能環
        if (tw.charge > 0) {
          ctx.strokeStyle = '#ffb000'; ctx.lineWidth = 5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(tw.x, tw.y + 34, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (tw.charge / tw.chargeMax)); ctx.stroke();
        } else if (this.phase !== 'place') {
          const bob = Math.sin(this.t * 4 + tw.i) * 3 + Math.sin(performance.now() / 260 + tw.i) * 2;
          const bx = tw.x + 30, by = tw.y - 40 + bob;
          ctx.fillStyle = 'rgba(61,44,94,.22)'; ctx.beginPath(); ctx.arc(bx, by + 4, 15, 0, 7); ctx.fill(); // 影子
          const bg = ctx.createRadialGradient(bx - 5, by - 6, 2, bx, by, 15); bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.6, '#ffffff'); bg.addColorStop(1, '#e4daf8');
          ctx.fillStyle = bg; ctx.strokeStyle = '#3d2c5e'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(bx, by, 15, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#5a3ec8'; ctx.font = '700 20px Huninn, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('?', tw.x + 30, tw.y - 39 + bob);
        }
        // 編號（電腦可按數字鍵）
        ctx.fillStyle = 'rgba(30,20,50,.3)'; ctx.beginPath(); ctx.arc(tw.x - 32, tw.y + 28.5, 11, 0, 7); ctx.fill(); // 影子
        const nb = ctx.createRadialGradient(tw.x - 35, tw.y + 22, 1, tw.x - 32, tw.y + 26, 11); nb.addColorStop(0, '#7a64a8'); nb.addColorStop(1, '#3d2c5e');
        ctx.fillStyle = nb; ctx.beginPath(); ctx.arc(tw.x - 32, tw.y + 26, 11, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '700 14px Huninn, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(tw.i + 1), tw.x - 32, tw.y + 27);
      }
      // 新玩法：空位（放卡階段畫出來，選好卡時發亮）
      if (this.phase === 'place') {
        const glow = this.picking && this.sel !== null;
        SLOTS.forEach(([x, y], k) => {
          if (this.slotTaken[k]) return;
          ctx.save(); ctx.globalAlpha = glow ? 0.75 + 0.25 * Math.sin(performance.now() / 180) : 0.6;
          ctx.fillStyle = glow ? 'rgba(255,214,102,.45)' : 'rgba(255,255,255,.35)'; ctx.strokeStyle = glow ? '#ffb000' : '#3d2c5e'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
          ctx.beginPath(); ctx.ellipse(x, y + 10, 38, 30, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = '#3d2c5e'; ctx.font = '700 20px Huninn, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(k + 1), x, y + 10);
          ctx.restore();
        });
      }
      // 地毯上給大胃書蟲吃的書頁
      for (const f of this.food) if (!f.eaten) ctx.drawImage(A.img('page'), f.x - 15, f.y - 18, 30, 30);
      // 紙飛機怪的航道（有紙飛機時畫虛線）
      if (this.mons.some((m) => !m.dead && m.fly)) { ctx.save(); ctx.strokeStyle = 'rgba(90,62,200,.35)'; ctx.lineWidth = 3; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.moveTo(FLY.x1, FLY.y1); ctx.lineTo(FLY.x2, FLY.y2); ctx.stroke(); ctx.restore(); }
      // 主角：站在魔法書旁邊陪著。答對施法、書頁被偷嚇一跳、過關跳起來、輸了垂頭
      {
        const h = this.hero, z = HERO_AT.size; let dy = 0, sx = 1, sy = 1, rot = 0, dx = 0;
        if (!calm) {
          const br = Math.sin(h.t * 2.2); sx = 1 - 0.015 * br; sy = 1 + 0.03 * br;
          const k = Math.max(0, h.actT);
          if (h.act === 'cast') { const q = Math.sin((1 - k / 0.6) * Math.PI); sx += 0.12 * q; sy += 0.12 * q; rot = -0.15 * q; dy = -8 * q; }
          else if (h.act === 'flinch') { dx = Math.sin(h.t * 60) * 4 * (k / 0.5); sx = 1.06; sy = 0.9; }
          else if (h.act === 'win') { dy = -Math.abs(Math.sin(h.t * 7)) * 16; }
          else if (h.act === 'lose') { sy = 0.86; sx = 1.04; rot = 0.16; }
        }
        ctx.save();
        ctx.fillStyle = 'rgba(61,44,94,.16)'; ctx.beginPath(); ctx.ellipse(HERO_AT.x, HERO_AT.y - 4, 28, 8, 0, 0, 7); ctx.fill();
        if (h.act === 'lose') ctx.globalAlpha = 0.85;
        ctx.translate(HERO_AT.x + dx, HERO_AT.y + dy); ctx.rotate(rot); ctx.scale(sx, sy);
        if (h.act === 'cast') { ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 24; }
        ctx.drawImage(spr(h.art, z), -z / 2, -z, z, z);
        ctx.restore();
      }
      // 怪物
      const mons = this.mons.filter((m) => !m.dead).sort((a, b) => a.y - b.y);
      for (const m of mons) {
        const s = m.size, pose = monPose(m, calm), hop = -pose.dy, k = DK.Art.monster[m.type] || m.type;
        const hitK = m.hit > 0 ? Math.min(1, m.hit / 0.12) : 0;
        ctx.save(); ctx.translate(m.x - (calm ? 0 : hitK * 4 * (m.dir || 1)), m.y - hop); // 被打到往後退一點
        if (m.type === 'elite') {
          const g = ctx.createRadialGradient(0, 0, 10, 0, 0, s * 0.9);
          g.addColorStop(0, 'rgba(255,230,120,.75)'); g.addColorStop(1, 'rgba(255,230,120,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * 0.9, 0, 7); ctx.fill();
        }
        if (m.dir < 0) ctx.scale(-1, 1);
        if (m.hidden) ctx.globalAlpha = 0.14 + 0.06 * Math.sin(m.wob); // 隱形中：只看得到淡淡的影子
        if (m.slowF < 1) { ctx.fillStyle = 'rgba(160,231,216,.55)'; ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.55, s * 0.18, 0, 0, 7); ctx.fill(); }
        if (m.stunT > 0) { ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#3d2c5e'; ctx.lineWidth = 1.5; for (let j = 0; j < 3; j++) { const ang = m.wob * 0.6 + j * 2.09; ctx.beginPath(); ctx.arc(Math.cos(ang) * s * 0.35, -s * 0.55 + Math.sin(ang) * 5, 4.5, 0, 7); ctx.fill(); ctx.stroke(); } } // 定身：頭上轉圈圈的小星星
        // 腳底當支點做壓扁、搖擺（算盤蟲縮成一團也在這裡）；被打到時再多壓一下
        let sx = pose.sx, sy = pose.sy; if (hitK && !calm) { sx *= 1 + 0.1 * hitK; sy *= 1 - 0.1 * hitK; }
        ctx.translate(0, s / 2 - 8); ctx.rotate(pose.rot); ctx.scale(sx, sy); ctx.translate(0, -(s / 2 - 8));
        ctx.drawImage(spr(k, s), -s / 2, -s / 2 - 8, s, s);
        if (hitK) { const wh = A.white && A.white(k, s * cs); if (wh) { ctx.globalAlpha *= 0.75 * hitK; ctx.drawImage(wh, -s / 2, -s / 2 - 8, s, s); } } // 被打到閃一下白光
        ctx.restore();
        if (m.type === 'elite' && !calm && !m.hidden) { // 菁英怪身邊轉圈的小星光
          ctx.fillStyle = '#ffe27a';
          for (let j = 0; j < 3; j++) { const a = m.wob * 0.5 + j * 2.094, r = s * 0.62; ctx.beginPath(); ctx.arc(m.x + Math.cos(a) * r, m.y - 8 - hop + Math.sin(a) * r * 0.45, 3.2, 0, 7); ctx.fill(); }
        }
        if (m.shield) {
          ctx.strokeStyle = 'rgba(120,200,255,.9)'; ctx.fillStyle = 'rgba(180,230,255,.22)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(m.x, m.y - 8 - hop, s * 0.6, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = m.review ? '#e09b00' : '#3a86c8'; ctx.font = '700 13px Huninn, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          const label = m.review ? '點我複習' : '點我破盾';
          const w = ctx.measureText(label).width + 14;
          ctx.fillStyle = 'rgba(61,44,94,.2)'; ctx.beginPath(); ctx.roundRect(m.x - w / 2, m.y - s * 0.6 - 31 - hop, w, 22, 11); ctx.fill(); // 影子
          ctx.fillStyle = '#fff'; ctx.strokeStyle = m.review ? '#e09b00' : '#3a86c8'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(m.x - w / 2, m.y - s * 0.6 - 34 - hop, w, 22, 11); ctx.fill(); ctx.stroke();
          ctx.fillStyle = m.review ? 'rgba(224,155,0,.12)' : 'rgba(58,134,200,.12)'; ctx.fillRect(m.x - w / 2 + 6, m.y - s * 0.6 - 21 - hop, w - 12, 6); // 下半淡淡加深
          ctx.fillStyle = m.review ? '#b07800' : '#1d4f7a'; ctx.fillText(label, m.x, m.y - s * 0.6 - 23 - hop);
        }
        if (m.guard > 0) { // 書皮盾剩幾格
          for (let k = 0; k < m.guard; k++) { ctx.fillStyle = '#3a86c8'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(m.x - m.guard * 6 + k * 12, m.y - s * 0.6 - 18 - hop, 10, 10, 3); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(m.x - m.guard * 6 + k * 12 + 2, m.y - s * 0.6 - 17 - hop, 6, 2); }
        }
        if (m.hidden) { ctx.fillStyle = '#5a3ec8'; ctx.font = '700 13px Huninn, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = 0.7; ctx.fillText('答對就現形', m.x, m.y - s * 0.6 - 10 - hop); ctx.globalAlpha = 1; }
        if (m.boss) continue; // 小頭目的血條畫在上面
        if (m.hp < m.maxHp) {
          const w = s * 0.8;
          hpBar(ctx, m.x - w / 2, m.y + s * 0.36, w, 6, m.hp / m.maxHp, m.type === 'elite' ? '#ffb000' : '#ef476f', 'rgba(61,44,94,.35)');
        }
      }
      // 小頭目大血條
      const boss = this.mons.find((m) => !m.dead && m.boss);
      if (boss) {
        ctx.fillStyle = 'rgba(61,44,94,.25)'; ctx.beginPath(); ctx.roundRect(300, 69, 360, 38, 14); ctx.fill(); // 影子
        ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.strokeStyle = '#3d2c5e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(300, 64, 360, 38, 14); ctx.fill(); ctx.stroke();
        hpBar(ctx, 400, 76, 248, 14, boss.hp / boss.maxHp, '#ef476f', 'rgba(61,44,94,.25)');
        ctx.fillStyle = '#3d2c5e'; ctx.font = '700 15px Huninn, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('大胃書蟲', 312, 84);
      }
      // 子彈
      for (const s of this.shots) {
        ctx.save(); ctx.translate(s.x, s.y);
        const c = { strawberry: '#5fd3b0', macaron: '#ff8fc1', pudding: '#9fdcff', donut: '#c9a6ff', honey: '#7ee0a8', lollipop: '#ffd166', icecream: '#e3f4ff', whipcream: '#5b7cff', choco: '#ffb000' }[s.card] || '#c9a6ff';
        const sp = shotSprite(c, s.normal ? 4 : s.splash ? 8 : 6); // 新玩法：普通攻擊的子彈小一點
        if (sp) ctx.drawImage(sp, -sp.R, -sp.R, sp.R * 2, sp.R * 2);
        else { ctx.fillStyle = c; ctx.strokeStyle = '#3d2c5e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, s.splash ? 8 : 6, 0, 7); ctx.fill(); ctx.stroke(); }
        ctx.restore();
      }
      // 特效
      for (const f of this.fx) {
        ctx.globalAlpha = Math.min(1, f.t * 2);
        if (f.kind === 'spark') { ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, 4, 0, 7); ctx.fill(); }
        if (f.kind === 'poof') { // 被打倒：縮小、轉一圈、淡掉，冒出一小團墨水煙
          const q = 1 - f.t / f.t0, z = f.size * (1 - 0.75 * q);
          ctx.save(); ctx.globalAlpha = 1 - q; ctx.translate(f.x, f.y - 8 - q * 10); ctx.rotate(q * 2.4 * f.dir); if (f.dir < 0) ctx.scale(-1, 1);
          ctx.drawImage(spr(f.k, f.size), -z / 2, -z / 2, z, z); ctx.restore();
          ctx.save(); ctx.globalAlpha = 0.5 * (1 - q); ctx.fillStyle = '#6a4fb0';
          for (let j = 0; j < 5; j++) { const a = j * 1.257 + 0.4, r = f.size * (0.2 + 0.45 * q); ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * r, f.y - 8 + Math.sin(a) * r * 0.7, f.size * 0.13 * (1 - 0.5 * q), 0, 7); ctx.fill(); }
          ctx.restore(); ctx.globalAlpha = 1; continue;
        }
        if (f.kind === 'bolt') { // 閃電：折線
          ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(f.x, f.y);
          for (let j = 1; j < 4; j++) { const q = j / 4; ctx.lineTo(f.x + (f.x2 - f.x) * q + (j % 2 ? 8 : -8), f.y + (f.y2 - f.y) * q + (j % 2 ? -8 : 8)); }
          ctx.lineTo(f.x2, f.y2); ctx.stroke();
        }
        if (f.kind === 'ring') { ctx.strokeStyle = f.c || '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1.1 - f.t), 0, 7); ctx.stroke(); }
        if (f.kind === 'text') { ctx.font = '700 18px Huninn, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); }
        ctx.globalAlpha = 1;
      }
      // 新玩法：選卡牌、選空位的提示
      if (this.phase === 'place' && this.picking && !this.over) {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (this.sel === null) {
          const n = this.hand.length, w = Math.max(360, n * 104 + 40);
          ctx.fillStyle = 'rgba(61,44,94,.22)'; ctx.beginPath(); ctx.roundRect(480 - w / 2, 196, w, 150, 20); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.strokeStyle = '#3d2c5e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(480 - w / 2, 190, w, 150, 20); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#3d2c5e'; ctx.font = '700 20px Huninn, sans-serif'; ctx.fillText('答對了！選一張卡牌上場', 480, 214);
          this.hand.forEach((id, k) => { const p = this.trayAt(k); ctx.drawImage(spr(DK.cardArt(this.child, id), 76), p.x - 38, p.y - 34, 76, 76);
            ctx.font = '400 13px Huninn, sans-serif'; ctx.fillText(DK.cardName(this.child, id).slice(0, 6), p.x, p.y + 52); });
        } else {
          const name = DK.cardName(this.child, this.hand[this.sel]);
          ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.strokeStyle = '#3d2c5e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(300, 62, 360, 40, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#3d2c5e'; ctx.font = '700 17px Huninn, sans-serif'; ctx.fillText(`點一個發亮的空位，放「${name}」`, 480, 82);
        }
      }
      // 開場提示
      if (this.phase === 'fight' && this.t < 6.5 && !this.over) {
        ctx.fillStyle = 'rgba(61,44,94,.22)'; ctx.beginPath(); ctx.roundRect(250, 216, 460, 84, 20); ctx.fill(); // 影子
        ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.strokeStyle = '#3d2c5e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(250, 210, 460, 84, 20); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(266, 214, 428, 3); // 上緣亮線
        ctx.fillStyle = '#3d2c5e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 22px Huninn, sans-serif'; ctx.fillText('卡牌會自己攻擊！點卡牌答對就放絕招！', 480, 240);
        ctx.font = '400 16px Huninn, sans-serif'; ctx.fillText(`墨水怪 ${Math.max(0, Math.ceil(7 - this.t))} 秒後出發（電腦可按空位號碼選生物）`, 480, 270);
      }
    }
    updateHud() {
      const c = DK.$('#tdCakes'); if (!c) return;
      c.innerHTML = `<img src="${DK.Art.url('page')}" alt=""><b>${this.cakes}</b><span>/${MAX_CAKES}</span>`;
      const left = this.schedule.length - this.spawned + this.mons.filter((m) => !m.dead).length;
      DK.$('#tdBugs').textContent = `剩下 ${left} 隻墨水怪`;
      DK.$('#tdProg').style.width = `${Math.max(0, Math.round(((this.total - left) / Math.max(1, this.total)) * 100))}%`; // 泡泡分裂出來的小泡泡不會讓進度條變負
      DK.$('#tdCombo').textContent = this.phase === 'place' ? `卡牌上場 ${this.towers.length}/${this.towers.length + this.hand.length}` : this.combo >= 2 ? `連擊 ×${this.combo}` : `答對 ${this.res.correct} 題`;
    }
    pointer(x, y) {
      if (this.over) return;
      if (this.phase === 'place') { // 新玩法：先選卡，再點空位
        if (!this.picking || DK.Ask.isOpen()) return;
        if (this.sel === null) { const k = this.hand.findIndex((id, j) => { const p = this.trayAt(j); return Math.hypot(p.x - x, p.y - y) < 48; }); if (k >= 0) { this.sel = k; DK.Sound.tap(); } return; }
        const slot = SLOTS.findIndex(([sx, sy], k) => !this.slotTaken[k] && Math.hypot(sx - x, sy + 10 - y) < 50);
        if (slot >= 0) this.placeAt(slot); else if (this.hand.length > 1) this.sel = null; // 點別的地方：回去重選卡
        return;
      }
      const elite = this.mons.filter((m) => !m.dead && m.shield).find((m) => Math.hypot(m.x - x, m.y - 8 - y) < m.size * 0.7);
      if (elite) return this.askElite(elite);
      const tw = this.towers.find((t) => Math.hypot(t.x - x, t.y - y) < 46 || Math.hypot(t.x + 30 - x, t.y - 40 - y) < 20);
      if (tw) this.askTower(tw);
    }
    key(e) {
      if (this.over || DK.Ask.isOpen()) return;
      const n = Number(e.key);
      if (this.phase === 'place') { if (this.picking && this.sel === null && n >= 1 && n <= this.hand.length) this.sel = n - 1; else if (this.picking && this.sel !== null && n >= 1 && n <= SLOTS.length && !this.slotTaken[n - 1]) this.placeAt(n - 1); if (e.key === 'Escape' || e.key === 'p') this.o.onPause && this.o.onPause(); return; }
      const twn = this.towers.find((t) => t.i === n - 1);
      if (twn) this.askTower(twn);
      if (e.key === 'e' || e.key === 'E') { const el = this.mons.find((m) => !m.dead && m.shield); if (el) this.askElite(el); }
      if (e.key === 'Escape' || e.key === 'p') this.o.onPause && this.o.onPause();
    }
  }

  // ---------- 對外：啟動一場守塔關 ----------
  let game = null, raf = 0, last = 0, keyHandler = null;
  DK.TD = {
    start(opts) {
      this.stop();
      const cv = DK.$('#tdCanvas');
      game = new Game(opts);
      DK.View.fitCanvas(cv);
      const ctx = cv.getContext('2d');
      const loop = (ts) => {
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
        game.update(dt);
        const s = DK.View.canvasScale;
        ctx.setTransform(s, 0, 0, s, 0, 0);
        game.draw(ctx);
        if (!game.done) raf = requestAnimationFrame(loop);
      };
      last = 0; raf = requestAnimationFrame(loop);
      cv.onpointerdown = (e) => {
        const r = cv.getBoundingClientRect();
        game.pointer(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
      };
      keyHandler = (e) => game && game.key(e);
      document.addEventListener('keydown', keyHandler);
      game.updateHud();
      return game;
    },
    stop() {
      if (game) game.done = true;
      cancelAnimationFrame(raf); game = null;
      if (keyHandler) document.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    },
    setPaused(p) { if (game) game.paused = p; },
    // 新玩法：給三、四年級的新墨水怪用的「這關的路線」
    route: { posAt: (d) => posAt(d), get totalLen() { return totalLen; } },
    MAPS,
    current: () => game,
  };
})(window.DK);
