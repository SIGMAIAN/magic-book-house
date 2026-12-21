// 四年級的卡、墨水王、墨水怪（2026-12-21 確認，選 1A 2A 3A）
// 1. 15 張四年級學科卡＋3 張神話閃耀卡：進神秘書頁的卡池，但只有「我的年級」是四年級以上的小孩抽得到
// 2. 5 張墨水王傳說卡：第一次打倒四上的墨水王就拿到；第一次打倒四下的墨水王，同一張傳說卡升 1 級（還沒有就送蛋）
// 3. 5 隻四年級墨水王：換掉四上、四下 5 張地圖第 8 關的名字、圖和招式（像三年級一樣）；四下的比較大、換顏色、血比較多
// 4. 3 種新墨水怪（新招式）：加在四年級地圖第 3 關起原本的波次後面。招式寫在這個檔案（包住 js/modes/td.js 的遊戲）
//    書頁捲捲：每隔一陣子往前滾一大段；擊退打它更痛，還會打斷滾動
//    印章犀牛怪：每隔一陣子突然衝刺；擊退或定身打它更痛，還會打斷衝刺
//    訂書機怪：咬住旁邊的生物，讓牠 2 秒不能打；擊退打它更痛
// 5. 特別能力：小當康在牌組裡過關時多 1 片書頁碎片；小文鰩打墨水蝙蝠 ×2；小獬豸先只有擊退（看隱形留到五年級）
// 數字比照現有同一類的卡（平衡調整以後另外做）。
// 6. 圖在 art/（768），77 張，要用到才下載：玩四上、四下時全部下載；其他學期只下載已經有的四年級卡。
//    還沒下載好的時候，卡先用圓圈字的暫代圖，墨水怪和墨水王先用原本的墨水怪圖。
(function (DK) {
  if (!DK || !DK.CARDS || !DK.MAPS) return;

  const aura = { range: 140, rate: 0.9, dmg: 2, aura: 1.25, auraR: 270, charge: 8 };
  const sniper = { range: 240, rate: 1.2, dmg: 14, charge: 7 };
  const healer = { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 };
  const single = { range: 160, rate: 0.55, dmg: 5, charge: 7 };
  const rapid = { range: 140, rate: 0.22, dmg: 2, charge: 7 };
  const breaker = { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 };
  const knocker = { range: 150, rate: 0.9, dmg: 4, knock: 25, charge: 8 };
  const stunner = { range: 160, rate: 0.6, dmg: 4, stun: 1, charge: 7 };
  const support = { kind: 'support', boost: 0.5, text: '下一張卡 +50%' };
  const A = (p) => ({ kind: 'attack', power: p, text: `攻擊 ${p}` });
  const H = (p) => ({ kind: 'heal', power: p, text: `補血 ${p}` });
  const S = (p) => ({ kind: 'shield', power: p, text: `護盾 ${p}` });
  const R = (p, n) => ({ kind: 'attack', power: p, hits: n, text: `連打 ${p}×${n}` });
  const up = (o) => Object.assign({ grade: 'g4a' }, o); // 四上
  const dn = (o) => Object.assign({ grade: 'g4b' }, o); // 四下

  const SUBJECT = {
    // 國語
    zh4_lark: up({ name: '日記小百靈', names: ['日記小百靈', '歌唱百靈', '晨光百靈'], art: 'c_lark', element: 'chinese', family: 'sky', rarity: 1, desc: '每天唱一首日記歌，穩穩打中一隻墨水怪。', td: { ...single }, battle: A(9) }),
    zh4_woodpecker: dn({ name: '標點小啄木鳥', names: ['標點小啄木鳥', '打字啄木鳥', '印刷啄木鳥王'], art: 'c_woodpecker', element: 'chinese', family: 'land', rarity: 1, desc: '一下一下敲出標點符號，連續啄好多下。', td: { ...rapid }, battle: R(4, 3) }),
    zh4_peacock: dn({ name: '修辭小孔雀', names: ['修辭小孔雀', '彩屏孔雀', '華麗孔雀王'], art: 'c_peacock', element: 'chinese', family: 'sky', rarity: 2, desc: '打開漂亮的尾巴說好聽的句子，牠充能的時候，旁邊的塔都打得更快。', td: { ...aura }, battle: { ...support } }),
    // 數學
    m4_antling: up({ name: '大數小螞蟻', names: ['大數小螞蟻', '搬家螞蟻', '萬隻蟻王'], art: 'c_antling', element: 'math', family: 'land', rarity: 1, desc: '一隻接一隻搬好多好多，連續咬好多下。', td: { ...rapid }, battle: R(4, 3) }),
    m4_mantis: up({ name: '量角小螳螂', names: ['量角小螳螂', '量角螳螂', '刀角螳螂王'], art: 'c_mantis', element: 'math', family: 'land', rarity: 2, desc: '量好角度再出手，從很遠的地方打中一隻墨水怪。', td: { ...sniper }, battle: A(13) }),
    m4_croc: dn({ name: '七巧板小鱷魚', names: ['七巧板小鱷魚', '拼板鱷魚', '七彩鱷魚王'], art: 'c_croc', element: 'math', family: 'water', rarity: 1, desc: '甩動七巧板尾巴，把墨水怪推回去一小段。', td: { ...knocker }, battle: S(16) }),
    // 英語
    en4_puffin: up({ name: '拼音小海鸚', names: ['拼音小海鸚', '彩嘴海鸚', '海島海鸚王'], art: 'c_puffin', element: 'english', family: 'water', rarity: 1, desc: '一個音一個音拼出來，連續啄好多下。', td: { ...rapid }, battle: R(4, 3) }),
    en4_robin: up({ name: '明信片小知更鳥', names: ['明信片小知更鳥', '旅行知更鳥', '環遊知更鳥'], art: 'c_robin', element: 'english', family: 'sky', rarity: 2, desc: '把明信片射得又遠又準，從很遠的地方打中一隻墨水怪。', td: { ...sniper }, battle: A(13) }),
    en4_toucan: dn({ name: '彩虹小巨嘴鳥', names: ['彩虹小巨嘴鳥', '七彩巨嘴鳥', '雨林巨嘴鳥王'], art: 'c_toucan', element: 'english', family: 'sky', rarity: 2, desc: '用大嘴巴唱出彩虹歌，牠充能的時候，旁邊的塔都打得更快。', td: { ...aura }, battle: { ...support } }),
    // 社會
    so4_leopardcat: up({ name: '石虎寶寶', names: ['石虎寶寶', '山林石虎', '守山石虎'], art: 'c_leopardcat', element: 'social', family: 'land', rarity: 2, desc: '躲在草叢裡看準了再撲，從很遠的地方打中一隻墨水怪。', td: { ...sniper }, battle: A(13) }),
    so4_mikado: up({ name: '小帝雉', names: ['小帝雉', '山林帝雉', '雲頂帝雉'], art: 'c_mikado', element: 'social', family: 'sky', rarity: 1, desc: '張開尾巴嚇一跳，打中的墨水怪會被定住 1 秒。', td: { ...stunner }, battle: A(10) }),
    so4_blackbear: dn({ name: '月牙小黑熊', names: ['月牙小黑熊', '玉山黑熊', '山神黑熊'], art: 'c_blackbear', element: 'social', family: 'land', rarity: 2, desc: '大熊掌一揮，把墨水怪推回去一大段。', td: { range: 150, rate: 0.9, dmg: 5, knock: 35, charge: 8 }, battle: S(18) }),
    // 自然
    sc4_shrimp: up({ name: '彩虹小蝦', names: ['彩虹小蝦', '櫻花蝦', '珊瑚蝦王'], art: 'c_shrimp', element: 'science', family: 'water', rarity: 1, desc: '尾巴一彈，把墨水怪推回去一小段。', td: { ...knocker }, battle: S(14) }),
    sc4_beetle: dn({ name: '小獨角仙', names: ['小獨角仙', '鋼角仙', '大力獨角仙王'], art: 'c_beetle', element: 'science', family: 'land', rarity: 2, desc: '用大角頂過去，一下打掉 2 格書皮盾。', td: { ...breaker }, battle: S(16) }),
    sc4_starfish: dn({ name: '潮池小海星', names: ['潮池小海星', '珊瑚海星', '星光海星王'], art: 'c_starfish', element: 'science', family: 'water', rarity: 2, desc: '在潮池裡發光，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { ...healer }, battle: H(14) }),
  };
  // 神話閃耀卡（四年級開 3 張，從神秘書頁抽到）
  const MYTH = {
    my4_dangkang: up({ name: '小當康', names: ['小當康', '豐收當康', '金穗當康'], art: 'c_dangkang', element: 'math', family: 'land', rarity: 3, desc: '山海經裡報豐收的小野豬。答對時補回 1 張書頁，也讓墨水怪走慢一點；放在牌組裡過關，多拿 1 片書頁碎片。', td: { ...healer }, battle: H(16), bonusFrag: 1 }),
    my4_xuangui: up({ name: '小旋龜', names: ['小旋龜', '鳥嘴旋龜', '深潭旋龜王'], art: 'c_xuangui', element: 'science', family: 'water', rarity: 3, desc: '鳥嘴的神龜，一下打掉 3 格書皮盾，也讓墨水怪走慢一點。', td: { range: 130, rate: 0.7, dmg: 4, slow: 0.5, charge: 8, guardBreak: 3 }, battle: S(20) }),
    my4_wenyao: up({ name: '小文鰩', names: ['小文鰩', '飛翼文鰩', '星海文鰩'], art: 'c_wenyao', element: 'chinese', family: 'sky', rarity: 3, desc: '會飛的魚，連續撞好多下。追墨水蝙蝠特別厲害（×2）。', td: { range: 150, rate: 0.25, dmg: 3, charge: 7, vs: { inkbat: 4 / 3 } }, battle: R(5, 3) }),
  };
  const LEGEND = {
    b4_longma: up({ name: '小龍馬', names: ['小龍馬', '河圖龍馬', '祥瑞龍馬'], art: 'c_longma', element: 'math', family: 'myth', rarity: 4, bossOnly: true, bossFrom: '九頭蠟筆蛇', desc: '背上有河圖的神獸。打倒九頭蠟筆蛇才拿得到，牠充能的時候，旁邊的塔都打得更快更多。', td: { range: 150, rate: 0.9, dmg: 4, aura: 1.4, auraR: 300, charge: 8 }, battle: { kind: 'support', boost: 0.7, text: '下一張卡 +70%' } }),
    b4_bixi: up({ name: '小贔屭', names: ['小贔屭', '馱碑贔屭', '萬卷贔屭'], art: 'c_bixi', element: 'chinese', family: 'water', rarity: 4, bossOnly: true, bossFrom: '墨水天狗', desc: '力氣最大、背著石碑的龍子。打倒墨水天狗才拿得到，一下打掉 4 格書皮盾，頭目戰的護盾特別大。', td: { range: 150, rate: 0.8, dmg: 8, slow: 0.5, guardBreak: 4, charge: 8 }, battle: S(26) }),
    b4_firebird: up({ name: '小火鳥', names: ['小火鳥', '金羽火鳥', '彩焰火鳥'], art: 'c_firebird', element: 'english', family: 'sky', rarity: 4, bossOnly: true, bossFrom: '墨水史萊姆王', desc: '童話裡羽毛會發光的火鳥。打倒墨水史萊姆王才拿得到，火焰炸開打到一大群。', td: { range: 190, rate: 1.4, dmg: 18, splash: 80, charge: 7 }, battle: A(18) }),
    b4_xiezhi: up({ name: '小獬豸', names: ['小獬豸', '明辨獬豸', '公正獬豸'], art: 'c_xiezhi', element: 'social', family: 'land', rarity: 4, bossOnly: true, bossFrom: '迷宮牛', desc: '分得清對錯的獨角神獸。打倒迷宮牛才拿得到，用角把墨水怪推回去好大一段。', td: { range: 150, rate: 0.9, dmg: 6, knock: 45, charge: 8 }, battle: S(20) }),
    b4_sleipnir: up({ name: '小斯雷普尼爾', names: ['小斯雷普尼爾', '八蹄神駒', '星空神駒'], art: 'c_sleipnir', element: 'science', family: 'land', rarity: 4, bossOnly: true, bossFrom: '墨水河童', desc: '北歐神話裡八隻腳的神馬。打倒墨水河童才拿得到，跑過去連續踢好多下。', td: { range: 170, rate: 0.25, dmg: 5, charge: 7 }, battle: R(7, 3) }),
  };

  Object.assign(DK.CARDS, SUBJECT, MYTH, LEGEND);
  const POOL4 = Object.keys(SUBJECT).concat(Object.keys(MYTH));

  // ---------- 卡池：只有我的年級是四年級以上，神秘書頁才抽得到四年級的卡 ----------
  const gradeOf = () => {
    if (DK.G3 && DK.G3.gradeOf) return DK.G3.gradeOf();
    try {
      const c = DK.Store && DK.Store.child ? DK.Store.child() : null;
      const my = DK.GradeXP && DK.GradeXP.myOf ? DK.GradeXP.myOf(c) : (c && c.settings && c.settings.grade) || '2a';
      return Number(String(my)[0]) || 2;
    } catch (e) { return 2; }
  };
  if (Array.isArray(DK.PACK_POOL) && !DK.PACK_POOL.g4) {
    const desc = Object.getOwnPropertyDescriptor(DK, 'PACK_POOL');
    let plain = desc && !desc.get ? DK.PACK_POOL.filter((k) => !POOL4.includes(k)) : null;
    const inner = () => (desc && desc.get ? desc.get.call(DK) : plain).filter((k) => !POOL4.includes(k));
    Object.defineProperty(DK, 'PACK_POOL', {
      configurable: true, enumerable: true,
      get() { const base = inner(); const out = gradeOf() >= 4 ? base.concat(POOL4) : base; if (desc && desc.get) out.g3 = true; out.g4 = true; return out; },
      set(v) { if (desc && desc.set) desc.set.call(DK, v); else plain = Array.isArray(v) ? v.filter((k) => !POOL4.includes(k)) : v; },
    });
  }

  // ---------- 新墨水怪（招式包住 js/modes/td.js 的遊戲，不改 td.js） ----------
  const NEW_MON = {
    pageroll: { hp: 14, speed: 40, size: 54, steal: 1, roll: 80, rollEvery: 4 }, // 書頁捲捲：每 4 秒往前滾 80
    stamprhino: { hp: 26, speed: 32, size: 66, steal: 1, dash: 2.5, dashFor: 1, dashEvery: 5 }, // 印章犀牛怪：每 5 秒衝刺 1 秒（快 2.5 倍）
    stapler: { hp: 18, speed: 40, size: 56, steal: 1, bite: 90, biteFor: 2, biteEvery: 6 }, // 訂書機怪：每 6 秒咬住 90 以內最近的生物 2 秒
  };
  const WEAK = { pageroll: (td) => !!td.knock, stamprhino: (td) => !!(td.knock || td.stun), stapler: (td) => !!td.knock };
  Object.assign(DK.MONSTER_INFO || (DK.MONSTER_INFO = {}), {
    pageroll: { name: '書頁捲捲', desc: '捲成一團，每隔一陣子就往前滾一大段！會擊退的生物打它特別痛，還能打斷它滾。', isNew: true },
    stamprhino: { name: '印章犀牛怪', desc: '每隔一陣子突然衝刺！會擊退或定身的生物打它特別痛，還能讓它停下來。', isNew: true },
    stapler: { name: '訂書機怪', desc: '會咬住旁邊的生物，讓牠 2 秒不能打。會擊退的生物打它特別痛。', isNew: true },
  });
  if (DK.Art && DK.Art.monster) Object.keys(NEW_MON).forEach((k) => { DK.Art.monster[k] = k; });

  // 地毯路線（和 js/modes/td.js 一樣）
  const PATH = [[-30, 140], [220, 140], [220, 390], [480, 390], [480, 150], [735, 150], [735, 410], [850, 420]];
  const seg = []; let totalLen = 0;
  for (let i = 0; i < PATH.length - 1; i++) { const [x1, y1] = PATH[i], [x2, y2] = PATH[i + 1], len = Math.hypot(x2 - x1, y2 - y1); seg.push({ x1, y1, x2, y2, len, start: totalLen }); totalLen += len; }
  const posAt = (d) => { for (const s of seg) if (d <= s.start + s.len) { const t = (d - s.start) / s.len; return { x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t }; } const s = seg[seg.length - 1]; return { x: s.x2, y: s.y2 }; };

  const endDash = (m) => { if (m.dashT > 0) { m.speed = m.baseSpeed; m.dashT = 0; m.dashCd = NEW_MON.stamprhino.dashEvery; } };
  const patchGame = (proto) => {
    if (!proto || proto.g4) return;
    proto.g4 = true;
    const spawn0 = proto.spawn, damage0 = proto.damage, update0 = proto.update, hitExtra0 = proto.hitExtra;
    proto.spawn = function (s) {
      const b = NEW_MON[s.type];
      if (!b) return spawn0.call(this, s);
      const hp = Math.round(b.hp * this.hpScale);
      const mon = { id: DK.uid(), type: s.type, hp, maxHp: hp, speed: b.speed * this.mode.speed, size: b.size, steal: b.steal, d: 0, x: -30, y: 140, slowT: 0, slowF: 1, wob: Math.random() * 6, hit: 0 };
      if (b.roll) mon.rollT = b.rollEvery;
      if (b.dash) { mon.dashCd = b.dashEvery * 0.6; mon.dashT = 0; }
      if (b.bite) mon.biteT = b.biteEvery * 0.5;
      if (s.d) { mon.d = s.d; const p = posAt(s.d); mon.x = p.x; mon.y = p.y; }
      this.mons.push(mon);
      return mon;
    };
    proto.damage = function (mon, dmg, ignoreShield, td) {
      if (mon && !mon.dead && td && WEAK[mon.type] && WEAK[mon.type](td)) dmg *= 1.5;
      return damage0.call(this, mon, dmg, ignoreShield, td);
    };
    proto.hitExtra = function (m, td, dmg) {
      const out = hitExtra0.call(this, m, td, dmg);
      if (m && !m.dead && td) {
        if (m.type === 'pageroll' && td.knock) m.rollT = NEW_MON.pageroll.rollEvery; // 打斷滾動，重新算
        if (m.type === 'stamprhino' && (td.knock || td.stun) && m.dashT > 0) { endDash(m); this.float(m.x, m.y - 56, '衝刺被打斷了！', '#c98a00'); }
      }
      return out;
    };
    proto.update = function (dt) {
      const out = update0.call(this, dt);
      if (this.over || this.paused) return out;
      const sc = DK.Ask && DK.Ask.isOpen && DK.Ask.isOpen() ? this.mode.pauseWhileAnswer : 1;
      if (!sc) return out;
      const t = dt * sc;
      for (const m of this.mons) {
        if (m.dead) continue;
        const b = NEW_MON[m.type]; if (!b) continue;
        const stunned = m.stunT > 0;
        if (b.roll) {
          m.rollT -= t;
          if (m.rollT <= 0 && !stunned) {
            m.rollT = b.rollEvery;
            m.d = Math.min(m.d + b.roll, totalLen - 2); const p = posAt(m.d); m.x = p.x; m.y = p.y;
            this.float(m.x, m.y - 50, '咕嚕咕嚕滾過去！', '#5a3ec8');
          }
        }
        if (b.dash) {
          if (m.dashT > 0) { m.dashT -= t; if (m.dashT <= 0) { m.dashT = 0.0001; endDash(m); } }
          else { m.dashCd -= t; if (m.dashCd <= 0 && !stunned) { m.dashT = b.dashFor; m.baseSpeed = m.speed; m.speed *= b.dash; this.float(m.x, m.y - 56, '衝啊！', '#ef476f'); } }
        }
        if (b.bite) {
          m.biteT -= t;
          if (m.biteT <= 0 && !stunned) {
            const tw = this.towers.filter((w) => w.charge > 0 && Math.hypot(w.x - m.x, w.y - m.y) <= b.bite).sort((p, q) => Math.hypot(p.x - m.x, p.y - m.y) - Math.hypot(q.x - m.x, q.y - m.y))[0];
            if (tw) { tw.cd = Math.max(tw.cd || 0, b.biteFor); m.biteT = b.biteEvery; this.float(tw.x, tw.y - 50, '被訂住了，2 秒不能打！', '#6c757d'); }
            else m.biteT = 0.3; // 旁邊沒有生物，等一下再看
          }
        }
      }
      return out;
    };
  };
  if (DK.TD && DK.TD.start && !DK.TD.start.g4) {
    const start0 = DK.TD.start.bind(DK.TD);
    DK.TD.start = function (opts) { const g = start0(withFrag(opts)); if (g) patchGame(Object.getPrototypeOf(g)); return g; };
    DK.TD.start.g4 = true;
  }

  // ---------- 小當康：在牌組裡過關，多 1 片書頁碎片 ----------
  const bonusOf = (deck) => (deck || []).reduce((n, k) => n + ((DK.CARDS[k] && DK.CARDS[k].bonusFrag) || 0), 0);
  function withFrag(opts) {
    if (!opts || !opts.onEnd || !bonusOf(opts.deck)) return opts;
    const onEnd = opts.onEnd, child = opts.child;
    return Object.assign({}, opts, { onEnd: (r) => {
      const out = onEnd(r);
      try {
        const c = child || (DK.Store && DK.Store.child && DK.Store.child()), n = bonusOf(opts.deck);
        if (c && r && r.win && n > 0) {
          c.fragments = (c.fragments || 0) + n;
          let packs = 0;
          while (c.fragments >= DK.FRAGMENTS_PER_PACK) { c.fragments -= DK.FRAGMENTS_PER_PACK; c.packs = (c.packs || 0) + 1; packs++; }
          if (DK.Store.touch) DK.Store.touch(c); if (DK.Store.flush) DK.Store.flush();
          addResult(n, packs);
        }
      } catch (e) { /* 多給碎片出錯不影響結算 */ }
      return out;
    } });
  }
  const addResult = (n, packs) => {
    if (typeof document === 'undefined') return;
    const box = document.querySelector('#screen-result .result .rewards'); if (!box) return;
    const bump = (re, label, art, k) => {
      const sp = [...box.querySelectorAll('span')].find((s) => re.test(s.textContent));
      if (sp) { const m = sp.textContent.match(/\+(\d+)/); sp.lastChild.textContent = `${label} +${Number(m[1]) + k}`; }
      else { const s = document.createElement('span'); s.innerHTML = `<img src="${DK.Art.url(art)}" alt="">${label} +${k}`; box.insertBefore(s, box.firstChild && re === FR ? box.firstChild : null); }
    };
    const FR = /書頁碎片 \+\d+/;
    if (n) bump(FR, '書頁碎片', 'fragment', n);
    if (packs) bump(/神秘書頁 \+\d+/, '神秘書頁', 'pack', packs);
    const p = document.createElement('p'); p.className = 'note g4-note'; p.textContent = '小當康帶來豐收，多 1 片書頁碎片！';
    const res = box.parentNode, row = res.querySelector('.row.center'); res.insertBefore(p, row);
  };
  if (DK.Boss && DK.Boss.start && !DK.Boss.start.g4) {
    const bstart0 = DK.Boss.start.bind(DK.Boss);
    DK.Boss.start = function (opts) { return bstart0(withFrag(opts)); };
    DK.Boss.start.g4 = true;
  }

  // ---------- 四年級墨水王（只換名字、圖、招式） ----------
  const KING = {
    math: { reward: 'b4_longma', name: '九頭蠟筆蛇', art: 'boss_crayonhydra', hp: 90, weak: 'math', pattern: [{ atk: 7, say: '蠟筆亂畫' }, { atk: 8, say: '九頭一起咬' }, { atk: 4, shield: 10, say: '躲進蠟筆盒' }, { atk: 12, say: '彩色大噴射', big: true }] },
    zh: { reward: 'b4_bixi', name: '墨水天狗', art: 'boss_tengu', hp: 70, weak: 'chinese', pattern: [{ atk: 7, say: '扇子颳大風' }, { atk: 8, say: '墨水羽毛飛飛' }, { atk: 4, shield: 10, say: '躲進烏雲' }, { atk: 12, say: '天狗大噴射', big: true }] },
    en: { reward: 'b4_firebird', name: '墨水史萊姆王', art: 'boss_slime', hp: 70, weak: 'english', pattern: [{ atk: 7, say: '黏黏跳' }, { atk: 8, say: '甩出小史萊姆' }, { atk: 4, shield: 10, say: '縮成一顆果凍' }, { atk: 12, say: '黏液大噴射', big: true }] },
    so: { reward: 'b4_xiezhi', name: '迷宮牛', art: 'boss_minotaur', hp: 70, weak: 'social', pattern: [{ atk: 7, say: '牛角衝撞' }, { atk: 8, say: '迷宮轉彎' }, { atk: 4, shield: 10, say: '躲進石牆' }, { atk: 12, say: '迷宮大衝撞', big: true }] },
    sc: { reward: 'b4_sleipnir', name: '墨水河童', art: 'boss_kappa', hp: 70, weak: 'science', pattern: [{ atk: 7, say: '噴墨水' }, { atk: 8, say: '河童拍拍' }, { atk: 4, shield: 10, say: '躲在盤子下' }, { atk: 12, say: '河水大噴射', big: true }] },
  };
  const HP_B = 20; // 四下的墨水王血多 20
  const MORE = {
    2: [{ wait: 4 }, { type: 'pageroll', n: 3, gap: 2.5 }],
    3: [{ wait: 4 }, { type: 'stamprhino', n: 2, gap: 4 }],
    4: [{ wait: 3 }, { type: 'stapler', n: 2, gap: 3.5 }, { type: 'pageroll', n: 2, gap: 2.5 }],
    5: [{ wait: 4 }, { type: 'stamprhino', n: 2, gap: 4 }, { type: 'stapler', n: 2, gap: 3.5 }],
    6: [{ wait: 4 }, { type: 'pageroll', n: 3, gap: 2.5 }, { type: 'stamprhino', n: 2, gap: 4 }, { wait: 2 }, { type: 'stapler', n: 2, gap: 3.5 }],
  };
  const BOSS = {};
  ['a', 'b'].forEach((l) => {
    Object.keys(KING).forEach((sub) => {
      const mid = `g4${l}-${sub}`, m = DK.MAPS[mid]; if (!m) return;
      const k = KING[sub], boss = { name: l === 'a' ? k.name : `巨大${k.name}`, art: k.art, hp: k.hp + (l === 'b' ? HP_B : 0), weak: k.weak, pattern: JSON.parse(JSON.stringify(k.pattern)) };
      if (l === 'b') boss.g3big = true; // 放大換顏色：用三年級寫好的樣式（js/g3.js）
      BOSS[mid] = { reward: k.reward, boss };
      m.stages.forEach((st, i) => {
        if (MORE[i] && st.waves) st.waves = st.waves.concat(JSON.parse(JSON.stringify(MORE[i])));
        if (st.kind === 'boss') {
          st.boss = JSON.parse(JSON.stringify(boss));
          st.name = boss.name;
          st.firstReward = k.reward;
        }
      });
    });
  });

  // ---------- 四年級的圖：要用到才下載 ----------
  const Art = DK.Art;
  const TINT = { math: ['#8b6cff', '#f1ebff'], chinese: ['#e09b00', '#fff4d6'], english: ['#3a8fd0', '#e6f4ff'], life: ['#5aa03a', '#eefae4'], social: ['#d9823b', '#fdeedd'], science: ['#06a77d', '#e0f8f0'] };
  const MONS = Object.keys(NEW_MON);
  const BOSS_ART = Object.values(KING).map((k) => k.art);
  const CARD_IDS = Object.keys(SUBJECT).concat(Object.keys(MYTH), Object.keys(LEGEND));
  const formsOf = (id) => { const a = DK.CARDS[id].art; return [a, a + '_2', a + '_3']; };
  const ALL = MONS.concat(BOSS_ART, ...CARD_IDS.map(formsOf));
  const standUrl = {};
  CARD_IDS.forEach((id) => {
    const card = DK.CARDS[id], t = TINT[card.element] || TINT.math;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="52" r="40" fill="${t[1]}" stroke="${t[0]}" stroke-width="5" stroke-dasharray="9 6"/><text x="50" y="67" font-size="40" font-weight="700" text-anchor="middle" font-family="sans-serif" fill="${t[0]}">${card.name[0]}</text></svg>`;
    formsOf(id).forEach((k) => { standUrl[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  });
  const standKey = {}; MONS.forEach((k) => { standKey[k] = 'ink'; }); BOSS_ART.forEach((k) => { standKey[k] = 'inkblob'; });
  const real = {}, realImg = {}, standImg = {}, tried = {};
  if (Art && !Art.g4Wrapped) {
    const url0 = Art.url, has0 = Art.has, img0 = Art.img.bind(Art);
    Art.url = (k) => real[k] || (standUrl[k] || standKey[k] ? null : url0(k)) || standUrl[k] || (standKey[k] && url0(standKey[k]));
    Art.has = (k) => !!real[k] || has0(k) || !!standUrl[k] || !!standKey[k];
    Art.img = (k) => {
      if (realImg[k]) return realImg[k];
      if (standKey[k]) return img0(standKey[k]);
      if (standUrl[k]) { if (!standImg[k]) { standImg[k] = new Image(); standImg[k].src = standUrl[k]; } return standImg[k]; }
      return img0(k);
    };
    Art.g4Wrapped = true;
  }
  const wantArt = (c, sem) => (sem === '4a' || sem === '4b' ? ALL.slice() : CARD_IDS.filter((id) => c && c.cards && c.cards[id]).reduce((a, id) => a.concat(formsOf(id)), []));
  let busy = 0;
  const done = () => {
    if (--busy > 0) return;
    const UI = DK.UI;
    if (UI && UI.render && ['map', 'cards', 'room', 'lobby', 'pack', 'prep'].includes(UI.cur) && UI.render[UI.cur]) { try { UI.render[UI.cur](); } catch (e) { /* 重畫失敗就等下次 */ } }
  };
  const loadArt = (keys) => {
    if (!Art || DK.SINGLE_FILE || typeof Image === 'undefined') return;
    keys.forEach((k) => {
      if (tried[k] || real[k]) return;
      tried[k] = 1; busy++;
      const im = new Image();
      im.onload = () => { real[k] = im.src; realImg[k] = im; if (Art.custom) Art.custom[k] = true; if (Art.clearSprites) Art.clearSprites(); done(); };
      im.onerror = () => { delete tried[k]; done(); };
      im.src = 'art/' + k + '.png';
    });
  };
  const checkArt = () => { try { const c = DK.Store && DK.Store.child ? DK.Store.child() : null; loadArt(wantArt(c, DK.SEM && DK.SEM.id)); } catch (e) { /* 圖片出錯不影響遊戲 */ } };
  if (DK.UI && DK.UI.show && !DK.UI.show.g4Art) {
    const show = DK.UI.show;
    DK.UI.show = function () { const out = show.apply(this, arguments); checkArt(); return out; };
    Object.keys(show).forEach((k) => { DK.UI.show[k] = show[k]; });
    DK.UI.show.g4Art = true;
  }
  if (typeof setTimeout === 'function') setTimeout(checkArt, 0);
  DK.G4 = { SUBJECT: Object.keys(SUBJECT), MYTH: Object.keys(MYTH), LEGEND: Object.keys(LEGEND), POOL4, BOSS, MORE, NEW_MON, ART: ALL, wantArt, checkArt, artReal: real, gradeOf, patchGame, withFrag };
})(window.DK);
