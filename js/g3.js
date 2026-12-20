// 三年級的卡、墨水王、墨水怪（2026-12-20 確認，選 1A 2A 3A 4A）
// 1. 16 張三年級學科卡＋3 張神話閃耀卡：進神秘書頁的卡池，但只有「我的年級」是三年級以上的小孩抽得到（3A）
// 2. 5 張墨水王傳說卡：第一次打倒三上的墨水王就拿到；第一次打倒三下的墨水王，同一張傳說卡升 1 級（還沒有就送蛋）
// 3. 5 隻三年級墨水王：換掉三上、三下 5 張地圖第 8 關的名字、圖和招式；三下的比較大、換顏色、血比較多
// 4. 5 種新墨水怪（新招式，2A）：加在三年級地圖第 3 關起原本的波次後面。招式寫在這個檔案（包住 js/modes/td.js 的遊戲）
// 5. 新能力：小精衛同一隻墨水怪越打越痛（ramp）
// 數字比照現有同一類的卡（平衡調整以後另外做）。
// 6. 圖在 art/（768），82 張，要用到才下載：玩三上、三下時全部下載；其他學期只下載已經有的三年級卡。
//    還沒下載好的時候，卡先用圓圈字的暫代圖，墨水怪和墨水王先用原本的墨水怪圖。
(function (DK) {
  if (!DK || !DK.CARDS || !DK.MAPS) return;

  const aura = { range: 140, rate: 0.9, dmg: 2, aura: 1.25, auraR: 270, charge: 8 };
  const sniper = { range: 240, rate: 1.2, dmg: 14, charge: 7 };
  const healer = { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 };
  const single = { range: 160, rate: 0.55, dmg: 5, charge: 7 };
  const rapid = { range: 140, rate: 0.22, dmg: 2, charge: 7 };
  const breaker = { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 };
  const support = { kind: 'support', boost: 0.5, text: '下一張卡 +50%' };
  const A = (p) => ({ kind: 'attack', power: p, text: `攻擊 ${p}` });
  const H = (p) => ({ kind: 'heal', power: p, text: `補血 ${p}` });
  const S = (p) => ({ kind: 'shield', power: p, text: `護盾 ${p}` });
  const up = (o) => Object.assign({ grade: 'g3a' }, o); // 三上
  const dn = (o) => Object.assign({ grade: 'g3b' }, o); // 三下

  const SUBJECT = {
    // 數學
    m3_beaver: up({ name: '方塊小海狸', names: ['方塊小海狸', '磁磚海狸', '築城海狸王'], art: 'c_beaver', element: 'math', family: 'water', rarity: 2, desc: '用方塊磁磚築牆擋住墨水怪，一下打掉 2 格書皮盾。', td: { ...breaker }, battle: S(16) }),
    m3_crow: up({ name: '數數小烏鴉', names: ['數數小烏鴉', '算術烏鴉', '智慧鴉王'], art: 'c_crow', element: 'math', family: 'sky', rarity: 1, desc: '數得又快又準，穩穩打中一隻墨水怪。', td: { ...single }, battle: A(9) }),
    m3_octopus: dn({ name: '分數小章魚', names: ['分數小章魚', '八分章魚', '星海章魚王'], art: 'c_octopus', element: 'math', family: 'water', rarity: 3, desc: '八隻腳一起拍下去，炸開打到一群墨水怪。', td: { range: 150, rate: 1.0, dmg: 6, splash: 60, charge: 7 }, battle: A(11) }),
    // 國語
    zh3_hamster: up({ name: '成語小倉鼠', names: ['成語小倉鼠', '故事倉鼠', '說書倉鼠仙'], art: 'c_hamster', element: 'chinese', family: 'land', rarity: 2, desc: '說成語故事給大家聽，牠充能的時候，旁邊的塔都打得更快。', td: { ...aura }, battle: { ...support } }),
    zh3_crab: dn({ name: '活字小螃蟹', names: ['活字小螃蟹', '鉛字螃蟹', '印書螃蟹王'], art: 'c_crab', element: 'chinese', family: 'water', rarity: 2, desc: '兩隻大鉗子印個不停，連續夾好幾下。', td: { range: 170, rate: 0.3, dmg: 3, charge: 7 }, battle: { kind: 'attack', power: 6, hits: 2, text: '連打 6×2' } }),
    zh3_quail: dn({ name: '句號小鵪鶉', names: ['句號小鵪鶉', '圓圓鵪鶉', '滿月鵪鶉'], art: 'c_quail', element: 'chinese', family: 'sky', rarity: 1, desc: '圓滾滾的像一個句號，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { ...healer }, battle: H(12) }),
    // 英語
    en3_raccoon: up({ name: '拼字小浣熊', names: ['拼字小浣熊', '魔方浣熊', '星語浣熊博士'], art: 'c_raccoon', element: 'english', family: 'land', rarity: 2, desc: '轉動字母魔方，打中的墨水怪會被定住 1 秒。鬧鐘怪最怕牠。', td: { range: 160, rate: 0.6, dmg: 4, stun: 1, charge: 7 }, battle: A(13) }),
    en3_polarbear: up({ name: '雪球北極熊', names: ['雪球北極熊', '冰晶北極熊', '極地雪熊王'], art: 'c_polarbear', element: 'english', family: 'water', rarity: 2, desc: '丟出雪球，讓墨水怪走慢一點。', td: { range: 150, rate: 0.7, dmg: 2, slow: 0.5, charge: 8 }, battle: S(16) }),
    en3_kangaroo: dn({ name: '書包小袋鼠', names: ['書包小袋鼠', '冒險袋鼠', '星際袋鼠'], art: 'c_kangaroo', element: 'english', family: 'land', rarity: 2, desc: '從書包裡拿出書頁，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { ...healer }, battle: H(14) }),
    en3_pufferfish: dn({ name: '泡泡小河豚', names: ['泡泡小河豚', '星刺河豚', '海星河豚王'], art: 'c_pufferfish', element: 'english', family: 'water', rarity: 3, desc: '鼓起來再炸開，打到一群墨水怪。拼圖怪最怕牠。', td: { range: 150, rate: 1.0, dmg: 6, splash: 60, charge: 7 }, battle: A(11) }),
    // 社會
    so3_seagull: up({ name: '帆船小海鷗', names: ['帆船小海鷗', '探險海鷗', '航海海鷗船長'], art: 'c_seagull', element: 'social', family: 'sky', rarity: 1, desc: '從天上俯衝，穩穩打中一隻墨水怪。追墨水蝙蝠特別厲害。', td: { ...single }, battle: A(9) }),
    so3_bluemagpie: up({ name: '小藍鵲', names: ['小藍鵲', '長尾藍鵲', '寶島藍鵲王'], art: 'c_bluemagpie', element: 'social', family: 'sky', rarity: 1, desc: '拖著長尾巴飛得好快，連續啄好多下。', td: { ...rapid }, battle: { kind: 'attack', power: 4, hits: 3, text: '連打 4×3' } }),
    so3_goldtoad: dn({ name: '古錢小金蟾', names: ['古錢小金蟾', '元寶金蟾', '聚寶金蟾'], art: 'c_goldtoad', element: 'social', family: 'water', rarity: 1, desc: '吐出古錢，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { ...healer }, battle: H(12) }),
    // 自然
    sc3_kingfisher: up({ name: '小翠鳥', names: ['小翠鳥', '碧水翠鳥', '閃光翠鳥'], art: 'c_kingfisher', element: 'science', family: 'sky', rarity: 1, desc: '像一道藍光衝下去，穩穩打中一隻墨水怪。', td: { ...single }, battle: A(9) }),
    sc3_dragonfly: up({ name: '小蜻蜓', names: ['小蜻蜓', '風翼蜻蜓', '颶風蜻蜓王'], art: 'c_dragonfly', element: 'science', family: 'sky', rarity: 1, desc: '翅膀拍得好快，連續撞好多下。', td: { ...rapid }, battle: { kind: 'attack', power: 4, hits: 3, text: '連打 4×3' } }),
    sc3_treefrog: dn({ name: '葉子小樹蛙', names: ['葉子小樹蛙', '翡翠樹蛙', '森林樹蛙王'], art: 'c_treefrog', element: 'science', family: 'water', rarity: 1, desc: '在葉子上唱歌，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { ...healer }, battle: H(12) }),
  };
  // 神話閃耀卡（三年級開 3 張，從神秘書頁抽到）；屬性由這個檔案選
  const MYTH = {
    my3_dijiang: up({ name: '小帝江', names: ['小帝江', '舞動帝江', '天山帝江'], art: 'c_dijiang', element: 'english', family: 'myth', rarity: 3, desc: '沒有臉的圓胖神獸，很會唱歌跳舞。牠充能的時候，旁邊的塔都打得更快。', td: { range: 140, rate: 0.9, dmg: 3, aura: 1.3, auraR: 280, charge: 8 }, battle: { ...support } }),
    my3_jingwei: up({ name: '小精衛', names: ['小精衛', '銜石精衛', '填海精衛'], art: 'c_jingwei', element: 'social', family: 'sky', rarity: 3, desc: '銜著小石頭丟下去，同一隻墨水怪越打越痛。', td: { range: 220, rate: 1.0, dmg: 10, ramp: 0.25, charge: 7 }, battle: A(11) }),
    my3_fuzhu: up({ name: '小夫諸', names: ['小夫諸', '雨角夫諸', '雲雨夫諸'], art: 'c_fuzhu', element: 'science', family: 'water', rarity: 3, desc: '四個角的小白鹿，出現就下雨。答對時補回 2 張書頁，也讓墨水怪走慢一點。', td: { range: 140, rate: 0.9, dmg: 3, slow: 0.7, heal: 2, charge: 6 }, battle: H(18) }),
  };
  const LEGEND = {
    b3_xuanwu: up({ name: '小玄武', names: ['小玄武', '玄武', '北方玄武'], art: 'c_xuanwu', element: 'math', family: 'water', rarity: 4, bossOnly: true, bossFrom: '分數切切王', desc: '四靈之一，守護北方。打倒分數切切王才拿得到，一下打掉 4 格書皮盾，頭目戰的護盾特別大。', td: { range: 150, rate: 0.8, dmg: 8, slow: 0.5, guardBreak: 4, charge: 8 }, battle: S(26) }),
    b3_zhuque: up({ name: '小朱雀', names: ['小朱雀', '朱雀', '南方朱雀'], art: 'c_zhuque', element: 'chinese', family: 'sky', rarity: 4, bossOnly: true, bossFrom: '成語迷宮王', desc: '四靈之一，守護南方的火鳥。打倒成語迷宮王才拿得到，火球炸開打到一大群。', td: { range: 190, rate: 1.4, dmg: 18, splash: 80, charge: 7 }, battle: A(18) }),
    b3_fenrir: up({ name: '芬里爾寶寶', names: ['芬里爾寶寶', '月光芬里爾', '星空芬里爾'], art: 'c_fenrir', element: 'english', family: 'land', rarity: 4, bossOnly: true, bossFrom: '吵吵噪音王', desc: '北歐神話裡的狼寶寶。打倒吵吵噪音王才拿得到，撲上去連續打好多下。', td: { range: 170, rate: 0.25, dmg: 5, charge: 7 }, battle: { kind: 'attack', power: 7, hits: 3, text: '連打 7×3' } }),
    b3_pixiu: up({ name: '小貔貅', names: ['小貔貅', '招寶貔貅', '金光貔貅'], art: 'c_pixiu', element: 'social', family: 'land', rarity: 4, bossOnly: true, bossFrom: '撕地圖墨水王', desc: '吉祥的守護獸。打倒撕地圖墨水王才拿得到，把墨水怪推回去好大一段。', td: { range: 150, rate: 0.9, dmg: 6, knock: 40, charge: 8 }, battle: S(20) }),
    b3_bifang: up({ name: '小畢方', names: ['小畢方', '火羽畢方', '烈焰畢方'], art: 'c_bifang', element: 'science', family: 'sky', rarity: 4, bossOnly: true, bossFrom: '黑煙墨水王', desc: '山海經裡一隻腳、身上有火光的鶴。打倒黑煙墨水王才拿得到，火焰炸開打到一大群。', td: { range: 180, rate: 1.2, dmg: 15, splash: 90, charge: 7 }, battle: A(18) }),
  };

  // 卡加進 DK.CARDS；卡池用下面的「三年級以上才加」，這裡不直接放進去
  Object.assign(DK.CARDS, SUBJECT, MYTH, LEGEND);
  const POOL3 = Object.keys(SUBJECT).concat(Object.keys(MYTH));

  // ---------- 卡池：只有我的年級是三年級以上，神秘書頁才抽得到三年級的卡（3A） ----------
  const gradeOf = () => {
    try {
      const c = DK.Store && DK.Store.child ? DK.Store.child() : null;
      const my = DK.GradeXP && DK.GradeXP.myOf ? DK.GradeXP.myOf(c) : (c && c.settings && c.settings.grade) || '2a';
      return Number(String(my)[0]) || 2;
    } catch (e) { return 2; }
  };
  if (Array.isArray(DK.PACK_POOL) && !DK.PACK_POOL.g3) {
    let base = DK.PACK_POOL.filter((k) => !POOL3.includes(k));
    Object.defineProperty(DK, 'PACK_POOL', {
      configurable: true, enumerable: true,
      get() { const out = gradeOf() >= 3 ? base.concat(POOL3) : base.slice(); out.g3 = true; return out; },
      set(v) { base = Array.isArray(v) ? v.filter((k) => !POOL3.includes(k)) : v; },
    });
  }

  // ---------- 新墨水怪（招式包住 js/modes/td.js 的遊戲，不改 td.js） ----------
  const NEW_MON = {
    clipsnake: { hp: 24, speed: 38, size: 66, steal: 1, segs: 3 }, // 迴紋針蛇：分 3 節，每下最多打掉一節；閃電不受限制還更痛
    pinhog: { hp: 16, speed: 44, size: 54, steal: 1, pin: 110 }, // 圖釘刺蝟怪：旁邊 110 以內的塔打得比較慢；射得遠的打它更痛
    alarmclock: { hp: 14, speed: 36, size: 52, steal: 1, ring: 0.5 }, // 鬧鐘怪：走到一半鈴響變快；定身會把鬧鐘按掉
    puzzle: { hp: 14, speed: 42, size: 56, steal: 1, pieces: 4 }, // 拼圖怪：打破分成 4 片小拼圖；爆炸打它更痛
    puzzlet: { hp: 3, speed: 58, size: 30, steal: 1 }, // 小拼圖
    inkbat: { hp: 8, speed: 80, size: 48, steal: 1, fly: true }, // 墨水蝙蝠：不走地毯，忽上忽下地飛；天空的生物打它更痛
  };
  Object.assign(DK.MONSTER_INFO || (DK.MONSTER_INFO = {}), {
    clipsnake: { name: '迴紋針蛇', desc: '身體分好幾節，每打一下最多掉一節。閃電一次打得更多！', isNew: true },
    pinhog: { name: '圖釘刺蝟怪', desc: '背上有圖釘，靠近牠的生物會打得比較慢。射得遠的生物先在遠處打它！', isNew: true },
    alarmclock: { name: '鬧鐘怪', desc: '走到一半鈴響，突然變快！會定身的生物可以把鬧鐘按掉。', isNew: true },
    puzzle: { name: '拼圖怪', desc: '打破會分成 4 片小拼圖。爆炸一次打好幾片，打它也特別痛。', isNew: true },
    puzzlet: { name: '小拼圖', desc: '拼圖怪碎成的小片，血很少。' },
    inkbat: { name: '墨水蝙蝠', desc: '不走地毯，忽上忽下地飛過來！天空家族的生物打它特別痛。', isNew: true },
  });
  if (DK.Art && DK.Art.monster) { ['clipsnake', 'pinhog', 'alarmclock', 'puzzle', 'inkbat'].forEach((k) => { DK.Art.monster[k] = k; }); DK.Art.monster.puzzlet = 'puzzle'; }

  // 地毯路線（和 js/modes/td.js 一樣，給小拼圖出生位置和「走到一半」用）
  const PATH = [[-30, 140], [220, 140], [220, 390], [480, 390], [480, 150], [735, 150], [735, 410], [850, 420]];
  const FLY = { x1: -30, y1: 118, x2: 900, y2: 380 };
  const seg = []; let totalLen = 0;
  for (let i = 0; i < PATH.length - 1; i++) { const [x1, y1] = PATH[i], [x2, y2] = PATH[i + 1], len = Math.hypot(x2 - x1, y2 - y1); seg.push({ x1, y1, x2, y2, len, start: totalLen }); totalLen += len; }
  const posAt = (d) => { for (const s of seg) if (d <= s.start + s.len) { const t = (d - s.start) / s.len; return { x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t }; } const s = seg[seg.length - 1]; return { x: s.x2, y: s.y2 }; };

  let tdCard = null; // td 物件 → 卡（判斷天空家族）
  const cardOfTd = (td) => {
    if (!tdCard) { tdCard = new Map(); Object.values(DK.CARDS).forEach((c) => { if (c && c.td) tdCard.set(c.td, c); }); }
    return tdCard.get(td);
  };
  const patchGame = (proto) => {
    if (!proto || proto.g3) return;
    proto.g3 = true;
    const spawn0 = proto.spawn, damage0 = proto.damage, kill0 = proto.kill, update0 = proto.update, hitExtra0 = proto.hitExtra;
    proto.spawn = function (s) {
      const b = NEW_MON[s.type];
      if (!b) return spawn0.call(this, s);
      const hp = Math.round(b.hp * this.hpScale);
      const mon = { id: DK.uid(), type: s.type, hp, maxHp: hp, speed: b.speed * this.mode.speed, size: b.size, steal: b.steal, d: 0, x: -30, y: 140, slowT: 0, slowF: 1, wob: Math.random() * 6, hit: 0 };
      if (b.fly) { mon.fly = true; mon.bat = true; mon.fd = 0; mon.x = FLY.x1; mon.y = FLY.y1; }
      if (b.segs) mon.segs = b.segs;
      if (b.pin) { mon.pin = b.pin; mon.pinMsg = 0; }
      if (b.ring) mon.ringAt = b.ring * totalLen;
      if (b.pieces) mon.pieces = b.pieces;
      if (s.d) { mon.d = s.d; const p = posAt(s.d); mon.x = p.x; mon.y = p.y; }
      this.mons.push(mon);
      return mon;
    };
    proto.damage = function (mon, dmg, ignoreShield, td) {
      if (!mon || mon.dead) return damage0.call(this, mon, dmg, ignoreShield, td);
      let d = dmg;
      const card = td && cardOfTd(td);
      if (td && td.ramp) { const n = mon.rampN || 0; d *= 1 + Math.min(n, 4) * td.ramp; mon.rampN = n + 1; } // 小精衛：越打越痛（最多 ×2）
      if (mon.type === 'pinhog' && td && td.range >= 200) d *= 1.5;
      if ((mon.type === 'puzzle' || mon.type === 'puzzlet') && td && td.splash) d *= 1.5;
      if (mon.bat && card && card.family === 'sky') d *= 1.5;
      if (mon.segs) {
        const each = mon.maxHp / mon.segs, before = mon.hp;
        if (td && 'chain' in td) d *= 1.5; // 閃電（被打中的和跳過去的都算）
        else { const toNext = before - Math.floor((before - 0.001) / each) * each; d = Math.min(d, toNext); }
        damage0.call(this, mon, d, ignoreShield, td);
        if (!mon.dead && Math.ceil(mon.hp / each - 0.001) < Math.ceil(before / each - 0.001)) this.float(mon.x, mon.y - 44, '掉了一節！', '#6c757d');
        return;
      }
      return damage0.call(this, mon, d, ignoreShield, td);
    };
    proto.kill = function (mon) {
      const was = mon && mon.dead;
      const out = kill0.call(this, mon);
      if (mon && !was && mon.pieces) {
        for (let i = 0; i < mon.pieces; i++) this.spawn({ type: 'puzzlet', d: Math.max(1, mon.d - 6 - i * 16) });
        this.float(mon.x, mon.y - 40, '碎成小拼圖了！', '#5a3ec8');
      }
      return out;
    };
    proto.hitExtra = function (m, td, dmg) {
      const out = hitExtra0.call(this, m, td, dmg);
      if (m && !m.dead && td && td.stun && m.type === 'alarmclock') {
        if (m.rang && !m.quiet) { m.quiet = true; m.speed = m.speed / 2.2; this.float(m.x, m.y - 56, '鬧鐘按掉了！', '#c98a00'); }
        if (m.stunT > 0) m.stunT = Math.max(m.stunT, td.stun * 2);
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
        if (m.bat) m.y += Math.sin((m.fd || 0) / 42) * 34; // 忽上忽下
        if (m.ringAt && !m.rang && m.d >= m.ringAt) { m.rang = true; m.speed *= 2.2; this.float(m.x, m.y - 50, '鈴鈴鈴！變快了', '#ef476f'); }
        if (m.pin) {
          m.pinMsg -= t;
          this.towers.forEach((tw) => {
            if (tw.charge > 0 && Math.hypot(tw.x - m.x, tw.y - m.y) <= m.pin) {
              tw.cd += t * 0.6; // 打得比較慢（大約慢 4 成）
              if (m.pinMsg <= 0) { m.pinMsg = 3; this.float(tw.x, tw.y - 50, '被圖釘刺到，變慢了！', '#e07a9a'); }
            }
          });
        }
      }
      return out;
    };
  };
  if (DK.TD && DK.TD.start && !DK.TD.start.g3) {
    const start0 = DK.TD.start.bind(DK.TD);
    DK.TD.start = function (opts) { const g = start0(opts); if (g) patchGame(Object.getPrototypeOf(g)); return g; };
    DK.TD.start.g3 = true;
  }

  // ---------- 三年級墨水王 ----------
  const KING = {
    math: { reward: 'b3_xuanwu', name: '分數切切王', art: 'boss_fraction', hp: 90, weak: 'math', pattern: [{ atk: 7, say: '切書頁' }, { atk: 8, say: '分數飛刀' }, { atk: 4, shield: 10, say: '躲進披薩盒' }, { atk: 12, say: '切切大噴射', big: true }] },
    zh: { reward: 'b3_zhuque', name: '成語迷宮王', art: 'boss_idiom', hp: 70, weak: 'chinese', pattern: [{ atk: 7, say: '把成語拆散' }, { atk: 8, say: '石磚落下' }, { atk: 4, shield: 10, say: '躲進迷宮牆' }, { atk: 12, say: '迷宮大噴射', big: true }] },
    en: { reward: 'b3_fenrir', name: '吵吵噪音王', art: 'boss_noise', hp: 70, weak: 'english', pattern: [{ atk: 7, say: '大聲吵鬧' }, { atk: 8, say: '喇叭轟轟' }, { atk: 4, shield: 10, say: '戴上耳罩' }, { atk: 12, say: '噪音大噴射', big: true }] },
    so: { reward: 'b3_pixiu', name: '撕地圖墨水王', art: 'boss_maptear', hp: 70, weak: 'social', pattern: [{ atk: 7, say: '撕地圖' }, { atk: 8, say: '亂丟碎紙' }, { atk: 4, shield: 10, say: '躲進紙堆' }, { atk: 12, say: '碎紙大噴射', big: true }] },
    sc: { reward: 'b3_bifang', name: '黑煙墨水王', art: 'boss_smoke', hp: 70, weak: 'science', pattern: [{ atk: 7, say: '吐黑煙' }, { atk: 8, say: '煙圈飛飛' }, { atk: 4, shield: 10, say: '躲進煙霧' }, { atk: 12, say: '黑煙大噴射', big: true }] },
  };
  const HP_B = 20; // 三下的墨水王血多 20
  // 加在原本波次後面（第 3 關起），原本的怪不拿掉
  const MORE = {
    2: [{ wait: 4 }, { type: 'clipsnake', n: 2, gap: 4 }],
    3: [{ wait: 4 }, { type: 'inkbat', n: 4, gap: 1.6 }, { wait: 2 }, { type: 'puzzle', n: 2, gap: 3.5 }],
    4: [{ wait: 3 }, { type: 'pinhog', n: 2, gap: 3.5 }, { type: 'alarmclock', n: 2, gap: 3.5 }],
    5: [{ wait: 4 }, { type: 'clipsnake', n: 2, gap: 4 }, { type: 'inkbat', n: 4, gap: 1.6 }],
    6: [{ wait: 4 }, { type: 'puzzle', n: 3, gap: 3.5 }, { type: 'alarmclock', n: 2, gap: 3.5 }, { wait: 2 }, { type: 'pinhog', n: 2, gap: 3.5 }],
  };
  const BOSS = {};
  ['a', 'b'].forEach((l) => {
    Object.keys(KING).forEach((sub) => {
      const id = `g3${l}-${sub === 'zh' ? 'zh' : sub === 'en' ? 'en' : sub}`, mid = sub === 'math' ? `g3${l}-math` : id;
      const m = DK.MAPS[mid]; if (!m) return;
      const k = KING[sub], boss = { name: l === 'a' ? k.name : `巨大${k.name}`, art: k.art, hp: k.hp + (l === 'b' ? HP_B : 0), weak: k.weak, pattern: JSON.parse(JSON.stringify(k.pattern)) };
      if (l === 'b') boss.g3big = true;
      BOSS[mid] = { reward: k.reward, boss };
      m.stages.forEach((st, i) => {
        if (MORE[i] && st.waves) st.waves = st.waves.concat(JSON.parse(JSON.stringify(MORE[i])));
        if (st.kind === 'boss') {
          st.boss = JSON.parse(JSON.stringify(boss));
          st.name = boss.name;
          st.firstReward = k.reward; // 三上第一次打倒：送傳說卡；三下第一次打倒：同一張升 1 級（還沒有就送蛋）
        }
      });
    });
  });
  // 三下的墨水王：比較大、換顏色
  if (typeof document !== 'undefined' && !document.getElementById('g3Style')) {
    const st = document.createElement('style'); st.id = 'g3Style';
    st.textContent = '#screen-boss .boss-fig.g3-big img{scale:1.18;filter:hue-rotate(150deg) saturate(1.25) drop-shadow(0 6px 10px rgba(61,44,94,.35))}';
    (document.head || document.documentElement).appendChild(st);
  }
  if (DK.Boss && DK.Boss.start && !DK.Boss.start.g3) {
    const bstart0 = DK.Boss.start.bind(DK.Boss);
    DK.Boss.start = function (opts) {
      const out = bstart0(opts);
      try { const f = DK.$('#screen-boss .boss-fig'); if (f) f.classList.toggle('g3-big', !!(opts && opts.stage && opts.stage.boss && opts.stage.boss.g3big)); } catch (e) { /* 畫面沒有這個元素就不用 */ }
      return out;
    };
    DK.Boss.start.g3 = true;
  }

  // ---------- 三年級的圖：要用到才下載（6） ----------
  const Art = DK.Art;
  const TINT = { math: ['#8b6cff', '#f1ebff'], chinese: ['#e09b00', '#fff4d6'], english: ['#3a8fd0', '#e6f4ff'], life: ['#5aa03a', '#eefae4'], social: ['#d9823b', '#fdeedd'], science: ['#06a77d', '#e0f8f0'] };
  const MONS = ['clipsnake', 'pinhog', 'alarmclock', 'puzzle', 'inkbat'];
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
  if (Art && !Art.g3Wrapped) {
    const url0 = Art.url, has0 = Art.has, img0 = Art.img.bind(Art);
    Art.url = (k) => real[k] || (standUrl[k] || standKey[k] ? null : url0(k)) || standUrl[k] || (standKey[k] && url0(standKey[k]));
    Art.has = (k) => !!real[k] || has0(k) || !!standUrl[k] || !!standKey[k];
    Art.img = (k) => {
      if (realImg[k]) return realImg[k];
      if (standKey[k]) return img0(standKey[k]);
      if (standUrl[k]) { if (!standImg[k]) { standImg[k] = new Image(); standImg[k].src = standUrl[k]; } return standImg[k]; }
      return img0(k);
    };
    Art.g3Wrapped = true;
  }
  const wantArt = (c, sem) => (sem === '3a' || sem === '3b' ? ALL.slice() : CARD_IDS.filter((id) => c && c.cards && c.cards[id]).reduce((a, id) => a.concat(formsOf(id)), []));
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
  if (DK.UI && DK.UI.show && !DK.UI.show.g3Art) {
    const show = DK.UI.show;
    DK.UI.show = function () { const out = show.apply(this, arguments); checkArt(); return out; };
    Object.keys(show).forEach((k) => { DK.UI.show[k] = show[k]; });
    DK.UI.show.g3Art = true;
  }
  if (typeof setTimeout === 'function') setTimeout(checkArt, 0);
  DK.G3 = { SUBJECT: Object.keys(SUBJECT), MYTH: Object.keys(MYTH), LEGEND: Object.keys(LEGEND), POOL3, BOSS, MORE, NEW_MON, ART: ALL, wantArt, checkArt, artReal: real, gradeOf, patchGame };
})(window.DK);
