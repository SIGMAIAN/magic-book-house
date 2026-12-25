// 大合成（mbh-v31，2026-12-18 從測試版搬上正式版；規則 2026-12-17 確認，選 1A 2B 3B）
// 1. 三隻傳說卡：小鳳凰（天空・治療）、小鯤（水邊・攻擊）、小獅鷲（天空・攻擊），能力照卡牌大清單
//    不在神秘書頁的卡池裡，也不能再拿去當合成材料（傳說卡本來就不能當材料）
// 2. 三個配方：摺紙小龍＋花園小仙子 → 小鳳凰；星海小鯨＋雲朵小天馬 → 小鯤；印章小石獅＋星探小鷹 → 小獅鷲
// 3. 1A：兩張材料都要 Lv.3 以上（也要已經孵化、沒上鎖）
// 4. 2B：和一般配方合成一樣，可能失敗；成功或失敗兩張材料都降 1 級（卡不會不見），失敗得到 1 個魔法碎片；
//    可以放魔法碎片；按合成前先跳出風險提醒，不顯示任何機率數字
// 5. 3B：已經有那隻傳說卡（蛋也算）就不能再大合成，配方書寫「已擁有」
// 合成畫面右上角多一個「大合成」按鈕切換；配方書原本的 3 個影子改成真的配方。
(function (DK) {
  if (!DK || !DK.CARDS || !DK.Synth || !DK.Growth) return;
  const LV = 3;

  // ---------- 三隻傳說卡 ----------
  // cards.js 載完時已經算好 PACK_POOL，這裡才加進 DK.CARDS，所以不會進卡池
  const NEW = {
    bs_phoenix: {
      name: '小鳳凰', names: ['小鳳凰', '彩羽鳳凰', '百鳥鳳凰'], art: 'c_phoenix',
      element: 'math', family: 'sky', grade: 'big', rarity: 4, bigSynth: true,
      desc: '百鳥之王，大合成才拿得到。答對時補回 2 張書頁，旁邊的塔也會打得比較快。',
      td: { range: 150, rate: 1.0, dmg: 4, heal: 2, aura: 1.25, auraR: 240, charge: 8 },
      battle: { kind: 'heal', power: 22, text: '補血 22' },
    },
    bs_kun: {
      name: '小鯤', names: ['小鯤', '鯤', '大鵬'], art: 'c_kun',
      element: 'english', family: 'water', grade: 'big', rarity: 4, bigSynth: true,
      desc: '《莊子》裡的大魚，長大會變成大鵬鳥，大合成才拿得到。捲起旋風，打到旁邊全部的墨水怪。',
      td: { range: 170, rate: 1.2, dmg: 12, all: true, charge: 7 },
      battle: { kind: 'attack', power: 18, text: '攻擊 18' },
    },
    bs_griffin: {
      name: '小獅鷲', names: ['小獅鷲', '獅鷲', '天空獅鷲王'], art: 'c_griffin',
      element: 'chinese', family: 'sky', grade: 'big', rarity: 4, bigSynth: true,
      desc: '獅子的身體、老鷹的翅膀，大合成才拿得到。射得很遠，看得見隱形墨怪，也會打破書皮盾。',
      td: { range: 260, rate: 1.2, dmg: 16, seeGhost: true, guardBreak: 2, charge: 7 },
      battle: { kind: 'attack', power: 16, pierce: true, text: '攻擊 16（破盾）' },
    },
  };
  Object.keys(NEW).forEach((k) => { if (!DK.CARDS[k]) DK.CARDS[k] = NEW[k]; });
  if (Array.isArray(DK.PACK_POOL)) DK.PACK_POOL = DK.PACK_POOL.filter((k) => !NEW[k]);

  DK.BIG_RECIPES = [
    { id: 'b1', a: 'sy_paperdragon', b: 'sy_flowerfairy', out: 'bs_phoenix', name: '小鳳凰' },
    { id: 'b2', a: 'sy_starwhale', b: 'sy_cloudpony', out: 'bs_kun', name: '小鯤' },
    { id: 'b3', a: 'zh_stonelion', b: 'sy_hawk', out: 'bs_griffin', name: '小獅鷲' },
  ];
  const IN_BIG = {};
  DK.BIG_RECIPES.forEach((r) => { IN_BIG[r.a] = true; IN_BIG[r.b] = true; });

  // ---------- 規則 ----------
  const S = DK.Synth;
  DK.BigSynth = {
    LV,
    recipe(a, b) { return DK.BIG_RECIPES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a)) || null; },
    owned: (child, r) => !!(child.cards && child.cards[r.out]),
    // 能不能當大合成材料：可以回傳 ''，不行回傳原因
    whyNot(child, k) {
      const w = S.whyNot(child, k);
      if (w && w !== '要 Lv.2 以上') return w;
      if (!IN_BIG[k]) return '不是大合成的材料';
      if ((child.cards[k].level || 1) < LV) return `要 Lv.${LV} 以上`;
      return '';
    },
    maxShards(child) { return Math.min(S.shards(child), Math.max(0, Math.round((DK.SYNTH_RATE.max - DK.SYNTH_RATE.recipe) / DK.SYNTH_RATE.perShard))); },
    chance(shards) { return Math.min(DK.SYNTH_RATE.max, DK.SYNTH_RATE.recipe + DK.SYNTH_RATE.perShard * Math.max(0, shards || 0)); }, // 只給程式用
    preview(child, a, b) {
      const out = { ok: false, why: '', recipe: null, drop: [] };
      if (!a || !b) { out.why = '先選兩張卡'; return out; }
      if (a === b) { out.why = '要選兩張不一樣的卡'; return out; }
      const w = this.whyNot(child, a) || this.whyNot(child, b);
      if (w) { out.why = w; return out; }
      const r = this.recipe(a, b);
      if (!r) { out.why = '這兩張不是大合成的配方，看看配方書'; return out; }
      out.recipe = r;
      if (this.owned(child, r)) { out.why = `已經有${DK.CARDS[r.out].name}了，不能再大合成`; return out; }
      out.drop = [a, b]; out.ok = true; return out;
    },
    // 大合成一次。rnd：0～1 的亂數（測試可以傳固定值）
    run(child, a, b, shards, rnd) {
      const p = this.preview(child, a, b);
      if (!p.ok) return { ok: false, why: p.why };
      const use = Math.max(0, Math.min(shards || 0, this.maxShards(child)));
      child.magicShards = S.shards(child) - use;
      const roll = typeof rnd === 'number' ? rnd : Math.random();
      const success = roll < this.chance(use);
      p.drop.forEach((k) => { const o = child.cards[k]; o.level = Math.max(1, o.level - 1); }); // 降 1 級，型態不變
      const res = { ok: true, success, recipe: p.recipe, newCard: null, how: null, drop: p.drop.slice(), gotShard: false, big: true };
      if (success) {
        res.newCard = p.recipe.out; res.how = DK.Growth.addCard(child, p.recipe.out); // 配方書看「有沒有這隻」，不記進 recipesFound（那是一般配方的數）
      } else { child.magicShards = S.shards(child) + 1; res.gotShard = true; }
      return res;
    },
  };

  // ---------- 畫面 ----------
  const UI = DK.UI;
  if (!UI || !UI.render || !UI.render.synth || !DK.SynthUI) return;
  const $ = DK.$, esc = DK.esc, child = () => DK.Store.child();
  const B = DK.BigSynth;
  let mode = 'normal', st = { sel: [], shards: 0 };
  const reset = () => { st = { sel: [], shards: 0 }; };
  const nm = (c, k) => esc(DK.cardName(c, k));
  const img = (c, k) => DK.Art.url(DK.cardArt(c, k));

  const css = document.createElement('style');
  css.textContent = `
    #btnBigSynth.on { background: #ffd166; }
    #screen-synth.big-mode .synth-table { border-color: #b5338a; box-shadow: 0 6px 0 #b5338a; }
    .big-title { margin: 0; font-weight: 700; color: #b5338a; text-align: center; }
    .recipe-list li.big.real { border-style: solid; border-color: #f0b8de; }
    .recipe-list li.big.real.owned { background: #fff6d6; border-color: #e0b040; }
    .recipe-list li.big.real .got { color: #b5338a; font-weight: 700; }
  `;
  document.head.appendChild(css);

  const toggle = () => {
    let btn = document.getElementById('btnBigSynth');
    if (!btn) {
      btn = document.createElement('button'); btn.id = 'btnBigSynth'; btn.type = 'button'; btn.className = 'btn small';
      const book = document.getElementById('btnRecipeBook');
      if (book && book.parentNode) book.parentNode.insertBefore(btn, book); else return;
      btn.onclick = () => { mode = mode === 'big' ? 'normal' : 'big'; reset(); DK.Sound.tap(); UI.render.synth(); };
    }
    btn.textContent = mode === 'big' ? '一般合成' : '大合成';
    btn.classList.toggle('on', mode === 'big');
    const sc = document.getElementById('screen-synth'); if (sc) sc.classList.toggle('big-mode', mode === 'big');
    const h = document.querySelector('#screen-synth .bar h2'); if (h) h.textContent = mode === 'big' ? '大合成' : '合成';
  };

  const synth0 = UI.render.synth;
  UI.render.synth = () => {
    if (mode !== 'big') { synth0(); toggle(); $('#btnRecipeBook').onclick = () => book(); return; }
    renderBig(); toggle();
  };

  const renderBig = () => {
    const c = child();
    const [a, b] = st.sel;
    const maxS = B.maxShards(c);
    st.shards = Math.max(0, Math.min(st.shards, maxS));
    const mats = Object.keys(IN_BIG).filter((k) => c.cards[k] && !DK.isEgg(c, k) && !(DK.Breed && DK.Breed.isAway(c, k))); // 培育屋：在培育屋陪蛋的卡不列出來
    $('#screen-synth .synth-pick').innerHTML = mats.map((k) => {
      const card = DK.CARDS[k], why = B.whyNot(c, k), on = st.sel.indexOf(k);
      return `<button class="mini-card r${card.rarity} ${on >= 0 ? 'on' : ''} ${why ? 'off' : ''}" data-k="${k}" type="button" ${why ? 'aria-disabled="true"' : ''}><img src="${img(c, k)}" alt=""><b>${nm(c, k)}</b><span>Lv.${c.cards[k].level}　${why ? esc(why) : DK.STAGE_NAME[DK.cardStage(c, k)]}</span>${on >= 0 ? `<i>${on + 1}</i>` : ''}</button>`;
    }).join('') || '<p class="note">還沒有大合成的材料。打開配方書看看要哪些卡。</p>';
    DK.$$('#screen-synth .synth-pick [data-k]').forEach((btn) => btn.addEventListener('click', () => pick(btn.dataset.k)));

    const slot = (k, i) => k ? `<div class="synth-slot filled" data-slot="${i}"><img src="${img(c, k)}" alt=""><b>${nm(c, k)}</b><span>Lv.${c.cards[k].level}</span></div>`
      : `<div class="synth-slot" data-slot="${i}"><span>選第 ${i + 1} 張卡</span></div>`;
    const p = B.preview(c, a, b);
    const mid = p.ok ? `<p class="synth-recipe">這兩張是大合成配方！成功會得到一顆傳說的蛋</p>` : '';
    const have = S.shards(c);
    const shardRow = `<div class="synth-shards"><img src="${DK.Art.url('shard')}" alt=""><span>魔法碎片：你有 <b>${have}</b> 個</span>${have ? `<span class="stepper"><button class="btn small" data-sh="-1" type="button" ${st.shards <= 0 ? 'disabled' : ''} aria-label="少放一個">－</button><b>${st.shards}</b><button class="btn small" data-sh="1" type="button" ${st.shards >= maxS ? 'disabled' : ''} aria-label="多放一個">＋</button></span><small>${st.shards >= maxS && maxS > 0 ? '放滿了' : '放越多，越容易成功'}</small>` : '<small>大合成沒成功時會得到魔法碎片</small>'}</div>`;
    $('#screen-synth .synth-table').innerHTML = `<p class="big-title">大合成：兩張 Lv.${LV} 以上的配方卡，合成傳說卡</p><div class="synth-slots">${slot(a, 0)}<span class="synth-plus">＋</span>${slot(b, 1)}</div>${mid}${shardRow}
      <p class="synth-msg">${a && b && !p.ok ? esc(p.why) : !a || !b ? `選兩張大合成的配方卡（要 Lv.${LV} 以上、沒上鎖）` : ''}</p>
      <button class="btn primary synth-go" type="button" ${p.ok ? '' : 'disabled'}>大合成</button>`;
    DK.$$('#screen-synth [data-slot]').forEach((el) => el.addEventListener('click', () => { const k = st.sel[Number(el.dataset.slot)]; if (k) pick(k); }));
    DK.$$('#screen-synth [data-sh]').forEach((el) => el.addEventListener('click', () => { st.shards += Number(el.dataset.sh); DK.Sound.tap(); UI.render.synth(); }));
    $('#screen-synth .synth-go').onclick = () => warn();
    $('#btnRecipeBook').onclick = () => book();
  };

  const pick = (k) => {
    const c = child(), at = st.sel.indexOf(k);
    if (at >= 0) st.sel.splice(at, 1);
    else {
      const why = B.whyNot(c, k);
      if (why) { UI.flash(`${DK.cardName(c, k)}：${why}`); return; }
      if (st.sel.length >= 2) { UI.flash('只能放兩張卡，先點一張拿下來'); return; }
      st.sel.push(k);
    }
    DK.Sound.tap(); UI.render.synth();
  };

  // 風險提醒：只說會發生什麼事，不說機率
  const warn = () => {
    const c = child(), [a, b] = st.sel, p = B.preview(c, a, b); if (!p.ok) return;
    const lines = [
      '大合成不一定會成功。',
      `不管成功或失敗，<b>${nm(c, a)}</b>和<b>${nm(c, b)}</b>都會降 1 級。`,
      '卡不會不見，型態也不會變回去。',
      '失敗的話，你會得到 1 個魔法碎片，下次放進來比較容易成功。',
    ];
    if (st.shards) lines.push(`這次放了 ${st.shards} 個魔法碎片，比較容易成功。`);
    else if (S.shards(c)) lines.push('放魔法碎片會比較容易成功。');
    const box = $('#synthWarn');
    box.querySelector('h3').textContent = '大合成前看一下';
    box.querySelector('.msg').innerHTML = lines.map((x) => `<p>${x}</p>`).join('');
    box.classList.remove('hidden'); DK.Sound.tap();
    const done = () => { box.classList.add('hidden'); box.querySelector('h3').textContent = '合成前看一下'; };
    box.querySelector('[data-yes]').onclick = () => { done(); go(); };
    box.querySelector('[data-no]').onclick = () => { done(); DK.Sound.tap(); };
  };

  const go = () => {
    const c = child(), [a, b] = st.sel;
    const res = B.run(c, a, b, st.shards);
    if (!res.ok) { UI.flash(res.why); return; }
    DK.Store.touch(c); DK.Store.flush(); // 先存好再給看結果
    const box = $('#synthResult'), card = box.querySelector('.synth-res');
    let head, pic;
    if (res.success) {
      pic = DK.isEgg(c, res.newCard) ? DK.Art.url(DK.eggArt(res.newCard)) : img(c, res.newCard);
      head = '大合成成功了！得到一顆傳說的蛋！'; DK.Sound.win();
    } else { pic = DK.Art.url('shard'); head = '這次沒有成功……得到 1 個魔法碎片！'; DK.Sound.pop(); }
    const drops = res.drop.map((k) => `${esc(DK.cardName(c, k))} 降到 Lv.${c.cards[k].level}`).join('、');
    card.className = `synth-res ${res.success ? 'ok' : 'fail'}`;
    card.innerHTML = `<img src="${pic}" alt=""><h3>${head}</h3><p>${drops}。</p>${res.success ? '<p>答對題目就會孵化。</p>' : ''}`;
    box.classList.remove('hidden');
    reset();
    box.querySelector('[data-again]').onclick = () => { box.classList.add('hidden'); DK.Sound.tap(); UI.render.synth(); };
    box.querySelector('[data-cards]').onclick = () => { box.classList.add('hidden'); DK.Sound.tap(); UI.show('cards'); };
  };

  // 配方書：原本的 3 個影子換成真的大合成配方
  const book = () => {
    DK.SynthUI.book();
    const c = child(), list = document.querySelector('#recipeBook .recipe-list');
    if (!list) return;
    list.querySelectorAll('li.big').forEach((li) => li.remove());
    list.insertAdjacentHTML('beforeend', DK.BIG_RECIPES.map((r) => {
      const own = B.owned(c, r), out = DK.CARDS[r.out];
      return `<li class="big real ${own ? 'owned' : 'shadow'}"><img src="${DK.Art.url(out.art)}" alt=""><span><b>大合成：${esc(out.name)}</b>${esc(DK.CARDS[r.a].name)}＋${esc(DK.CARDS[r.b].name)}（都要 Lv.${LV} 以上）${own ? '<em class="got">已擁有</em>' : ''}</span></li>`;
    }).join(''));
  };

  const open0 = DK.SynthUI.open;
  DK.SynthUI.open = () => { mode = 'normal'; reset(); open0(); };
  DK.SynthUI.bigBook = book;
  DK.SynthUI.setMode = (m) => { mode = m === 'big' ? 'big' : 'normal'; reset(); };

  // 卡牌圖鑑：還沒拿到的傳說卡，說明改成大合成
  if (UI.render.cards) {
    const cards0 = UI.render.cards;
    UI.render.cards = () => {
      cards0();
      const c = child(); if (!c) return;
      document.querySelectorAll('#screen-cards .collection .card.unknown').forEach((el) => {
        const src = (el.querySelector('img') || {}).getAttribute ? el.querySelector('img').getAttribute('src') || '' : '';
        const r = DK.BIG_RECIPES.find((x) => new RegExp(`${DK.CARDS[x.out].art}\\.png`).test(src));
        if (r) { const p = el.querySelector('p'); if (p) p.textContent = `大合成才拿得到：${DK.CARDS[r.a].name}＋${DK.CARDS[r.b].name}`; }
      });
    };
  }
})(window.DK);
