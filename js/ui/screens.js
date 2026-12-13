// 各個畫面：開始、選角色、冒險地圖、關卡準備、結算、卡牌圖鑑、打開神秘書頁、家長設定。
(function (DK) {
  const $ = DK.$, esc = DK.esc;
  const MAP = () => DK.MAPS['g2-math-1'];
  const AVATARS = { pink: '#ffd6e6', mint: '#bdf0e4', lemon: '#fff1a8', lavender: '#e0d4ff', sky: '#cdeaff' };
  const NODE_POS = [[90, 410], [210, 340], [340, 400], [450, 305], [560, 220], [690, 290], [800, 200], [890, 100]];

  // ---------- 畫面切換 ----------
  const UI = {
    cur: 'title',
    show(name) {
      DK.$$('.screen').forEach((s) => s.classList.add('hidden'));
      $('#screen-' + name).classList.remove('hidden');
      this.cur = name;
      const r = this.render[name]; if (r) r();
    },
    confirm(msg) {
      return new Promise((res) => {
        const box = $('#confirmBox'); box.querySelector('.msg').textContent = msg; box.classList.remove('hidden');
        const done = (v) => { box.classList.add('hidden'); res(v); };
        box.querySelector('[data-yes]').onclick = () => done(true);
        box.querySelector('[data-no]').onclick = () => done(false);
      });
    },
    render: {},
  };
  const child = () => DK.Store.child();
  const stageState = (c, id) => c.progress.stages[id] || { stars: 0, clears: 0 };
  const isUnlocked = (c, i) => {
    const st = MAP().stages;
    if (c.settings.lockUpTo && i + 1 > c.settings.lockUpTo) return { ok: false, why: 'parent' };
    if (i === 0) return { ok: true };
    return { ok: stageState(c, st[i - 1].id).stars > 0, why: 'prev' };
  };
  const heroUrl = (c) => DK.Art.url(DK.Art.hero(c));
  // Google 登入：開頭畫面和家長設定用同一個
  const cloudSignIn = () => {
    const cloud = DK.Store.cloud;
    if (!cloud.ready) { flash('雲端還在連線中，請等幾秒再按一次'); return; }
    cloud.signIn().catch((e) => flash('登入沒有完成：' + (e.code || e.message)));
  };
  const starsHtml = (n, size = 18) => [0, 1, 2].map((i) => `<img src="${DK.Art.url(i < n ? 'star' : 'star_empty')}" width="${size}" height="${size}" alt="">`).join('');

  // ---------- 開始 ----------
  // 3D 背景圖（art/<key>.jpg 有載到才用；haze 是蓋在上面的一層淡霧，讓角色和血條看得清楚）
  const setBg = (sel, key, haze) => {
    const el = $(sel), on = !!(key && DK.Art.custom[key]);
    el.classList.toggle('has-bg', on);
    el.style.backgroundImage = on ? `${haze ? `linear-gradient(${haze}, ${haze}), ` : ''}url("${DK.Art.url(key)}")` : '';
  };
  UI.render.title = () => {
    setBg('#screen-title', 'title_bg');
    $('.title-bunny').src = DK.Art.url('fox');
    $('.title-bug.b1').src = DK.Art.url('ink'); $('.title-bug.b2').src = DK.Art.url('inkblob');
    const p = DK.Store.data.parent;
    $('#saveNote').textContent = p.mode === 'cloud' ? `已用 ${p.displayName} 的 Google 帳號登入，進度會存到雲端。` : '進度存在這台裝置上（家長設定可以改成 Google 登入雲端存檔）。';
    // 「全螢幕」旁的 Google 登入按鈕（試玩網頁版和還沒設定雲端時不顯示）
    const cloud = DK.Store.cloud;
    let b = $('#btnTitleLogin');
    if (!b) { b = document.createElement('button'); b.id = 'btnTitleLogin'; b.type = 'button'; b.className = 'btn title-login'; $('#btnFull').after(b); }
    const can = !DK.SINGLE_FILE && cloud.configured();
    b.classList.toggle('hidden', !can);
    if (cloud.user) { b.textContent = `已登入：${cloud.user.displayName || '家長'}`; b.disabled = true; b.classList.add('signed'); b.onclick = null; }
    else { b.textContent = '用 Google 登入'; b.disabled = false; b.classList.remove('signed'); b.onclick = () => { DK.Sound.tap(); cloudSignIn(); }; }
  };

  // ---------- 選角色 ----------
  UI.render.profiles = () => {
    const box = $('#screen-profiles .profiles');
    const kids = DK.Store.children();
    box.innerHTML = kids.map((c) => `<div class="profile-wrap"><button class="profile" data-id="${esc(c.id)}" type="button" style="--av:${AVATARS[c.avatar] || AVATARS.pink}"><img src="${heroUrl(c)}" alt=""><b>${esc(c.name)}</b><span>${Object.values(c.progress.stages).reduce((a, s) => a + (s.stars || 0), 0)} 顆星</span></button><button class="btn small hero-change" data-hero-for="${esc(c.id)}" type="button">選角色</button></div>`).join('')
      + `<button class="profile add" type="button"><span class="plus">＋</span><b>新增小魔法師</b></button>`;
    box.querySelectorAll('.profile[data-id]').forEach((b) => b.addEventListener('click', () => { DK.Store.selectChild(b.dataset.id); UI.show('map'); }));
    box.querySelector('.add').addEventListener('click', () => openNew());
    box.querySelectorAll('[data-hero-for]').forEach((b) => b.addEventListener('click', () => { DK.Sound.tap(); openHeroPick(b.dataset.heroFor); }));
    closeHeroPick();
    if (!kids.length) openNew(); else $('#screen-profiles .new-child').classList.add('hidden');
  };
  // 幫已經有的小孩換主角（選擇存在小孩的資料裡）
  const heroChoices = (name, cur) => DK.HEROES.map((h) => `<label class="hero-opt"><input type="radio" name="${name}" value="${h.key}" ${h.key === cur ? 'checked' : ''}><img src="${DK.Art.url(h.key)}" alt=""><b>${esc(h.name)}</b></label>`).join('');
  const closeHeroPick = () => { const p = $('#heroPick'); if (p) p.classList.add('hidden'); };
  const openHeroPick = (id) => {
    const c = DK.Store.data.children[id]; if (!c) return;
    let p = $('#heroPick');
    if (!p) { p = document.createElement('div'); p.id = 'heroPick'; p.className = 'hero-pick'; $('#screen-profiles').appendChild(p); }
    p.innerHTML = `<h3>${esc(c.name)} 想當哪一位魔法師？</h3><div class="hero-row">${heroChoices('heroPick', DK.Art.hero(c))}</div>
      <div class="row center"><button class="btn primary" type="button" data-ok>就是牠了</button><button class="btn ghost" type="button" data-no>取消</button></div>`;
    p.classList.remove('hidden');
    p.querySelector('[data-no]').onclick = () => closeHeroPick();
    p.querySelector('[data-ok]').onclick = () => {
      const v = (p.querySelector('input[name=heroPick]:checked') || {}).value;
      if (v && v !== DK.Art.hero(c)) { c.hero = v; DK.Store.touch(c); }
      closeHeroPick(); UI.render.profiles();
    };
  };
  const openNew = () => {
    const f = $('#screen-profiles .new-child');
    f.classList.remove('hidden');
    let hr = f.querySelector('.hero-row');
    if (!hr) { hr = document.createElement('div'); hr.className = 'hero-row'; f.querySelector('.avatars').before(hr); }
    hr.innerHTML = heroChoices('hero', 'fox');
    f.querySelector('.avatars').innerHTML = Object.entries(AVATARS).map(([k, v], i) => `<label class="av" style="--av:${v}"><input type="radio" name="avatar" value="${k}" ${i === 0 ? 'checked' : ''}><img src="${DK.Art.url('fox')}" alt="${k}"></label>`).join('');
    hr.querySelectorAll('input').forEach((r) => r.addEventListener('change', () => f.querySelectorAll('.avatars img').forEach((im) => (im.src = DK.Art.url(r.value)))));
    f.querySelector('input[name=name]').value = '';
    setTimeout(() => f.querySelector('input[name=name]').focus(), 50);
  };
  const bindProfiles = () => {
    const f = $('#screen-profiles .new-child');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = f.querySelector('input[name=name]').value.trim(); if (!name) return;
      const av = (f.querySelector('input[name=avatar]:checked') || {}).value || 'pink';
      const hero = (f.querySelector('input[name=hero]:checked') || {}).value || 'fox';
      const nc = DK.Store.addChild(name, av);
      if (hero !== 'fox') nc.hero = hero;
      DK.Store.flush();
      f.classList.add('hidden'); UI.show('map');
    });
    f.querySelector('[data-cancel]').addEventListener('click', () => { if (DK.Store.children().length) f.classList.add('hidden'); });
  };

  // ---------- 冒險地圖 ----------
  const drawMapBg = () => {
    const svg = $('#screen-map .map-bg');
    if (DK.Art.custom.map_bg) { svg.innerHTML = `<image href="${DK.Art.url('map_bg')}" x="0" y="0" width="960" height="484" preserveAspectRatio="xMidYMid slice"/>`; return; }
    const pts = NODE_POS.map(([x, y]) => [x, y - 56]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [px, py] = pts[i - 1], [x, y] = pts[i]; d += ` Q${(px + x) / 2} ${Math.min(py, y) - 40} ${x} ${y}`; }
    const shelves = [[20, 30], [250, 20], [520, 26], [700, 120], [40, 250], [600, 380]];
    const BOOK = ['#ef476f', '#7b5cff', '#4fc7a2', '#ffb000', '#5b7cff'];
    const shelf = ([x, y], i) => {
      let books = '', bx = 8;
      for (let k = 0; bx < 112; k++) { const w = 10 + ((k * 7 + i) % 8), h = 22 + ((k * 13 + i) % 12); books += `<rect x="${bx}" y="${34 - h}" width="${w}" height="${h}" fill="${BOOK[(k + i) % 5]}" stroke="#3d2c5e" stroke-width="1.2"/>`; bx += w + 2; }
      return `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="124" height="80" rx="6" fill="#9c6b3f" stroke="#3d2c5e" stroke-width="2.5"/><rect x="5" y="5" width="114" height="31" fill="#6e4628"/><rect x="5" y="44" width="114" height="31" fill="#6e4628"/><g>${books}</g><g transform="translate(0 39)">${books}</g></g>`;
    };
    const stars = Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 149) % 960}" cy="${20 + ((i * 83) % 440)}" r="${1.5 + (i % 3)}" fill="#ffd166" opacity=".6"/>`).join('');
    svg.innerHTML = `<defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe8ff"/><stop offset=".5" stop-color="#e2d6fb"/><stop offset="1" stop-color="#cdbcf2"/></linearGradient></defs>
      <rect width="960" height="484" fill="url(#mg)"/>
      <path d="M0 300 Q240 270 480 300 T960 290 V484 H0Z" fill="#d6c7f5"/>
      ${stars}
      ${shelves.map(shelf).join('')}
      <path d="${d}" fill="none" stroke="#3d2c5e" stroke-width="24" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffd166" stroke-width="20" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8a5fd6" stroke-width="14" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#ffe27a" stroke-width="3" stroke-dasharray="2 16" stroke-linecap="round"/>
      <g transform="translate(890 20)"><path d="M-34 44 V4 Q0 -26 34 4 V44 Z" fill="#7b5cff" stroke="#3d2c5e" stroke-width="2.5"/><path d="M-22 44 V10 Q0 -10 22 10 V44 Z" fill="#3d2c5e"/><circle cx="12" cy="28" r="3" fill="#ffd166"/><path d="M0 -4 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1 z" fill="#ffd166" stroke="#3d2c5e" stroke-width="1.2"/></g>`;
  };
  UI.render.map = () => {
    const c = child(); if (!c) return UI.show('profiles');
    const m = MAP();
    $('#mapWho').innerHTML = `<span class="av-dot" style="--av:${AVATARS[c.avatar]}"><img src="${heroUrl(c)}" alt=""></span>${esc(c.name)}`;
    $('#mapTitle').textContent = `${m.name}・${m.sub}`;
    $('#btnPacks').innerHTML = `<img src="${DK.Art.url('pack')}" alt="">神秘書頁 ${c.packs}`;
    $('#btnPacks').classList.toggle('primary', c.packs > 0);
    drawMapBg();
    const nodes = $('#screen-map .nodes');
    nodes.innerHTML = m.stages.map((st, i) => {
      const u = isUnlocked(c, i), s = stageState(c, st.id);
      const [x, y] = NODE_POS[i];
      const kind = st.kind === 'boss' ? 'boss' : st.kind === 'elite' ? 'elite' : '';
      return `<button class="node ${kind} ${u.ok ? '' : 'locked'} ${s.stars ? 'done' : ''}" data-i="${i}" type="button" style="left:${(x / 960) * 100}%;top:${(y / 484) * 100}%">
        <span class="disc">${u.ok ? (st.kind === 'boss' ? `<img src="${DK.Art.url('boss')}" alt="">` : st.kind === 'elite' ? `<img src="${DK.Art.url('elite')}" alt="">` : i + 1) : `<img src="${DK.Art.url('lock')}" alt="鎖住">`}</span>
        <span class="lbl">${esc(st.name)}</span><span class="stars">${starsHtml(s.stars, 15)}</span></button>`;
    }).join('');
    nodes.querySelectorAll('.node').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.i), u = isUnlocked(c, i);
      if (!u.ok) { flash(u.why === 'parent' ? '家長已經把這一關鎖起來，先把前面的關卡練熟喔！' : '先過了前一關才能來這裡！'); return; }
      DK.Sound.tap(); openPrep(i);
    }));
    const due = DK.Review.countDue(c), pending = c.review.length;
    $('#reviewNote').innerHTML = due ? `<b>${due} 隻錯題菁英怪</b>帶著上次答錯的題目回來了，下一關會出現！` : pending ? `有 ${pending} 題答錯的題目，過幾天會變成發光的錯題菁英怪回來。` : '目前沒有要複習的錯題，太棒了！';
    $('#fragNote').innerHTML = `<img src="${DK.Art.url('fragment')}" alt="">書頁碎片 ${c.fragments} / ${DK.FRAGMENTS_PER_PACK}`;
  };
  const flash = (msg) => {
    let t = $('#flashMsg'); if (!t) { t = document.createElement('div'); t.id = 'flashMsg'; t.className = 'flash'; $('#stage').appendChild(t); }
    t.textContent = msg; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  };
  UI.flash = flash;

  // ---------- 關卡準備 ----------
  let prep = { i: 0, mode: 'normal', deck: [] };
  const openPrep = (i) => {
    const c = child();
    prep.i = i;
    prep.deck = (c.deck || []).filter((k) => c.cards[k]).slice(0, 5);
    if (!prep.deck.length) prep.deck = Object.keys(c.cards).slice(0, 5);
    UI.show('prep');
  };
  UI.render.prep = () => {
    const c = child(), st = MAP().stages[prep.i], s = stageState(c, st.id);
    $('#prepTitle').textContent = `第 ${prep.i + 1} 關　${st.name}`;
    const kindText = st.kind === 'boss' ? 'Boss 卡牌對戰：回合制，慢慢想沒關係。' : st.kind === 'elite' ? '菁英關：發光的菁英怪有護盾，要點它答題才打得破。' : '守塔關：點幻想生物答題，答對就施放魔法。';
    // 這關會出現的墨水怪；第一次出現的新墨水怪標「新！」並說明打法
    const types = st.waves ? [...new Set(st.waves.filter((w) => w.type).map((w) => w.type))] : [];
    const firstAt = (t) => MAP().stages.findIndex((x) => x.waves && x.waves.some((w) => w.type === t));
    const fresh = types.filter((t) => DK.MONSTER_INFO[t] && DK.MONSTER_INFO[t].isNew && firstAt(t) === prep.i);
    const monHtml = types.length ? `<div class="mon-intro">${types.map((t) => { const mi = DK.MONSTER_INFO[t] || { name: t }; return `<span class="mon-chip${fresh.includes(t) ? ' new' : ''}${mi.boss ? ' boss' : ''}"><img src="${DK.Art.url(DK.Art.monster[t] || t)}" alt="">${esc(mi.name)}${fresh.includes(t) ? '<i>新！</i>' : ''}</span>`; }).join('')}</div>${fresh.map((t) => `<p class="mon-tip"><b>${esc(DK.MONSTER_INFO[t].name)}</b>：${esc(DK.MONSTER_INFO[t].desc)}</p>`).join('')}` : '';
    $('#prepInfo').innerHTML = `<p class="kind">${kindText}</p>${monHtml}<div class="stars-big">${starsHtml(s.stars, 26)}</div>
      <ul class="topics">${Object.keys(st.topics).map((t) => `<li><b>${esc(DK.Q.topics[t].name)}</b><span class="tier t${DK.Adaptive.tier(c, t)}">${DK.TIER_NAME[DK.Adaptive.tier(c, t)]}</span></li>`).join('')}</ul>`;
    const modes = $('#screen-prep .modes');
    modes.innerHTML = Object.entries(DK.MODES).map(([k, m]) => `<button class="mode ${k === prep.mode ? 'on' : ''}" data-m="${k}" type="button"><b>${m.name}</b><span>${k === 'easy' ? '答題時遊戲會停下來' : k === 'normal' ? '答題時遊戲變慢動作' : '墨水怪更多更快更硬'}</span><span class="rw">獎勵 ${'★'.repeat(m.reward)}</span></button>`).join('');
    modes.querySelectorAll('.mode').forEach((b) => b.addEventListener('click', () => { prep.mode = b.dataset.m; DK.Sound.tap(); UI.render.prep(); }));
    $('#deckTitle').textContent = `帶 ${prep.deck.length} / 5 張卡出發（點卡片選擇）`;
    const owned = Object.keys(DK.CARDS).filter((k) => c.cards[k]);
    const dp = $('#screen-prep .deck-pick');
    dp.innerHTML = owned.map((k) => {
      const card = DK.CARDS[k], on = prep.deck.includes(k), pw = DK.cardPower(c, k);
      return `<button class="mini-card r${card.rarity} ${on ? 'on' : ''}" data-k="${k}" type="button"><img src="${DK.Art.url(card.art)}" alt=""><b>${esc(card.name)}</b><span>Lv.${pw.level}　${st.kind === 'boss' ? esc(card.battle.text) : esc(card.desc)}</span>${on ? `<i>${prep.deck.indexOf(k) + 1}</i>` : ''}</button>`;
    }).join('');
    dp.querySelectorAll('.mini-card').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k, at = prep.deck.indexOf(k);
      if (at >= 0) { if (prep.deck.length > 1) prep.deck.splice(at, 1); }
      else if (prep.deck.length < 5) prep.deck.push(k);
      else flash('最多帶 5 張卡，先取消一張再選。');
      DK.Sound.tap(); UI.render.prep();
    }));
  };
  const startStage = () => {
    const c = child(), st = MAP().stages[prep.i];
    c.deck = prep.deck.slice(); DK.Store.touch(c);
    const opts = { child: c, stage: st, stageIndex: prep.i, mode: prep.mode, deck: prep.deck.slice(), onEnd: (r) => finishStage(r), onPause: () => pause(true) };
    if (st.kind === 'boss') { setBg('#screen-boss', 'boss_bg', 'rgba(255, 255, 255, .38)'); UI.show('boss'); DK.Boss.start(opts); }
    else { UI.show('td'); DK.TD.start(opts); }
  };
  const pause = (p) => { DK.TD.setPaused(p); $('#pauseMenu').classList.toggle('hidden', !p); };

  // ---------- 結算 ----------
  const finishStage = (r) => {
    DK.TD.stop(); DK.Boss.stop();
    const c = child(), st = MAP().stages[prep.i], m = DK.MODES[prep.mode];
    const ss = c.progress.stages[st.id] || (c.progress.stages[st.id] = { stars: 0, clears: 0 });
    const first = r.win && !ss.clears;
    let frag = Math.floor(r.correct / 5);
    if (r.win) { frag += r.stars + (m.reward - 1); ss.clears++; ss.stars = Math.max(ss.stars, r.stars); ss.bestMode = prep.mode; }
    c.fragments += frag;
    let packs = 0;
    while (c.fragments >= DK.FRAGMENTS_PER_PACK) { c.fragments -= DK.FRAGMENTS_PER_PACK; c.packs++; packs++; }
    let newCard = null;
    if (first && st.firstReward) { newCard = st.firstReward; addCard(c, newCard); }
    if (first && st.kind === 'boss') { c.packs++; packs++; }
    DK.Store.touch(c); DK.Store.flush();
    const title = r.win ? (st.kind === 'boss' ? `打倒${st.boss.name}了！` : '守住數字之書了！') : (st.kind === 'boss' ? `${st.boss.name}好強，再試一次！` : r.why === 'glutton' ? '大胃書蟲把數字之書吃掉了，再試一次！' : '書頁被偷光了，再試一次！');
    setBg('#screen-result', r.win ? 'win_bg' : null); // 輸的時候不用勝利背景
    const box = $('#screen-result .result');
    box.innerHTML = `<img class="res-hero" src="${r.win ? heroUrl(c) : DK.Art.url(r.why === 'glutton' ? 'glutton' : 'ink')}" alt=""><h2>${title}</h2>
      <div class="stars-big">${starsHtml(r.stars, 44)}</div>
      <ul class="res-stats"><li>答對 <b>${r.correct}</b> 題</li><li>答錯 <b>${r.wrong}</b> 題</li>${r.bestCombo ? `<li>最高連擊 <b>${r.bestCombo}</b></li>` : ''}${r.reviewed ? `<li>錯題複習完成 <b>${r.reviewed}</b></li>` : ''}</ul>
      <div class="rewards">${frag ? `<span><img src="${DK.Art.url('fragment')}" alt="">書頁碎片 +${frag}</span>` : ''}${packs ? `<span><img src="${DK.Art.url('pack')}" alt="">神秘書頁 +${packs}</span>` : ''}${newCard ? `<span class="new"><img src="${DK.Art.url(DK.CARDS[newCard].art)}" alt="">新卡：${esc(DK.CARDS[newCard].name)}</span>` : ''}</div>
      ${r.wrong ? '<p class="note">答錯的題目過幾天會變成發光的錯題菁英怪回來，打倒它就複習完成了。</p>' : ''}
      <div class="row center"><button class="btn" id="resAgain" type="button">再玩一次</button>${c.packs ? '<button class="btn primary" id="resPack" type="button">打開神秘書頁</button>' : ''}<button class="btn primary" id="resMap" type="button">回地圖</button></div>`;
    UI.show('result');
    $('#resAgain').onclick = () => startStage();
    $('#resMap').onclick = () => UI.show('map');
    if ($('#resPack')) $('#resPack').onclick = () => UI.show('pack');
  };
  const addCard = (c, k) => {
    const cur = c.cards[k];
    if (cur) { cur.count++; cur.level = Math.min(DK.MAX_LEVEL, cur.level + 1); return 'up'; }
    c.cards[k] = { level: 1, count: 1 }; return 'new';
  };

  // ---------- 卡牌圖鑑 ----------
  UI.render.cards = () => {
    const c = child();
    $('#btnOpenPack').innerHTML = `打開神秘書頁（${c.packs}）`;
    $('#btnOpenPack').disabled = !c.packs;
    $('#screen-cards .elements').innerHTML = Object.entries(DK.ELEMENTS).map(([k, e]) => {
      const n = c.stats.byElement[k] || 0, bonus = Math.min(30, Math.floor(n / 10));
      return `<div class="el ${e.active ? '' : 'off'}" style="--el:${e.color}"><b>${e.name}屬性</b><span>${e.active ? `答對 ${n} 題・卡牌 +${bonus}%` : '之後開放'}</span></div>`;
    }).join('');
    $('#screen-cards .collection').innerHTML = Object.entries(DK.CARDS).map(([k, card]) => {
      const own = c.cards[k];
      return `<div class="card r${card.rarity} ${own ? '' : 'unknown'}" style="--el:${DK.ELEMENTS[card.element].color}">
        <div class="card-top"><span>${DK.RARITY[card.rarity]}</span><span>${own ? 'Lv.' + own.level : ''}</span></div>
        <img src="${DK.Art.url(card.art)}" alt=""><b>${own ? esc(card.name) : '？？？'}</b>
        <p>${own ? esc(card.desc) : card.bossOnly ? '打倒算盤蟲王才拿得到' : '打開神秘書頁可能孵出'}</p>
        ${own ? `<p class="bt">卡牌戰：${esc(card.battle.text)}</p>` : ''}</div>`;
    }).join('');
  };

  // ---------- 打開神秘書頁（卡包） ----------
  UI.render.pack = () => {
    const c = child();
    $('#screen-pack .pack-btn img').src = DK.Art.url('pack');
    $('#screen-pack .pack-btn').classList.toggle('hidden', !c.packs);
    $('#screen-pack .pack-tip').textContent = c.packs ? `你有 ${c.packs} 張神秘書頁，點一下打開！` : '沒有神秘書頁了。多答題、拿星星就能得到書頁碎片，5 張碎片換 1 張神秘書頁。';
    $('#screen-pack .pack-cards').innerHTML = '';
    $('#screen-pack .pack-actions').classList.toggle('hidden', !!c.packs);
    $('#btnPackMore').classList.add('hidden');
  };
  const rollCard = () => {
    const r = Math.random(), rar = r < 0.1 ? 3 : r < 0.4 ? 2 : 1;
    const pool = DK.PACK_POOL.filter((k) => DK.CARDS[k].rarity === rar);
    return DK.pick(pool.length ? pool : DK.PACK_POOL);
  };
  const openPack = () => {
    const c = child(); if (!c.packs) return;
    c.packs--; DK.Sound.win();
    const got = [rollCard(), rollCard()].map((k) => ({ k, how: addCard(c, k) }));
    DK.Store.touch(c); DK.Store.flush();
    $('#screen-pack .pack-btn').classList.add('hidden');
    $('#screen-pack .pack-tip').textContent = '孵出來了！';
    $('#screen-pack .pack-cards').innerHTML = got.map(({ k, how }, i) => {
      const card = DK.CARDS[k];
      return `<div class="card flip r${card.rarity}" style="--el:${DK.ELEMENTS[card.element].color};animation-delay:${i * 0.25}s"><div class="card-top"><span>${DK.RARITY[card.rarity]}</span><span>Lv.${c.cards[k].level}</span></div><img src="${DK.Art.url(card.art)}" alt=""><b>${esc(card.name)}</b><p class="tag">${how === 'new' ? '新卡！' : '升級了！'}</p></div>`;
    }).join('');
    $('#screen-pack .pack-actions').classList.remove('hidden');
    const more = $('#btnPackMore');
    more.classList.toggle('hidden', !c.packs); more.textContent = `再開一張（${c.packs}）`;
  };

  // ---------- 家長設定 ----------
  const parentGate = () => {
    const a = DK.rand(12, 19), b = DK.rand(3, 9);
    DK.Ask.open({ prompt: `家長確認：請算出 ${a} × ${b} = ？`, type: 'num', answer: a * b, hint: '這一頁是給家長用的喔。', tier: 0, isReview: false },
      { title: '家長專區', cancelable: true, onDone: (ok) => { if (ok) UI.show('parent'); }, onCancel: () => {} });
  };
  UI.render.parent = () => {
    const c = child(), d = DK.Store.data, st = MAP().stages, cloud = DK.Store.cloud;
    const topics = Object.keys(DK.Q.topics);
    const box = $('#screen-parent .parent');
    const cloudHtml = DK.SINGLE_FILE ? '<p>這是試玩網頁版，進度只存在這個瀏覽器。正式版放到 GitHub Pages 並設定 Firebase 後，可以用家長的 Google 帳號登入雲端存檔。</p>'
      : !cloud.configured() ? '<p>雲端存檔尚未設定：建好 Firebase 專案、把設定貼進 <code>js/firebase-config.js</code> 後，這裡會出現 Google 登入按鈕。</p>'
      : cloud.user ? `<p>已登入：${esc(cloud.user.displayName || '')}（${esc(cloud.user.email || '')}）</p><button class="btn" id="pSignOut" type="button">登出</button>`
      : '<p>用家長的 Gmail 登入後，進度會存到雲端，換裝置也能接著玩。</p><button class="btn primary" id="pSignIn" type="button">用 Google 登入</button>';
    box.innerHTML = `
      <div class="pcol">
        <section><h3>${esc(c.name)} 的設定</h3>
          <label>鎖定單元<select id="pLock"><option value="0">不鎖定（照順序過關解鎖）</option>${st.map((s, i) => `<option value="${i + 1}" ${c.settings.lockUpTo === i + 1 ? 'selected' : ''}>只開放到第 ${i + 1} 關：${esc(s.name)}</option>`).join('')}</select></label>
          <label>錯題多久後回來<select id="pDelay">${[[0, '立刻（測試用）'], [1, '1 天後'], [2, '2 天後'], [3, '3 天後']].map(([v, t]) => `<option value="${v}" ${c.settings.reviewDelayDays === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <label class="check"><input type="checkbox" id="pSound" ${c.settings.sound !== false ? 'checked' : ''}> 音效</label>
          <p class="note">錯題：${c.review.length} 題，其中 ${DK.Review.countDue(c)} 題已經可以複習。</p>
        </section>
        <section><h3>帳號與存檔</h3>${cloudHtml}
          <div class="row"><button class="btn small" id="pExport" type="button">複製存檔文字</button><button class="btn small danger" id="pReset" type="button">清除 ${esc(c.name)} 的進度</button></div>
          <textarea id="pExportBox" class="hidden" readonly></textarea>
        </section>
      </div>
      <div class="pcol">
        <section><h3>學習紀錄</h3>
          <table class="ptable"><thead><tr><th>主題</th><th>難度</th><th>答對</th><th>答錯</th></tr></thead><tbody>
          ${topics.map((t) => { const s = c.stats.byTopic[t] || { correct: 0, wrong: 0 }; return `<tr><td>${esc(DK.Q.topics[t].name)}<small>${esc(DK.Q.topics[t].code)}</small></td><td>${DK.TIER_NAME[DK.Adaptive.tier(c, t)]}</td><td>${s.correct}</td><td>${s.wrong}</td></tr>`; }).join('')}
          </tbody></table>
          <p class="note">總共答對 ${c.stats.correct} 題、答錯 ${c.stats.wrong} 題。難度會自動調整：連對 3 題升一級，連錯 2 題降一級。</p>
        </section>
      </div>`;
    const save = () => { DK.Store.touch(c); };
    $('#pLock').onchange = (e) => { c.settings.lockUpTo = Number(e.target.value); save(); };
    $('#pDelay').onchange = (e) => { c.settings.reviewDelayDays = Number(e.target.value); c.review.forEach((r) => (r.dueAt = Math.min(r.dueAt, (r.addedAt || DK.now()) + c.settings.reviewDelayDays * DK.DAY))); save(); };
    $('#pSound').onchange = (e) => { c.settings.sound = e.target.checked; save(); };
    $('#pExport').onclick = () => {
      const ta = $('#pExportBox'); ta.value = DK.Store.exportText(); ta.classList.remove('hidden'); ta.select();
      try { navigator.clipboard.writeText(ta.value).then(() => flash('已複製存檔文字'), () => {}); } catch (e) { /* 手動複製 */ }
    };
    $('#pReset').onclick = async () => {
      if (!(await UI.confirm(`確定要清除 ${c.name} 的全部進度、卡牌和錯題嗎？清除後無法復原。`))) return;
      await DK.Store.removeChild(c.id);
      const fresh = DK.Store.addChild(c.name, c.avatar); if (c.hero) fresh.hero = c.hero; DK.Store.flush();
      flash(`已重新開始 ${fresh.name} 的進度`); UI.show('map');
    };
    if ($('#pSignIn')) $('#pSignIn').onclick = () => cloudSignIn();
    if ($('#pSignOut')) $('#pSignOut').onclick = () => cloud.signOut();
  };

  // ---------- 綁定按鈕 ----------
  UI.bind = () => {
    DK.$$('[data-go]').forEach((b) => b.addEventListener('click', () => { DK.Sound.tap(); UI.show(b.dataset.go); }));
    $('#btnStart').onclick = () => { DK.Sound.tap(); UI.show(DK.Store.child() ? 'map' : 'profiles'); };
    $('#btnFull').onclick = () => { const r = document.documentElement; (r.requestFullscreen ? r.requestFullscreen() : Promise.reject()).catch(() => flash('這個瀏覽器不能切換全螢幕')); };
    $('#mapWho').onclick = () => UI.show('profiles');
    $('#btnPacks').onclick = () => UI.show('pack');
    $('#btnCards').onclick = () => UI.show('cards');
    $('#btnParent').onclick = () => parentGate();
    $('#btnGo').onclick = () => { DK.Sound.tap(); startStage(); };
    $('#btnOpenPack').onclick = () => UI.show('pack');
    $('#screen-pack .pack-btn').onclick = () => openPack();
    $('#btnPackMore').onclick = () => { UI.render.pack(); };
    $('#btnPause').onclick = () => pause(true);
    DK.$$('#pauseMenu [data-pause]').forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.pause; pause(false);
      if (a === 'restart') { DK.TD.stop(); startStage(); }
      if (a === 'quit') { DK.TD.stop(); DK.Ask.close(); UI.show('map'); }
    }));
    $('#btnBossQuit').onclick = async () => { if (await UI.confirm('要離開這場對戰嗎？這場的進度不會保留。')) { DK.Boss.stop(); DK.Ask.close(); UI.show('map'); } };
    document.addEventListener('keydown', (e) => { if (UI.cur === 'boss') DK.Boss.key(e); });
    bindProfiles();
  };
  DK.UI = UI;
})(window.DK);
