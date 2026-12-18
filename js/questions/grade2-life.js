// 二年級上學期生活題庫（題目產生器，生活之書）。資料在 grade2-life-data.js（DK.LIFE）。
// 每個主題分三級：1 基礎、2 熟練、3 挑戰。每一級先把所有題目做成一張清單，出題時隨機挑一題；
// 同一題的選項每次重新洗牌。題型只有兩種：選擇題（大圖示＋文字選項）和排順序（點卡片排好）。
(function (DK) {
  const T = DK.LIFE.topics, S = DK.shuffle, E = DK.esc;
  const pic = (emo) => (emo && emo !== '-' ? `<div class="life-big">${E(emo)}</div>` : '');
  const choice = (o) => Object.assign({ type: 'choice' }, o, { options: S([String(o.answer)].concat(o.wrong.map(String))) }, { wrong: undefined });
  const others = (pool, ans, n, ban) => S(pool.filter((x) => x !== ans && !(ban && ban.includes(x)))).slice(0, n);
  const hintOf = (a, h) => h || `答案是「${a}」。`;

  // ---- 把資料變成「出題函式」清單 ----
  const fromRow = (line) => {
    const [skill, emo, prompt, answer, w1, w2, w3, hint] = line.split('|').map((x) => x.trim());
    return () => choice({ skill, prompt, speak: prompt, answer, wrong: [w1, w2, w3], visual: pic(emo), sigKey: prompt, hint: hintOf(answer, hint) });
  };
  const fromOrd = (line) => {
    const [skill, prompt, seq, hint] = line.split('|').map((x) => x.trim());
    const cards = seq.split('/');
    return () => {
      let tiles = S(cards);
      if (tiles.join('|') === cards.join('|')) tiles = cards.slice().reverse();
      return { type: 'order', skill, prompt, speak: prompt, answer: cards.join(''), tiles, sigKey: skill, hint: hint || `順序是：${cards.join('、')}。` };
    };
  };
  const fromYn = (g) => {
    const out = [];
    g.Y.forEach((a) => out.push(() => choice({ skill: g.skill + 'Y', prompt: g.yes, speak: g.yes, answer: a, wrong: others(g.N, a, 3), sigKey: a, hint: hintOf(a) })));
    g.N.forEach((a) => out.push(() => choice({ skill: g.skill + 'N', prompt: g.no, speak: g.no, answer: a, wrong: others(g.Y, a, 3), sigKey: a, hint: hintOf(a) })));
    return out;
  };
  // 看圖選天氣：意思重疊的不放在一起當選項（例如打雷下雨也是雨天）
  const PIC_NEAR = { 打雷下雨: ['雨天'], 雨天: ['打雷下雨'], 多雲: ['陰天'], 陰天: ['多雲'], 雷雨: ['下雨'], 下雨: ['雷雨', '晴時有陣雨'], 晴時有陣雨: ['下雨'] };
  const fromPic = (g) => {
    const items = g.items.map((x) => x.split('|').map((y) => y.trim()));
    const names = items.map((x) => x[1]);
    return items.map(([emo, name]) => () => choice({ skill: g.skill, prompt: g.prompt, speak: g.prompt, answer: name, wrong: others(names, name, 3, PIC_NEAR[name]), visual: pic(emo), sigKey: name, hint: `這是「${name}」。` }));
  };

  // ---- 小出題器 ----
  const WASH = [['濕', '把手淋濕'], ['搓', '抹肥皂，搓手心、手背和指縫'], ['沖', '用清水沖掉泡泡'], ['捧', '捧水沖洗水龍頭'], ['擦', '用乾淨的手帕或紙擦乾']];
  const SEASONS = ['春天', '夏天', '秋天', '冬天'];
  const SEASON_CH = ['春', '夏', '秋', '冬'];
  const GEN = {
    washStep: () => {
      const steps = WASH.map((x) => x[0]), out = [];
      out.push(() => choice({ skill: 'washFirst', prompt: '洗手五步驟，第一步是什麼？', speak: '洗手五步驟，第一步是什麼？', answer: '濕', wrong: others(steps, '濕', 3), sigKey: 'first', hint: '第一步是「濕」：先把手淋濕。' }));
      for (let i = 0; i < 4; i++) {
        const a = steps[i + 1], p = `洗手時，「${steps[i]}」的下一步是什麼？`;
        out.push(() => choice({ skill: 'washNext', prompt: p, speak: p, answer: a, wrong: others(steps, a, 3, [steps[i]]), sigKey: steps[i], hint: '洗手五步驟：濕、搓、沖、捧、擦。' }));
      }
      return out;
    },
    washDo: () => WASH.map(([k, m]) => {
      const p = `洗手五步驟的「${k}」，是在做什麼？`;
      return () => choice({ skill: 'washDo', prompt: p, speak: p, answer: m, wrong: others(WASH.map((x) => x[1]), m, 3), sigKey: k, hint: `「${k}」是${m}。` });
    }),
    seasonOrder: () => SEASON_CH.map((c, i) => {
      const seq = SEASON_CH.slice(i).concat(SEASON_CH.slice(0, i)), p = `從${SEASONS[i]}開始，把四季照順序排好。`;
      return () => {
        let tiles = S(seq);
        if (tiles.join('') === seq.join('')) tiles = seq.slice().reverse();
        return { type: 'order', skill: 'seasonOrder', prompt: p, speak: p, answer: seq.join(''), tiles, sigKey: c, hint: `四季的順序是春、夏、秋、冬，冬天過完又是春天。` };
      };
    }),
    seasonNext: () => {
      const out = [];
      SEASONS.forEach((s, i) => {
        const nx = SEASONS[(i + 1) % 4], pv = SEASONS[(i + 3) % 4];
        const p1 = `${s}過完，接下來是哪一個季節？`, p2 = `${s}的前面是哪一個季節？`;
        out.push(() => choice({ skill: 'seasonNext', prompt: p1, speak: p1, answer: nx, wrong: others(SEASONS, nx, 3), sigKey: s, hint: '四季的順序是春、夏、秋、冬，冬天過完又是春天。' }));
        out.push(() => choice({ skill: 'seasonPrev', prompt: p2, speak: p2, answer: pv, wrong: others(SEASONS, pv, 3), sigKey: s, hint: '四季的順序是春、夏、秋、冬，冬天過完又是春天。' }));
      });
      return out;
    },
    month: () => [[4, 0], [7, 1], [8, 1], [10, 2], [12, 3], [1, 3]].map(([m, si]) => {
      const p = `在台灣，${m} 月通常是什麼季節？`;
      return () => choice({ skill: 'month', prompt: p, speak: p, answer: SEASONS[si], wrong: others(SEASONS, SEASONS[si], 3), sigKey: m, hint: '3 到 5 月是春天，6 到 8 月是夏天，9 到 11 月是秋天，12 到 2 月是冬天。' });
    }),
    shadow: () => {
      const DIR = ['左邊', '右邊', '前面', '後面'], OPP = { 左邊: '右邊', 右邊: '左邊', 前面: '後面', 後面: '前面' };
      const out = [];
      [['大樹', '🌳'], ['小狗', '🐕'], ['路燈', '🏮'], ['小朋友', '🧒']].forEach(([o, emo]) => DIR.forEach((d) => {
        const p = `太陽在${o}的${d}，${o}的影子會在哪一邊？`, a = OPP[d];
        out.push(() => choice({ skill: 'shadow', prompt: p, speak: p, answer: a, wrong: others(DIR, a, 3), visual: pic(`☀️ ${emo}`), sigKey: `${o}${d}`, hint: '光被擋住才有影子，影子會在太陽的另一邊。' }));
      }));
      return out;
    },
    playWay: () => {
      const WAY = { 吹: '用嘴巴吹', 敲: '用東西敲打', 拉: '用弓拉弦', 彈: '用手指撥弦' };
      const G = { 吹: ['小喇叭', '薩克斯風', '直笛', '口琴'], 敲: ['鼓', '木魚', '三角鐵', '木琴'], 拉: ['小提琴', '大提琴', '二胡'], 彈: ['吉他', '烏克麗麗', '琵琶'] };
      const ways = Object.values(WAY), out = [];
      Object.entries(G).forEach(([k, list]) => list.forEach((ins) => {
        const p = `${ins}主要用什麼方式演奏？`;
        out.push(() => choice({ skill: 'playWay', prompt: p, speak: p, answer: WAY[k], wrong: others(ways, WAY[k], 3), sigKey: ins, hint: `${ins}是${WAY[k]}發出聲音的樂器。` }));
      }));
      return out;
    },
  };

  // ---- 每個主題每一級的題目清單 ----
  Object.keys(T).forEach((code) => {
    const t = T[code], pools = {};
    [1, 2, 3].forEach((tier) => {
      const d = t[tier] || {}, list = [];
      (d.r || []).forEach((l) => list.push(fromRow(l)));
      (d.ord || []).forEach((l) => list.push(fromOrd(l)));
      (d.yn || []).forEach((g) => list.push(...fromYn(g)));
      (d.pic || []).forEach((g) => list.push(...fromPic(g)));
      (d.gen || []).forEach((g) => list.push(...GEN[g]()));
      pools[tier] = list;
    });
    t.size = (tier) => pools[tier].length;
    t.gen = (tier) => DK.pick(pools[tier])();
  });

  // ---------- 對外介面 ----------
  const make = (topic, tier) => {
    const q = T[topic].gen(DK.clamp(tier, 1, 3));
    delete q.wrong;
    q.topic = topic; q.tier = tier; q.element = 'life'; q.id = DK.uid();
    if (q.type === 'choice') q.answer = String(q.answer);
    q.sig = `${topic}|${q.skill}|${q.sigKey}|${q.answer}`;
    delete q.sigKey;
    q.skill = q.skill || 'main';
    return q;
  };
  DK.QB = DK.QB || {};
  DK.QB.life = { topics: T, make, grade: 2, subject: 'life' };
})(window.DK);
