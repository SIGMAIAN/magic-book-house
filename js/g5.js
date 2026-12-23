// 五年級的卡、墨水王、墨水怪（2026-12-22 選 1A 2A 3A，2026-12-23 確認，mbh-v46）
// 1. 15 張五年級學科卡＋3 張神話閃耀卡：進神秘書頁的卡池，但只有「我的年級」是五年級以上的小孩抽得到
// 2. 5 張墨水王傳說卡：第一次打倒五上的墨水王就拿到（用升級點的規則，和四年級一樣）
// 3. 5 隻五年級墨水王：換掉五上、五下 5 張地圖第 8 關的名字、圖和招式；五下的比較大、換顏色、血比較多
// 4. 3 種新墨水怪（新招式）：加在五年級地圖第 3 關起原本的波次後面。招式寫在這個檔案（包住 js/modes/td.js 的遊戲）
//    蠟筆變色怪：每隔一陣子換顏色，換色的時候打不痛；有光環的生物放絕招打它更痛，還會讓它變回來
//    膠帶木乃伊怪：身上纏 3 圈膠帶，每打一下撕掉一圈，撕完才會受傷；連打的生物一次撕 2 圈，撕完打它更痛
//    粉筆灰雲怪：飄到塔旁邊時，那座塔射程變短一點；射得遠的生物打它更痛
// 5. 特別能力（選 1A 2A 3A）：
//    1A 小囚牛：放絕招的時候，旁邊的卡放的絕招變長 3 成（已經在放的也多 3 成）
//    2A 小鹿蜀：放絕招的時候，全場的墨水怪都走慢 3 成
//    3A 小獬豸（四年級的傳說卡）：現在也看得見隱形墨怪（在這個檔案補上，不改 js/g4.js）
// 數字比照現有同一類的卡。
// 6. 圖在 art/（768），77 張，要用到才下載：玩五上、五下時全部下載；其他學期只下載已經有的五年級卡。
//    還沒下載好的時候，卡先用圓圈字的暫代圖，墨水怪和墨水王先用原本的墨水怪圖。
(function (DK) {
  if (!DK || !DK.CARDS || !DK.MAPS) return;

  const aura = { range: 140, rate: 0.9, dmg: 2, aura: 1.25, auraR: 270, charge: 8 };
  const sniper = { range: 240, rate: 1.2, dmg: 14, charge: 7 };
  const healer = { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 };
  const single = { range: 160, rate: 0.55, dmg: 5, charge: 7 };
  const slower = { range: 140, rate: 0.8, dmg: 3, slow: 0.5, charge: 7 };
  const breaker = { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 };
  const knocker = { range: 150, rate: 0.9, dmg: 4, knock: 25, charge: 8 };
  const stunner = { range: 160, rate: 0.6, dmg: 4, stun: 1, charge: 7 };
  const bomber = { range: 150, rate: 1.0, dmg: 6, splash: 60, charge: 7 };
  const support = { kind: 'support', boost: 0.5, text: '下一張卡 +50%' };
  const A = (p) => ({ kind: 'attack', power: p, text: `攻擊 ${p}` });
  const H = (p) => ({ kind: 'heal', power: p, text: `補血 ${p}` });
  const S = (p) => ({ kind: 'shield', power: p, text: `護盾 ${p}` });
  const up = (o) => Object.assign({ grade: 'g5a' }, o); // 五上
  const dn = (o) => Object.assign({ grade: 'g5b' }, o); // 五下

  const SUBJECT = {
    // 國語
    zh5_axolotl: up({ name: '文言小蠑螈', names: ['文言小蠑螈', '書院蠑螈', '古文蠑螈仙'], art: 'c_axolotl', element: 'chinese', family: 'water', rarity: 1, desc: '慢慢讀古文，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { ...healer }, battle: H(14) }),
    zh5_silkworm: up({ name: '閱讀小蠶寶寶', names: ['閱讀小蠶寶寶', '吐絲蠶寶寶', '絲綢書蛾'], art: 'c_silkworm', element: 'chinese', family: 'land', rarity: 1, desc: '一邊讀書一邊吐絲，把墨水怪纏住，讓牠們走得好慢。', td: { ...slower }, battle: S(14) }),
    zh5_badger: dn({ name: '寓言小獾', names: ['寓言小獾', '故事獾', '寓言獾長老'], art: 'c_badger', element: 'chinese', family: 'land', rarity: 2, desc: '講一個寓言故事，打中的墨水怪聽呆了，被定住 1 秒。', td: { ...stunner }, battle: A(12) }),
    // 數學
    m5_urchin: up({ name: '多邊小海膽', names: ['多邊小海膽', '星角海膽', '水晶海膽王'], art: 'c_urchin', element: 'math', family: 'water', rarity: 1, desc: '多邊形的刺一起炸開，打到一群墨水怪。', td: { ...bomber }, battle: A(10) }),
    m5_guineapig: up({ name: '披薩小天竺鼠', names: ['披薩小天竺鼠', '切片天竺鼠', '披薩大廚天竺鼠'], art: 'c_guineapig', element: 'math', family: 'land', rarity: 1, desc: '把披薩切成一樣大的分數片，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { ...healer }, battle: H(14) }),
    m5_manatee: dn({ name: '體積小海牛', names: ['體積小海牛', '方塊海牛', '積木海牛王'], art: 'c_manatee', element: 'math', family: 'water', rarity: 2, desc: '用積木方塊撞過去，一下打掉 2 格書皮盾。', td: { ...breaker }, battle: S(16) }),
    // 英語
    en5_flamingo: up({ name: '派對小火烈鳥', names: ['派對小火烈鳥', '舞會火烈鳥', '嘉年華火烈鳥'], art: 'c_flamingo', element: 'english', family: 'water', rarity: 1, desc: '開一場英語派對，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { ...healer }, battle: H(14) }),
    en5_ostrich: up({ name: '比高高小鴕鳥', names: ['比高高小鴕鳥', '長腿鴕鳥', '疾風鴕鳥王'], art: 'c_ostrich', element: 'english', family: 'land', rarity: 2, desc: '站得最高看得最遠，從很遠的地方打中一隻墨水怪。', td: { ...sniper }, battle: A(13) }),
    en5_moose: dn({ name: '露營小麋鹿', names: ['露營小麋鹿', '森林麋鹿', '北國麋鹿王'], art: 'c_moose', element: 'english', family: 'land', rarity: 2, desc: '用大大的鹿角一頂，把墨水怪推回去一大段。', td: { range: 150, rate: 0.9, dmg: 5, knock: 35, charge: 8 }, battle: S(18) }),
    // 社會
    so5_armadillo: up({ name: '地球儀小犰狳', names: ['地球儀小犰狳', '五洲犰狳', '環球犰狳'], art: 'c_armadillo', element: 'social', family: 'land', rarity: 1, desc: '捲成一顆地球儀滾過去，一下打掉 2 格書皮盾。', td: { ...breaker }, battle: S(14) }),
    so5_windmillduck: up({ name: '風車小鴨', names: ['風車小鴨', '鬱金香鴨', '風車村鴨長'], art: 'c_windmillduck', element: 'social', family: 'water', rarity: 1, desc: '轉動小風車吹出大風，讓墨水怪走得好慢。', td: { ...slower }, battle: S(14) }),
    so5_seal: dn({ name: '燈塔小海豹', names: ['燈塔小海豹', '港口海豹', '海港守護海豹'], art: 'c_seal', element: 'social', family: 'water', rarity: 2, desc: '守著港口的燈塔，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { ...healer }, battle: H(16) }),
    // 自然
    sc5_flyingsquirrel: up({ name: '小飛鼠', names: ['小飛鼠', '月光飛鼠', '流星飛鼠'], art: 'c_flyingsquirrel', element: 'science', family: 'sky', rarity: 1, desc: '從樹上滑翔下來，穩穩打中一隻墨水怪。', td: { ...single }, battle: A(9) }),
    sc5_tanuki: dn({ name: '蘑菇小狸', names: ['蘑菇小狸', '孢子小狸', '森林菇王'], art: 'c_tanuki', element: 'science', family: 'land', rarity: 1, desc: '撒出蘑菇孢子，讓墨水怪走得好慢。', td: { ...slower }, battle: S(14) }),
    sc5_marmot: dn({ name: '礦石小土撥鼠', names: ['礦石小土撥鼠', '水晶土撥鼠', '寶石土撥鼠王'], art: 'c_marmot', element: 'science', family: 'land', rarity: 2, desc: '挖出會發光的礦石，牠充能的時候，旁邊的塔都打得更快。', td: { ...aura }, battle: { ...support } }),
  };
  // 神話閃耀卡（五年級開 3 張，從神秘書頁抽到）
  const MYTH = {
    my5_lushu: up({ name: '小鹿蜀', names: ['小鹿蜀', '歌聲鹿蜀', '虎紋鹿蜀王'], art: 'c_lushu', element: 'english', family: 'land', rarity: 3, desc: '山海經裡身上有虎紋、叫聲像唱歌的小馬。放絕招的時候，歌聲讓全場的墨水怪都走慢 3 成。', td: { range: 150, rate: 0.9, dmg: 3, slow: 0.7, slowAll: 0.7, charge: 8 }, battle: { ...support } }),
    my5_baku: up({ name: '小夢貘', names: ['小夢貘', '星夢貘', '月夢貘'], art: 'c_baku', element: 'chinese', family: 'myth', rarity: 3, desc: '會吃掉惡夢的貘。答對時補回 1 張書頁，也讓墨水怪走慢一點；看得見隱形墨怪。', td: { ...healer, seeGhost: true }, battle: H(16) }),
    my5_carbuncle: up({ name: '小卡邦克', names: ['小卡邦克', '紅寶卡邦克', '寶石卡邦克王'], art: 'c_carbuncle', element: 'science', family: 'myth', rarity: 3, desc: '額頭上有發光寶石的小動物。牠充能的時候，旁邊的塔都打得更快更多。', td: { range: 150, rate: 0.9, dmg: 3, aura: 1.3, auraR: 290, charge: 8 }, battle: { kind: 'support', boost: 0.6, text: '下一張卡 +60%' } }),
  };
  const LEGEND = {
    b5_qiuniu: up({ name: '小囚牛', names: ['小囚牛', '琴音囚牛', '天籟囚牛'], art: 'c_qiuniu', element: 'math', family: 'myth', rarity: 4, bossOnly: true, bossFrom: '獨眼墨水巨人', desc: '龍生九子裡最愛音樂的小龍。打倒獨眼墨水巨人才拿得到，牠充能的時候，旁邊的塔都打得更快；琴聲還讓旁邊的卡放的絕招變長 3 成。', td: { range: 150, rate: 0.9, dmg: 4, aura: 1.4, auraR: 300, lengthen: 1.3, charge: 8 }, battle: { kind: 'support', boost: 0.7, text: '下一張卡 +70%' } }),
    b5_luanbird: up({ name: '小鸞鳥', names: ['小鸞鳥', '五彩鸞鳥', '鸞鳳和鳴'], art: 'c_luanbird', element: 'chinese', family: 'sky', rarity: 4, bossOnly: true, bossFrom: '貪吃墨饕餮', desc: '山海經裡五彩羽毛、叫聲好聽的神鳥。打倒貪吃墨饕餮才拿得到，答對時補回 2 張書頁，也讓墨水怪走慢一點。', td: { range: 150, rate: 0.9, dmg: 3, slow: 0.6, heal: 2, charge: 7 }, battle: H(22) }),
    b5_hippocampus: up({ name: '小海馬駒', names: ['小海馬駒', '浪花海馬駒', '海神海馬駒'], art: 'c_hippocampus', element: 'english', family: 'water', rarity: 4, bossOnly: true, bossFrom: '書本魔像', desc: '希臘神話裡前面是小馬、後面是魚尾的神獸。打倒書本魔像才拿得到，捲起浪花旋風，打中旁邊所有的墨水怪。', td: { range: 150, rate: 1.0, dmg: 8, all: true, charge: 7 }, battle: A(18) }),
    b5_yinglong: up({ name: '小應龍', names: ['小應龍', '雲翼應龍', '治水應龍'], art: 'c_yinglong', element: 'social', family: 'sky', rarity: 4, bossOnly: true, bossFrom: '時光沙漏王', desc: '有翅膀、幫大禹治水的龍。打倒時光沙漏王才拿得到，打中後閃電再跳到旁邊 2 隻。', td: { range: 180, rate: 0.8, dmg: 9, chain: 2, charge: 7 }, battle: A(18) }),
    b5_zhulong: up({ name: '小燭龍', names: ['小燭龍', '燭光燭龍', '晝夜燭龍'], art: 'c_zhulong', element: 'science', family: 'myth', rarity: 4, bossOnly: true, bossFrom: '關燈墨水王', desc: '山海經裡睜眼是白天、閉眼是黑夜的紅色神龍。打倒關燈墨水王才拿得到，照出隱形墨怪；牠充能的時候，旁邊的塔都打得更快更多。', td: { range: 150, rate: 0.9, dmg: 4, aura: 1.4, auraR: 300, seeGhost: true, charge: 8 }, battle: { kind: 'support', boost: 0.7, text: '下一張卡 +70%' } }),
  };

  Object.assign(DK.CARDS, SUBJECT, MYTH, LEGEND);
  const POOL5 = Object.keys(SUBJECT).concat(Object.keys(MYTH));

  // 3A：小獬豸（四年級傳說卡）現在也看得見隱形墨怪
  const xz = DK.CARDS.b4_xiezhi;
  if (xz && xz.td && !xz.td.seeGhost) {
    xz.td = Object.assign({}, xz.td, { seeGhost: true });
    xz.desc = '分得清對錯的獨角神獸。打倒迷宮牛才拿得到，用角把墨水怪推回去好大一段，也看得見隱形墨怪。';
  }

  // ---------- 卡池：只有我的年級是五年級以上，神秘書頁才抽得到五年級的卡 ----------
  const gradeOf = () => {
    if (DK.G4 && DK.G4.gradeOf) return DK.G4.gradeOf();
    if (DK.G3 && DK.G3.gradeOf) return DK.G3.gradeOf();
    try {
      const c = DK.Store && DK.Store.child ? DK.Store.child() : null;
      const my = DK.GradeXP && DK.GradeXP.myOf ? DK.GradeXP.myOf(c) : (c && c.settings && c.settings.grade) || '2a';
      return Number(String(my)[0]) || 2;
    } catch (e) { return 2; }
  };
  if (Array.isArray(DK.PACK_POOL) && !DK.PACK_POOL.g5) {
    const desc = Object.getOwnPropertyDescriptor(DK, 'PACK_POOL');
    let plain = desc && !desc.get ? DK.PACK_POOL.filter((k) => !POOL5.includes(k)) : null;
    const raw = () => (desc && desc.get ? desc.get.call(DK) : plain);
    Object.defineProperty(DK, 'PACK_POOL', {
      configurable: true, enumerable: true,
      get() {
        const r = raw(), base = r.filter((k) => !POOL5.includes(k)), out = gradeOf() >= 5 ? base.concat(POOL5) : base;
        if (r.g3) out.g3 = true; if (r.g4) out.g4 = true; out.g5 = true; return out;
      },
      set(v) { if (desc && desc.set) desc.set.call(DK, v); else plain = Array.isArray(v) ? v.filter((k) => !POOL5.includes(k)) : v; },
    });
  }

  // ---------- 新墨水怪（招式包住 js/modes/td.js 的遊戲，不改 td.js） ----------
  const NEW_MON = {
    crayonshift: { hp: 20, speed: 38, size: 58, steal: 1, shiftEvery: 5, shiftFor: 1.5, shiftDmg: 0.2 }, // 蠟筆變色怪：每 5 秒換色 1.5 秒，換色時只受 2 成傷害
    tapemummy: { hp: 22, speed: 34, size: 60, steal: 1, tape: 3 }, // 膠帶木乃伊怪：3 圈膠帶，每下撕一圈（不受傷）；連打一次撕 2 圈
    chalkcloud: { hp: 16, speed: 40, size: 58, steal: 1, dust: 100, dustRange: 0.8 }, // 粉筆灰雲怪：100 以內的塔射程變成 8 成
  };
  const isRapid = (td) => !!td && td.rate <= 0.3;
  const isFar = (td) => !!td && (td.r0 || td.range) >= 200;
  const WEAK = { crayonshift: (td) => !!td.aura, tapemummy: isRapid, chalkcloud: isFar };
  Object.assign(DK.MONSTER_INFO || (DK.MONSTER_INFO = {}), {
    crayonshift: { name: '蠟筆變色怪', desc: '每隔一陣子換顏色，換色的時候打不痛！有光環的生物放絕招打它特別痛，還能讓它變回來。', isNew: true },
    tapemummy: { name: '膠帶木乃伊怪', desc: '身上纏了 3 圈膠帶，每打一下撕掉一圈，撕完才會受傷。連打的生物一次撕 2 圈，撕完打它也特別痛。', isNew: true },
    chalkcloud: { name: '粉筆灰雲怪', desc: '飄到塔旁邊時，粉筆灰讓那座塔射程變短一點。射得遠的生物打它特別痛。', isNew: true },
  });
  if (DK.Art && DK.Art.monster) Object.keys(NEW_MON).forEach((k) => { DK.Art.monster[k] = k; });

  // mbh-v41 新玩法：路線每關不同，跟著 js/modes/td.js 這關抽到的路線走
  const RT = () => DK.TD.route;
  const posAt = (d) => RT().posAt(d);
  const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) <= r;

  const patchGame = (proto) => {
    if (!proto || proto.g5) return;
    proto.g5 = true;
    const spawn0 = proto.spawn, damage0 = proto.damage, update0 = proto.update, mkTower0 = proto.mkTower;
    proto.spawn = function (s) {
      const b = NEW_MON[s.type];
      if (!b) return spawn0.call(this, s);
      const hp = Math.round(b.hp * this.hpScale);
      const mon = { id: DK.uid(), type: s.type, hp, maxHp: hp, speed: b.speed * this.mode.speed, size: b.size, steal: b.steal, d: 0, x: -30, y: 140, slowT: 0, slowF: 1, wob: Math.random() * 6, hit: 0 };
      if (b.shiftEvery) { mon.shiftCd = b.shiftEvery * 0.6; mon.shiftT = 0; }
      if (b.tape) mon.tape = b.tape;
      if (b.dust) mon.dustMsg = 0;
      if (s.d) { mon.d = s.d; const p = posAt(s.d); mon.x = p.x; mon.y = p.y; }
      this.mons.push(mon);
      return mon;
    };
    // 每座塔用自己的一份技能數字，粉筆灰雲怪才能只讓旁邊那座塔的射程變短
    proto.mkTower = function (cardId, slot) {
      const tw = mkTower0.call(this, cardId, slot);
      if (tw && tw.card && tw.card.td) {
        tw.card = Object.assign({}, tw.card, { td: Object.assign({}, tw.card.td, { r0: tw.card.td.range }) });
        if (tw.ntd) tw.ntd.r0 = tw.ntd.range;
      }
      return tw;
    };
    proto.damage = function (mon, dmg, ignoreShield, td) {
      if (mon && !mon.dead && NEW_MON[mon.type]) {
        if (mon.type === 'tapemummy' && mon.tape > 0) { // 膠帶還沒撕完：這一下只撕膠帶
          mon.tape = Math.max(0, mon.tape - (isRapid(td) ? 2 : 1)); mon.hit = 0.12;
          this.float(mon.x, mon.y - 44, mon.tape ? '撕掉一圈膠帶！' : '膠帶撕光了！', '#b08a4a');
          return;
        }
        if (td && WEAK[mon.type](td)) dmg *= 1.5;
        if (mon.type === 'crayonshift' && mon.shiftT > 0) {
          if (td && td.aura) { mon.shiftT = 0; mon.shiftCd = NEW_MON.crayonshift.shiftEvery; this.float(mon.x, mon.y - 50, '被光環照回原來的顏色！', '#e09b00'); }
          else { dmg *= NEW_MON.crayonshift.shiftDmg; if (!mon.shiftMsg) { mon.shiftMsg = 1; this.float(mon.x, mon.y - 50, '換顏色了，打不痛！', '#8b6cff'); } }
        }
      }
      return damage0.call(this, mon, dmg, ignoreShield, td);
    };
    proto.update = function (dt) {
      const live = !this.over && !this.paused && this.phase !== 'place';
      const sc = DK.Ask && DK.Ask.isOpen && DK.Ask.isOpen() ? this.mode.pauseWhileAnswer : 1;
      if (live && sc) {
        const t = dt * sc, towers = this.towers || [];
        // 哪些卡剛剛開始放絕招（充能變多了）
        const started = towers.filter((tw) => tw.charge > 0 && tw.charge > (tw.g5c || 0) + 1e-6);
        started.forEach((tw) => { tw.g5ext = false; });
        // 1A 小囚牛：琴聲讓旁邊的卡放的絕招變長
        const lens = towers.filter((a) => a.card.td.lengthen && a.charge > 0);
        const stretch = (tw, by) => {
          if (tw.g5ext || tw.card.td.lengthen) return;
          tw.g5ext = true; tw.charge *= by; tw.chargeMax = Math.max(tw.chargeMax || 0, tw.charge);
          this.float(tw.x, tw.y - 50, '琴聲讓絕招變長了！', '#e09b00');
        };
        started.forEach((tw) => { const a = lens.find((q) => q !== tw && near(q, tw, q.card.td.auraR || 0)); if (a) stretch(tw, a.card.td.lengthen); });
        started.filter((a) => a.card.td.lengthen).forEach((a) => towers.forEach((tw) => { if (tw !== a && tw.charge > 0 && near(a, tw, a.card.td.auraR || 0)) stretch(tw, a.card.td.lengthen); }));
        // 2A 小鹿蜀：放絕招的時候全場墨水怪走慢
        const singer = towers.filter((a) => a.card.td.slowAll && a.charge > 0);
        started.filter((a) => a.card.td.slowAll).forEach((a) => { this.float(a.x, a.y - 50, '歌聲讓墨水怪都變慢了！', '#06a77d'); });
        if (singer.length) {
          const f = Math.min(...singer.map((a) => a.card.td.slowAll));
          for (const m of this.mons) { if (m.dead) continue; m.slowF = Math.min(m.slowF || 1, f); m.slowT = Math.max(m.slowT || 0, 0.15); }
        }
        // 粉筆灰雲怪：旁邊的塔射程變短
        const clouds = this.mons.filter((m) => !m.dead && m.type === 'chalkcloud');
        for (const tw of towers) {
          const c = clouds.find((m) => near(m, tw, NEW_MON.chalkcloud.dust));
          const k = c ? NEW_MON.chalkcloud.dustRange : 1;
          if (tw.card.td.r0) tw.card.td.range = tw.card.td.r0 * k;
          if (tw.ntd && tw.ntd.r0) tw.ntd.range = tw.ntd.r0 * k;
          if (c) { c.dustMsg -= t; if (c.dustMsg <= 0) { c.dustMsg = 3; this.float(tw.x, tw.y - 50, '粉筆灰，看不清楚！', '#7a7a9a'); } }
        }
        // 蠟筆變色怪：每隔一陣子換顏色
        for (const m of this.mons) {
          if (m.dead || m.type !== 'crayonshift') continue;
          const b = NEW_MON.crayonshift;
          if (m.shiftT > 0) { m.shiftT -= t; if (m.shiftT <= 0) { m.shiftT = 0; m.shiftCd = b.shiftEvery; } }
          else { m.shiftCd -= t; if (m.shiftCd <= 0 && !(m.stunT > 0)) { m.shiftT = b.shiftFor; m.shiftMsg = 0; this.float(m.x, m.y - 50, '變顏色了！', '#8b6cff'); } }
        }
      }
      const out = update0.call(this, dt);
      for (const tw of this.towers || []) tw.g5c = tw.charge;
      return out;
    };
  };
  if (DK.TD && DK.TD.start && !DK.TD.start.g5) {
    const start0 = DK.TD.start.bind(DK.TD);
    DK.TD.start = function (opts) { const g = start0(opts); if (g) patchGame(Object.getPrototypeOf(g)); return g; };
    DK.TD.start.g5 = true;
  }

  // ---------- 五年級墨水王（只換名字、圖、招式） ----------
  const KING = {
    math: { reward: 'b5_qiuniu', name: '獨眼墨水巨人', art: 'boss_cyclops', hp: 90, weak: 'math', pattern: [{ atk: 7, say: '大眼睛瞪一下' }, { atk: 8, say: '尺子大棒槌' }, { atk: 4, shield: 10, say: '閉上眼睛躲起來' }, { atk: 12, say: '獨眼大光束', big: true }] },
    zh: { reward: 'b5_luanbird', name: '貪吃墨饕餮', art: 'boss_taotie', hp: 70, weak: 'chinese', pattern: [{ atk: 7, say: '大口吞字' }, { atk: 8, say: '墨水亂噴' }, { atk: 4, shield: 10, say: '縮進大肚子' }, { atk: 12, say: '饕餮大吸氣', big: true }] },
    en: { reward: 'b5_hippocampus', name: '書本魔像', art: 'boss_golem', hp: 70, weak: 'english', pattern: [{ atk: 7, say: '書本拳頭' }, { atk: 8, say: '書頁飛飛' }, { atk: 4, shield: 10, say: '疊成書牆' }, { atk: 12, say: '魔像大重拳', big: true }] },
    so: { reward: 'b5_yinglong', name: '時光沙漏王', art: 'boss_hourglass', hp: 70, weak: 'social', pattern: [{ atk: 7, say: '沙子流流' }, { atk: 8, say: '時間倒轉' }, { atk: 4, shield: 10, say: '躲進沙漏' }, { atk: 12, say: '時光大沙暴', big: true }] },
    sc: { reward: 'b5_zhulong', name: '關燈墨水王', art: 'boss_lightsout', hp: 70, weak: 'science', pattern: [{ atk: 7, say: '啪！關燈' }, { atk: 8, say: '黑暗撲過來' }, { atk: 4, shield: 10, say: '躲進黑暗' }, { atk: 12, say: '全部關燈大噴射', big: true }] },
  };
  const HP_B = 20; // 五下的墨水王血多 20
  const MORE = {
    2: [{ wait: 4 }, { type: 'tapemummy', n: 2, gap: 3.5 }],
    3: [{ wait: 4 }, { type: 'crayonshift', n: 2, gap: 4 }],
    4: [{ wait: 3 }, { type: 'chalkcloud', n: 2, gap: 3.5 }, { type: 'tapemummy', n: 2, gap: 3.5 }],
    5: [{ wait: 4 }, { type: 'crayonshift', n: 2, gap: 4 }, { type: 'chalkcloud', n: 2, gap: 3.5 }],
    6: [{ wait: 4 }, { type: 'tapemummy', n: 2, gap: 3.5 }, { type: 'crayonshift', n: 2, gap: 4 }, { wait: 2 }, { type: 'chalkcloud', n: 2, gap: 3.5 }],
  };
  const BOSS = {};
  ['a', 'b'].forEach((l) => {
    Object.keys(KING).forEach((sub) => {
      const mid = `g5${l}-${sub}`, m = DK.MAPS[mid]; if (!m) return;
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

  // ---------- 五年級的圖：要用到才下載 ----------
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
  if (Art && !Art.g5Wrapped) {
    const url0 = Art.url, has0 = Art.has, img0 = Art.img.bind(Art);
    Art.url = (k) => real[k] || (standUrl[k] || standKey[k] ? null : url0(k)) || standUrl[k] || (standKey[k] && url0(standKey[k]));
    Art.has = (k) => !!real[k] || has0(k) || !!standUrl[k] || !!standKey[k];
    Art.img = (k) => {
      if (realImg[k]) return realImg[k];
      if (standKey[k]) return img0(standKey[k]);
      if (standUrl[k]) { if (!standImg[k]) { standImg[k] = new Image(); standImg[k].src = standUrl[k]; } return standImg[k]; }
      return img0(k);
    };
    Art.g5Wrapped = true;
  }
  const wantArt = (c, sem) => (sem === '5a' || sem === '5b' ? ALL.slice() : CARD_IDS.filter((id) => c && c.cards && c.cards[id]).reduce((a, id) => a.concat(formsOf(id)), []));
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
  if (DK.UI && DK.UI.show && !DK.UI.show.g5Art) {
    const show = DK.UI.show;
    DK.UI.show = function () { const out = show.apply(this, arguments); checkArt(); return out; };
    Object.keys(show).forEach((k) => { DK.UI.show[k] = show[k]; });
    DK.UI.show.g5Art = true;
  }
  if (typeof setTimeout === 'function') setTimeout(checkArt, 0);
  DK.G5 = { SUBJECT: Object.keys(SUBJECT), MYTH: Object.keys(MYTH), LEGEND: Object.keys(LEGEND), POOL5, BOSS, MORE, NEW_MON, ART: ALL, wantArt, checkArt, artReal: real, gradeOf, patchGame };
})(window.DK);
