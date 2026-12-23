// 六年級的卡、墨水王、墨水怪（2026-12-23 選 1A 2A 3A 4A，2026-12-24 確認，mbh-v48）
// 1. 15 張六年級學科卡＋3 張神話閃耀卡：進神秘書頁的卡池，但只有「我的年級」是六年級的小孩抽得到
// 2. 5 張墨水王傳說卡：第一次打倒六上或六下的墨水王就拿到（用升級點的規則，和四、五年級一樣）
// 3. 5 隻六年級墨水王：換掉六上、六下 5 張地圖第 8 關的名字、圖和招式；六下的比較大、換顏色、血多 20
//    4A：颱風墨水王、迷糊日記王跟三到五年級一樣，只換名字、圖和招式名，沒有新招（不改 js/modes/boss.js）
// 4. 3 種新墨水怪（新招式）：加在六年級地圖第 3 關起原本的波次後面。招式寫在這個檔案（包住 js/modes/td.js 的遊戲）
//    磁鐵墨水怪：從它旁邊飛過的攻擊會被吸過去，只打出一半；爆炸和旋風不會被吸，打它還多 1.5 倍
//    剪刀怪（2A）：走到路的 3/4 剪掉 1 張書頁，只剪一次、走到終點不再扣；路上被定身過，剪刀就剪不成
//    墨水分身怪（1A）：第一次被打中，旁邊多一隻假的分身；分身血很少，走到終點不扣書頁
// 5. 時光小樹懶（3A）：借用五年級小鹿蜀的「全場變慢」（js/g5.js 的 slowAll），放絕招的時候全場墨水怪走慢 3 成
// 數字比照現有同一類的卡；技能都用現有的，v43 的特效（js/fx.js）自動跟著有。
// 6. 圖在 art/（768），77 張，要用到才下載：玩六上、六下時全部下載；其他學期只下載已經有的六年級卡。
//    還沒下載好的時候，卡先用圓圈字的暫代圖，墨水怪和墨水王先用原本的墨水怪圖。
(function (DK) {
  if (!DK || !DK.CARDS || !DK.MAPS) return;

  const aura = { range: 140, rate: 0.9, dmg: 2, aura: 1.25, auraR: 270, charge: 8 };
  const sniper = { range: 240, rate: 1.2, dmg: 14, charge: 7 };
  const healer = { range: 140, rate: 0.9, dmg: 2, slow: 0.7, heal: 1, charge: 6 };
  const rapid = { range: 140, rate: 0.22, dmg: 2, charge: 7 };
  const slower = { range: 140, rate: 0.8, dmg: 3, slow: 0.5, charge: 7 };
  const breaker = { range: 120, rate: 0.6, dmg: 2, slow: 0.4, charge: 9, guardBreak: 2 };
  const chainer = { range: 170, rate: 0.8, dmg: 6, chain: 2, charge: 7 };
  const whirl = { range: 150, rate: 1.0, dmg: 7, all: true, charge: 7 };
  const bomber = { range: 150, rate: 1.0, dmg: 7, splash: 65, charge: 7 };
  const support = { kind: 'support', boost: 0.5, text: '下一張卡 +50%' };
  const A = (p) => ({ kind: 'attack', power: p, text: `攻擊 ${p}` });
  const H = (p) => ({ kind: 'heal', power: p, text: `補血 ${p}` });
  const S = (p) => ({ kind: 'shield', power: p, text: `護盾 ${p}` });
  const R = (p, n) => ({ kind: 'attack', power: p, hits: n, text: `連打 ${p}×${n}` });
  const up = (o) => Object.assign({ grade: 'g6a' }, o); // 六上
  const dn = (o) => Object.assign({ grade: 'g6b' }, o); // 六下

  const SUBJECT = {
    // 國語
    zh6_egret: up({ name: '古詩小白鷺', names: ['古詩小白鷺', '青天白鷺', '一行白鷺'], art: 'c_egret', element: 'chinese', family: 'water', rarity: 2, desc: '念著「一行白鷺上青天」，從很遠的地方打中一隻墨水怪。', td: { ...sniper }, battle: A(13) }),
    zh6_buffalo: up({ name: '硯台小水牛', names: ['硯台小水牛', '墨田水牛', '書田水牛王'], art: 'c_buffalo', element: 'chinese', family: 'land', rarity: 2, desc: '背著硯台用力一頂，一下打掉 2 格書皮盾。', td: { ...breaker }, battle: S(16) }),
    zh6_goose: dn({ name: '書信小鴻雁', names: ['書信小鴻雁', '傳書鴻雁', '萬里鴻雁'], art: 'c_goose', element: 'chinese', family: 'sky', rarity: 3, desc: '幫人送信的鴻雁，打中後閃電再跳到旁邊 2 隻。', td: { ...chainer, dmg: 7 }, battle: A(12) }),
    // 數學
    m6_cheetah: up({ name: '速率小獵豹', names: ['速率小獵豹', '疾風獵豹', '閃電獵豹王'], art: 'c_cheetah', element: 'math', family: 'land', rarity: 2, desc: '算好速率衝過去，連續抓好多下。', td: { ...rapid }, battle: R(4, 3) }),
    m6_yak: up({ name: '比例小犛牛', names: ['比例小犛牛', '天平犛牛', '雪山犛牛王'], art: 'c_yak', element: 'math', family: 'land', rarity: 1, desc: '甩出長長的毛，讓墨水怪走得好慢。', td: { ...slower }, battle: S(14) }),
    m6_stork: dn({ name: '圓規小鸛鳥', names: ['圓規小鸛鳥', '圓舞鸛鳥', '天圓鸛鳥王'], art: 'c_stork', element: 'math', family: 'sky', rarity: 3, desc: '像圓規一樣轉一個大圓圈，捲起旋風打中旁邊所有的墨水怪。', td: { ...whirl }, battle: A(12) }),
    // 英語
    en6_koala: up({ name: '日記小無尾熊', names: ['日記小無尾熊', '週記無尾熊', '回憶無尾熊'], art: 'c_koala', element: 'english', family: 'land', rarity: 1, desc: '用英語寫日記，答對時補回 1 張書頁，也讓墨水怪走慢一點。', td: { ...healer }, battle: H(14) }),
    en6_lemur: up({ name: '電影小狐猴', names: ['電影小狐猴', '放映狐猴', '星光狐猴'], art: 'c_lemur', element: 'english', family: 'land', rarity: 2, desc: '打開放映機的光，打中後閃電再跳到旁邊 2 隻。', td: { ...chainer }, battle: A(11) }),
    en6_pelican: dn({ name: '護照小鵜鶘', names: ['護照小鵜鶘', '旅行鵜鶘', '環球鵜鶘'], art: 'c_pelican', element: 'english', family: 'water', rarity: 3, desc: '大嘴巴裝滿行李丟下去，炸開打到一群墨水怪。', td: { ...bomber }, battle: A(12) }),
    // 社會
    so6_camel: up({ name: '綠洲小駱駝', names: ['綠洲小駱駝', '絲路駱駝', '沙漠駱駝王'], art: 'c_camel', element: 'social', family: 'land', rarity: 2, desc: '帶來綠洲的水，牠充能的時候，旁邊的塔都打得更快。', td: { ...aura }, battle: { ...support } }),
    so6_sloth: dn({ name: '時光小樹懶', names: ['時光小樹懶', '歷史樹懶', '千年樹懶長老'], art: 'c_sloth', element: 'social', family: 'land', rarity: 3, desc: '慢慢讀歷史的樹懶。放絕招的時候，讓時間變慢，全場的墨水怪都走慢 3 成。', td: { range: 150, rate: 0.9, dmg: 3, slow: 0.7, slowAll: 0.7, charge: 8 }, battle: { ...support } }),
    so6_scarab: dn({ name: '沙丘聖甲蟲', names: ['沙丘聖甲蟲', '金字塔聖甲蟲', '太陽聖甲蟲'], art: 'c_scarab', element: 'social', family: 'land', rarity: 3, desc: '推著沙球轉圈圈，捲起沙子旋風打中旁邊所有的墨水怪。', td: { ...whirl }, battle: A(12) }),
    // 自然
    sc6_eel: up({ name: '電光小鰻', names: ['電光小鰻', '雷電鰻', '閃電鰻王'], art: 'c_eel', element: 'science', family: 'water', rarity: 2, desc: '身上會放電，打中後閃電再跳到旁邊 2 隻。', td: { ...chainer }, battle: A(11) }),
    sc6_lizard: dn({ name: '熔岩小蜥蜴', names: ['熔岩小蜥蜴', '火山蜥蜴', '烈焰蜥蜴王'], art: 'c_lizard', element: 'science', family: 'land', rarity: 3, desc: '吐出一顆熔岩球，炸開打到一群墨水怪。', td: { ...bomber }, battle: A(12) }),
    sc6_dinosaur: dn({ name: '蛋殼小恐龍', names: ['蛋殼小恐龍', '化石恐龍', '遠古暴龍王'], art: 'c_dinosaur', element: 'science', family: 'land', rarity: 3, desc: '打得很慢，可是一發超痛，專打跑最前面的墨水怪。', td: { range: 190, rate: 1.6, dmg: 24, charge: 7 }, battle: A(15) }),
  };
  // 神話閃耀卡（六年級開 3 張，從神秘書頁抽到）
  const MYTH = {
    my6_nessie: up({ name: '尼斯小水怪', names: ['尼斯小水怪', '尼斯湖水怪', '湖中長頸龍'], art: 'c_nessie', element: 'social', family: 'water', rarity: 3, desc: '蘇格蘭湖裡長脖子的水怪。用長脖子一甩，把墨水怪推回去好大一段。', td: { range: 150, rate: 0.9, dmg: 6, knock: 40, charge: 8 }, battle: S(18) }),
    my6_yeti: up({ name: '雪怪寶寶', names: ['雪怪寶寶', '雪山雪怪', '雪峰雪怪王'], art: 'c_yeti', element: 'science', family: 'land', rarity: 3, desc: '雪山上毛茸茸的大雪怪。吹出冷冷的雪，讓墨水怪走得好慢好慢。', td: { range: 150, rate: 0.7, dmg: 2, slow: 0.5, charge: 8 }, battle: S(18) }),
    my6_komainu: up({ name: '小狛犬', names: ['小狛犬', '守護狛犬', '守門狛犬王'], art: 'c_komainu', element: 'math', family: 'land', rarity: 3, desc: '日本神社門口成對守門的獅子狗。一下打掉 3 格書皮盾，也讓墨水怪走慢一點。', td: { range: 130, rate: 0.7, dmg: 4, slow: 0.5, charge: 8, guardBreak: 3 }, battle: S(18) }),
  };
  const LEGEND = {
    b6_suanni: up({ name: '小狻猊', names: ['小狻猊', '祥雲狻猊', '香爐狻猊'], art: 'c_suanni', element: 'math', family: 'land', rarity: 4, bossOnly: true, bossFrom: '圓圓陀螺王', desc: '龍生九子之一，像小獅子、愛坐在香爐上。打倒圓圓陀螺王才拿得到，吐出圓圓的煙圈，打到一群墨水怪，也讓牠們走得好慢。', td: { range: 160, rate: 0.9, dmg: 6, slow: 0.45, splash: 70, charge: 8 }, battle: S(22) }),
    b6_ninetail: up({ name: '小九尾狐', names: ['小九尾狐', '青丘狐', '九尾天狐'], art: 'c_ninetail', element: 'chinese', family: 'myth', rarity: 4, bossOnly: true, bossFrom: '古卷蛀書王', desc: '山海經青丘的九尾狐，溫和的白狐寶寶。打倒古卷蛀書王才拿得到，九條尾巴輪流打，連續打好多下。', td: { range: 170, rate: 0.2, dmg: 4, charge: 7 }, battle: R(5, 4) }),
    b6_cerberus: up({ name: '小刻耳柏洛斯', names: ['小刻耳柏洛斯', '三頭守門犬', '星門守護犬'], art: 'c_cerberus', element: 'english', family: 'land', rarity: 4, bossOnly: true, bossFrom: '迷糊日記王', desc: '希臘神話的三頭狗，三個頭都很可愛。打倒迷糊日記王才拿得到，三個頭輪流顧門，把墨水怪推回去好大一段。', td: { range: 150, rate: 0.9, dmg: 7, knock: 45, charge: 8 }, battle: S(22) }),
    b6_simurgh: up({ name: '小西摩格', names: ['小西摩格', '智慧西摩格', '萬鳥西摩格'], art: 'c_simurgh', element: 'social', family: 'sky', rarity: 4, bossOnly: true, bossFrom: '金幣海盜王', desc: '波斯神話裡很有智慧的大鳥。打倒金幣海盜王才拿得到，牠充能的時候，旁邊的塔都打得更快更多。', td: { range: 150, rate: 0.9, dmg: 4, aura: 1.4, auraR: 300, charge: 8 }, battle: { kind: 'support', boost: 0.7, text: '下一張卡 +70%' } }),
    b6_raiju: up({ name: '小雷獸', names: ['小雷獸', '雷光雷獸', '雷雲雷獸'], art: 'c_raiju', element: 'science', family: 'myth', rarity: 4, bossOnly: true, bossFrom: '颱風墨水王', desc: '日本傳說裡跟著雷電跑的小動物。打倒颱風墨水王才拿得到，打中後閃電再跳到旁邊 3 隻。', td: { range: 180, rate: 0.8, dmg: 10, chain: 3, charge: 7 }, battle: A(18) }),
  };

  Object.assign(DK.CARDS, SUBJECT, MYTH, LEGEND);
  const POOL6 = Object.keys(SUBJECT).concat(Object.keys(MYTH));

  // ---------- 卡池：只有我的年級是六年級，神秘書頁才抽得到六年級的卡 ----------
  const gradeOf = () => {
    if (DK.G5 && DK.G5.gradeOf) return DK.G5.gradeOf();
    if (DK.G4 && DK.G4.gradeOf) return DK.G4.gradeOf();
    try {
      const c = DK.Store && DK.Store.child ? DK.Store.child() : null;
      const my = DK.GradeXP && DK.GradeXP.myOf ? DK.GradeXP.myOf(c) : (c && c.settings && c.settings.grade) || '2a';
      return Number(String(my)[0]) || 2;
    } catch (e) { return 2; }
  };
  if (Array.isArray(DK.PACK_POOL) && !DK.PACK_POOL.g6) {
    const desc = Object.getOwnPropertyDescriptor(DK, 'PACK_POOL');
    let plain = desc && !desc.get ? DK.PACK_POOL.filter((k) => !POOL6.includes(k)) : null;
    const raw = () => (desc && desc.get ? desc.get.call(DK) : plain);
    Object.defineProperty(DK, 'PACK_POOL', {
      configurable: true, enumerable: true,
      get() {
        const r = raw(), base = r.filter((k) => !POOL6.includes(k)), out = gradeOf() >= 6 ? base.concat(POOL6) : base;
        if (r.g3) out.g3 = true; if (r.g4) out.g4 = true; if (r.g5) out.g5 = true; out.g6 = true; return out;
      },
      set(v) { if (desc && desc.set) desc.set.call(DK, v); else plain = Array.isArray(v) ? v.filter((k) => !POOL6.includes(k)) : v; },
    });
  }

  // ---------- 新墨水怪（招式包住 js/modes/td.js 的遊戲，不改 td.js） ----------
  const NEW_MON = {
    magnetink: { hp: 22, speed: 36, size: 60, steal: 1, magnet: 90, magnetDmg: 0.5 }, // 磁鐵墨水怪：90 以內飛過的攻擊被吸過去，只打出一半
    scissors: { hp: 16, speed: 46, size: 54, steal: 0, cutAt: 0.75 }, // 剪刀怪：走到 3/4 剪 1 頁（只剪一次，終點不再扣）
    inkclone: { hp: 18, speed: 40, size: 56, steal: 1, clone: true }, // 墨水分身怪：第一次被打中分出假的分身
    inkclonefake: { hp: 3, speed: 40, size: 50, steal: 0, fake: true }, // 假的分身：血很少，終點不扣書頁
  };
  const MAG_WEAK = 1.5; // 爆炸、旋風打磁鐵墨水怪多 1.5 倍
  const CLONE_WEAK = 1.5; // 閃電打墨水分身怪多 1.5 倍
  const isBlast = (td) => !!td && (!!td.splash || !!td.all);
  Object.assign(DK.MONSTER_INFO || (DK.MONSTER_INFO = {}), {
    magnetink: { name: '磁鐵墨水怪', desc: '從它旁邊飛過的攻擊會被吸過去，只打出一半！爆炸和旋風吸不走，打它還特別痛。', isNew: true },
    scissors: { name: '剪刀怪', desc: '走到路的 3/4 會剪掉 1 張書頁，要先打它！路上被定身過，剪刀就剪不成了。', isNew: true },
    inkclone: { name: '墨水分身怪', desc: '第一次被打中，旁邊會多一隻假的分身。分身一下就打掉，走到終點也不會偷書頁。最怕閃電！', isNew: true },
    inkclonefake: { name: '墨水分身', desc: '假的分身，血很少，走到終點也不會偷書頁。' },
  });
  if (DK.Art && DK.Art.monster) { ['magnetink', 'scissors', 'inkclone'].forEach((k) => { DK.Art.monster[k] = k; }); DK.Art.monster.inkclonefake = 'inkclone'; }

  // mbh-v41 新玩法：路線每關不同，跟著 js/modes/td.js 這關抽到的路線走
  const RT = () => DK.TD.route;
  const posAt = (d) => RT().posAt(d);
  const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) <= r;
  const NO_STEAL = '被偷走 0 張書頁';

  const patchGame = (proto) => {
    if (!proto || proto.g6) return;
    proto.g6 = true;
    const spawn0 = proto.spawn, damage0 = proto.damage, update0 = proto.update;
    proto.spawn = function (s) {
      const b = NEW_MON[s.type];
      if (!b) return spawn0.call(this, s);
      const hp = Math.max(1, Math.round(b.hp * this.hpScale));
      const mon = { id: DK.uid(), type: s.type, hp, maxHp: hp, speed: b.speed * this.mode.speed, size: b.size, steal: b.steal, d: 0, x: -30, y: 140, slowT: 0, slowF: 1, wob: Math.random() * 6, hit: 0 };
      if (b.magnet) mon.magMsg = 0;
      if (b.cutAt) { mon.cut = false; mon.bent = false; }
      if (b.clone) mon.cloned = false;
      if (b.fake) mon.fake = true;
      if (s.d) { mon.d = s.d; const p = posAt(s.d); mon.x = p.x; mon.y = p.y; }
      this.mons.push(mon);
      return mon;
    };
    proto.damage = function (mon, dmg, ignoreShield, td) {
      if (mon && !mon.dead && NEW_MON[mon.type]) {
        if (mon.type === 'magnetink' && isBlast(td)) dmg *= MAG_WEAK;
        if ((mon.type === 'inkclone' || mon.type === 'inkclonefake') && td && td.chain) dmg *= CLONE_WEAK;
        const out = damage0.call(this, mon, dmg, ignoreShield, td);
        if (mon.type === 'inkclone' && !mon.cloned) { // 1A：第一次被打中，旁邊分出一隻假的分身
          mon.cloned = true;
          this.spawn({ type: 'inkclonefake', d: Math.max(1, mon.d - 28) });
          this.float(mon.x, mon.y - 48, '分出一隻假的分身！', '#5a3ec8');
        }
        return out;
      }
      return damage0.call(this, mon, dmg, ignoreShield, td);
    };
    proto.update = function (dt) {
      const live = !this.over && !this.paused && this.phase !== 'place';
      const sc = DK.Ask && DK.Ask.isOpen && DK.Ask.isOpen() ? this.mode.pauseWhileAnswer : 1;
      if (live && sc) {
        // 磁鐵墨水怪：從旁邊飛過的攻擊被吸過去，只打出一半（爆炸的子彈吸不走；旋風沒有子彈）
        const mags = this.mons.filter((m) => !m.dead && m.type === 'magnetink');
        if (mags.length) {
          for (const s of this.shots || []) {
            if (s.done || s.magnet || s.splash || !s.target || s.target.dead || s.target.type === 'magnetink') continue;
            const m = mags.find((q) => (!q.hidden || (s.td && s.td.seeGhost)) && near(q, s, NEW_MON.magnetink.magnet));
            if (!m) continue;
            s.target = m; s.dmg *= NEW_MON.magnetink.magnetDmg; s.magnet = true;
            if (!(m.magMsg > 0)) { m.magMsg = 2; this.float(m.x, m.y - 50, '攻擊被磁鐵吸過去了！', '#d62839'); }
          }
          mags.forEach((m) => { if (m.magMsg > 0) m.magMsg -= dt * sc; });
        }
      }
      const fx0 = this.fx ? this.fx.length : 0;
      const out = update0.call(this, dt);
      // 走到終點沒有偷書頁的（剪刀怪、假的分身）：把「被偷走 0 張書頁」換成說明
      if (this.fx) for (let i = fx0; i < this.fx.length; i++) { const f = this.fx[i]; if (f && f.kind === 'text' && f.text === NO_STEAL) { f.text = '跑掉了，沒有偷到書頁'; f.color = '#7a7a9a'; } }
      if (live && sc && !this.over) {
        const totalLen = RT().totalLen;
        for (const m of this.mons) {
          if (m.dead || m.type !== 'scissors') continue;
          if (m.stunT > 0 && !m.cut && !m.bent) { m.bent = true; this.float(m.x, m.y - 50, '剪刀被定住，剪不成了！', '#c98a00'); }
          if (!m.cut && m.d >= totalLen * NEW_MON.scissors.cutAt) { // 2A：走到 3/4 剪 1 頁，只剪一次
            m.cut = true;
            if (m.bent) continue;
            this.cakes -= 1; if (DK.Sound && DK.Sound.steal) DK.Sound.steal();
            this.float(m.x, m.y - 50, '喀嚓！剪掉 1 張書頁', '#d62839');
            if (this.cakes <= 0) { this.cakes = 0; this.end(false); }
            this.updateHud();
            if (this.over) break;
          }
        }
      }
      return out;
    };
  };
  if (DK.TD && DK.TD.start && !DK.TD.start.g6) {
    const start0 = DK.TD.start.bind(DK.TD);
    DK.TD.start = function (opts) { const g = start0(opts); if (g) patchGame(Object.getPrototypeOf(g)); return g; };
    Object.keys(start0).forEach((k) => { if (!(k in DK.TD.start)) DK.TD.start[k] = start0[k]; });
    DK.TD.start.g6 = true;
  }

  // ---------- 六年級墨水王（4A：只換名字、圖、招式名） ----------
  const KING = {
    math: { reward: 'b6_suanni', name: '圓圓陀螺王', art: 'boss_spintop', hp: 90, weak: 'math', pattern: [{ atk: 7, say: '轉圈圈衝過來' }, { atk: 8, say: '陀螺甩甩' }, { atk: 4, shield: 10, say: '轉成一顆球' }, { atk: 12, say: '超級大旋轉', big: true }] },
    zh: { reward: 'b6_ninetail', name: '古卷蛀書王', art: 'boss_scrollworm', hp: 70, weak: 'chinese', pattern: [{ atk: 7, say: '啃書頁' }, { atk: 8, say: '蛀出一個洞' }, { atk: 4, shield: 10, say: '捲進古卷' }, { atk: 12, say: '古卷大啃咬', big: true }] },
    en: { reward: 'b6_cerberus', name: '迷糊日記王', art: 'boss_diary', hp: 70, weak: 'english', pattern: [{ atk: 7, say: '寫錯日期' }, { atk: 8, say: '時態亂亂飛' }, { atk: 4, shield: 10, say: '闔上日記本' }, { atk: 12, say: '迷糊大日記', big: true }] },
    so: { reward: 'b6_simurgh', name: '金幣海盜王', art: 'boss_pirate', hp: 70, weak: 'social', pattern: [{ atk: 7, say: '搶走寶藏' }, { atk: 8, say: '金幣砲' }, { atk: 4, shield: 10, say: '躲進寶箱' }, { atk: 12, say: '海盜大砲轟', big: true }] },
    sc: { reward: 'b6_raiju', name: '颱風墨水王', art: 'boss_typhoon', hp: 70, weak: 'science', pattern: [{ atk: 7, say: '狂風吹吹' }, { atk: 8, say: '大雨嘩啦啦' }, { atk: 4, shield: 10, say: '躲進颱風眼' }, { atk: 12, say: '超級大颱風', big: true }] },
  };
  const HP_B = 20; // 六下的墨水王血多 20
  const MORE = {
    2: [{ wait: 4 }, { type: 'inkclone', n: 2, gap: 4 }],
    3: [{ wait: 4 }, { type: 'scissors', n: 2, gap: 4 }],
    4: [{ wait: 3 }, { type: 'magnetink', n: 2, gap: 3.5 }, { type: 'inkclone', n: 2, gap: 4 }],
    5: [{ wait: 4 }, { type: 'scissors', n: 2, gap: 4 }, { type: 'magnetink', n: 2, gap: 3.5 }],
    6: [{ wait: 4 }, { type: 'inkclone', n: 2, gap: 4 }, { type: 'scissors', n: 2, gap: 4 }, { wait: 2 }, { type: 'magnetink', n: 2, gap: 3.5 }],
  };
  const BOSS = {};
  ['a', 'b'].forEach((l) => {
    Object.keys(KING).forEach((sub) => {
      const mid = `g6${l}-${sub}`, m = DK.MAPS[mid]; if (!m) return;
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

  // ---------- 六年級的圖：要用到才下載 ----------
  const Art = DK.Art;
  const TINT = { math: ['#8b6cff', '#f1ebff'], chinese: ['#e09b00', '#fff4d6'], english: ['#3a8fd0', '#e6f4ff'], life: ['#5aa03a', '#eefae4'], social: ['#d9823b', '#fdeedd'], science: ['#06a77d', '#e0f8f0'] };
  const MONS = ['magnetink', 'scissors', 'inkclone'];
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
  if (Art && !Art.g6Wrapped) {
    const url0 = Art.url, has0 = Art.has, img0 = Art.img.bind(Art);
    Art.url = (k) => real[k] || (standUrl[k] || standKey[k] ? null : url0(k)) || standUrl[k] || (standKey[k] && url0(standKey[k]));
    Art.has = (k) => !!real[k] || has0(k) || !!standUrl[k] || !!standKey[k];
    Art.img = (k) => {
      if (realImg[k]) return realImg[k];
      if (standKey[k]) return img0(standKey[k]);
      if (standUrl[k]) { if (!standImg[k]) { standImg[k] = new Image(); standImg[k].src = standUrl[k]; } return standImg[k]; }
      return img0(k);
    };
    Art.g6Wrapped = true;
  }
  const wantArt = (c, sem) => (sem === '6a' || sem === '6b' ? ALL.slice() : CARD_IDS.filter((id) => c && c.cards && c.cards[id]).reduce((a, id) => a.concat(formsOf(id)), []));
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
  if (DK.UI && DK.UI.show && !DK.UI.show.g6Art) {
    const show = DK.UI.show;
    DK.UI.show = function () { const out = show.apply(this, arguments); checkArt(); return out; };
    Object.keys(show).forEach((k) => { DK.UI.show[k] = show[k]; });
    DK.UI.show.g6Art = true;
  }
  if (typeof setTimeout === 'function') setTimeout(checkArt, 0);
  DK.G6 = { SUBJECT: Object.keys(SUBJECT), MYTH: Object.keys(MYTH), LEGEND: Object.keys(LEGEND), POOL6, BOSS, MORE, NEW_MON, ART: ALL, wantArt, checkArt, artReal: real, gradeOf, patchGame };
})(window.DK);
