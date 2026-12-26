// 各個畫面：開始、選角色、冒險地圖、關卡準備、結算、卡牌圖鑑、打開神秘書頁、家長設定。
// 培育屋（mbh-v56，2026-12-25）：關卡準備（在培育屋陪蛋的卡不能選）、卡牌圖鑑（陪蛋標示、培育寶寶 0/12、寶寶的提示）。
(function (DK) {
  const $ = DK.$, esc = DK.esc;
  // 現在看的是哪一本書（地圖上方分頁切換，記在小孩的 settings.book；不認得的值一律回到數字之書）
  const mapIdOf = (c) => (c && c.settings && DK.MAPS[c.settings.book] ? c.settings.book : 'g2-math-1');
  const MAP = () => DK.MAPS[mapIdOf(DK.Store.child())];
  const lockOf = (c, m) => (c.settings.lock && c.settings.lock[m.id]) || 0; // 家長鎖關卡：每本書分開
  const AVATARS = { pink: '#ffd6e6', mint: '#bdf0e4', lemon: '#fff1a8', lavender: '#e0d4ff', sky: '#cdeaff' };
  // 關卡按鈕位置（地圖區 960×484）；某本書的背景圖有畫好路線時，可以在地圖資料寫自己的 nodePos
  const NODE_POS = [[90, 410], [210, 340], [340, 400], [450, 305], [560, 220], [690, 290], [800, 200], [890, 100]];

  // ---------- 畫面切換 ----------
  const UI = {
    cur: 'title',
    show(name) {
      DK.$$('.screen').forEach((s) => s.classList.add('hidden'));
      $('#screen-' + name).classList.remove('hidden');
      this.cur = name;
      const r = this.render[name]; if (r) r();
      if (DK.Music) DK.Music.sync(); // 換畫面時更新音樂按鈕的字，音樂也跟著換曲風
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
    const m = MAP(), st = m.stages, lock = lockOf(c, m);
    if (lock && i + 1 > lock) return { ok: false, why: 'parent' };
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
  // ---- 帳號開通（試玩、申請、核准） ----
  // 存檔說明：依登入和核准的狀態
  const saveNoteText = () => {
    const st = DK.Store, p = st.data.parent;
    if (st.access === 'local') return '進度存在這台裝置上（家長設定可以改成 Google 登入雲端存檔）。';
    if (st.access === 'pending') return '已登入，但這個帳號還沒開通雲端存檔，進度只留到關掉這個分頁。';
    if (st.access === 'pending-offline') return '已登入，但雲端暫時連不上，進度先留在這個分頁。';
    if (st.access === 'ok') return st.cloudBlocked ? '已登入，但雲端進度暫時讀不到，先用這台裝置的進度。' : `已用 ${p.displayName} 的 Google 帳號登入，進度會存到雲端。`;
    return '不登入也可以直接玩，但進度只留到關掉這個分頁。要存進度，請用 Google 登入（帳號要先經過管理者核准）。登入只會存家長的 Google 名字、Email 和遊戲進度，說明在家長專區。';
  };
  // 帳號還沒核准時的說明和按鈕（開頭畫面和家長專區都用這一塊）
  const accessBoxHtml = () => {
    const st = DK.Store, u = st.cloud.user;
    if (!u || st.access !== 'pending') return '';
    return `<div class="access-box"><b>這個 Google 帳號（${esc(u.displayName || u.email || '')}）還沒開通雲端存檔</b>
      <p>可以繼續試玩，但進度只留到關掉這個分頁。${st.requested ? '已經送出申請，等管理者核准後按「重新檢查」。' : '按「申請開通」，等管理者核准。'}</p>
      <p class="note">申請時會把你的 Google 名字和 Email 給管理者看，只用來核准，不會給別人。</p>
      <div class="row center">${st.requested ? '<button class="btn" type="button" disabled>已送出申請</button>' : '<button class="btn primary" type="button" data-acc="req">申請開通</button>'}
      <button class="btn" type="button" data-acc="check">重新檢查</button><button class="btn ghost" type="button" data-acc="out">登出</button></div></div>`;
  };
  const bindAccessBox = (root) => {
    root.querySelectorAll('[data-acc]').forEach((b) => (b.onclick = async () => {
      DK.Sound.tap(); const a = b.dataset.acc; b.disabled = true;
      try {
        if (a === 'req') { await DK.Store.requestAccess(); flash('已送出申請，等管理者核准'); }
        if (a === 'check') flash((await DK.Store.recheckAccess()) ? '已開通雲端存檔！進度會存到雲端了' : '還沒核准，晚一點再試');
        if (a === 'out') { await DK.Store.signOutAndClear(); flash('已登出，可以繼續試玩（進度只留到關掉這個分頁）'); }
      } catch (e) { flash('沒有完成：' + (e.code || e.message)); }
      if (UI.cur) UI.show(UI.cur);
    }));
  };
  // 管理者：家長專區裡的核准名單（只有 admins 名單裡的帳號看得到）
  const fmtAt = (t) => { if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const who = (r) => `<div class="adm-who"><b>${esc(r.name || '（沒有名字）')}</b><span>${esc(r.email || ('代號 …' + String(r.uid).slice(-6)))}</span></div>`;
  const renderAdmin = async () => {
    const box = $('#pAdmin .adm-list'); if (!box) return;
    let lists;
    try { lists = await DK.Store.cloud.listAccess(); }
    catch (e) { box.innerHTML = `<p class="note warn">名單讀不到：${esc(e.code || e.message)}</p>`; return; }
    if (!$('#pAdmin .adm-list')) return;
    const { requests, approved } = lists;
    box.innerHTML = `<h4>申請中（${requests.length}）</h4>${requests.length ? requests.map((r, i) => `<div class="adm-row">${who(r)}<small>${fmtAt(r.at)}</small>
        <button class="btn small primary" type="button" data-adm="ok" data-i="${i}">核准</button><button class="btn small" type="button" data-adm="no" data-i="${i}">拒絕</button></div>`).join('') : '<p class="note">目前沒有人申請。</p>'}
      <h4>已核准（${approved.length}）</h4>${approved.map((r, i) => `<div class="adm-row">${who(r)}<small>${fmtAt(r.at)}</small>
        <button class="btn small danger" type="button" data-adm="rm" data-i="${i}">取消核准</button></div>`).join('') || '<p class="note">還沒有核准任何帳號。</p>'}
      <div class="row"><button class="btn small" type="button" data-adm="reload">重新整理名單</button></div>`;
    box.querySelectorAll('[data-adm]').forEach((b) => (b.onclick = async () => {
      const a = b.dataset.adm, i = Number(b.dataset.i);
      try {
        if (a === 'ok') { await DK.Store.cloud.approve(requests[i]); flash(`已核准 ${requests[i].name || requests[i].email}`); }
        if (a === 'no') { if (!(await UI.confirm(`要拒絕 ${requests[i].name || requests[i].email} 的申請嗎？`))) return; await DK.Store.cloud.deny(requests[i].uid); flash('已拒絕這個申請'); }
        if (a === 'rm') {
          if (!(await UI.confirm(`要取消 ${approved[i].name || approved[i].email || '這個帳號'} 的核准嗎？取消後這個帳號就不能再存雲端（已經存的進度不會刪掉）。`))) return;
          await DK.Store.cloud.revoke(approved[i].uid); flash('已取消核准');
        }
      } catch (e) { flash('沒有完成：' + (e.code || e.message)); }
      renderAdmin();
    }));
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
    $('#saveNote').textContent = saveNoteText();
    let ab = $('#titleAccess');
    if (!ab) { ab = document.createElement('div'); ab.id = 'titleAccess'; $('#saveNote').after(ab); }
    ab.innerHTML = accessBoxHtml(); bindAccessBox(ab);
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
    // 沒登入、這台裝置又沒有角色（登出或無痕視窗）：先提示登入找回進度，不自動跳出新增表單，免得多建一個同名角色
    const cloud = DK.Store.cloud, askLogin = !kids.length && !DK.SINGLE_FILE && cloud.configured() && !cloud.user;
    if (askLogin) {
      const tip = document.createElement('div'); tip.className = 'login-first';
      tip.innerHTML = `<b>以前用 Google 登入存過進度嗎？先登入，進度就會回來。</b>
        <p>不登入也可以按「新增小魔法師」直接玩，但關掉這個分頁後進度不會留下。新的 Google 帳號要先申請，等管理者核准才能存。</p>
        <button class="btn primary" id="btnProfilesLogin" type="button">用 Google 登入</button>`;
      box.prepend(tip);
      tip.querySelector('#btnProfilesLogin').onclick = () => { DK.Sound.tap(); cloudSignIn(); };
      $('#screen-profiles .new-child').classList.add('hidden');
    } else if (!kids.length) openNew(); else $('#screen-profiles .new-child').classList.add('hidden');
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
    // 有 3D 地圖背景：整張鋪滿地圖畫面（標題列和下方說明浮在圖上），這裡的 svg 留空
    // 每本書有自己的背景（文字之書是 map_bg_zh）；那張圖還沒放進 art/ 時先借用數字之書的背景
    const m = MAP(), bgKey = DK.Art.custom[m.bg] ? m.bg : 'map_bg';
    setBg('#screen-map', bgKey);
    $('#screen-map').dataset.book = m.id;
    if (DK.Art.custom[bgKey]) { svg.innerHTML = ''; return; }
    const pts = (m.nodePos || NODE_POS).map(([x, y]) => [x, y - 56]);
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
    // 標題列：書本分頁（數學、國語、英語、生活，分頁只寫科目），點了就換地圖；下面小字寫完整書名（2026-12-16 改）
    $('#mapTitle').innerHTML = `<span class="book-tabs">${(DK.MAP_ORDER || [m.id]).map((id) => { const b = DK.MAPS[id]; return `<button class="book-tab ${id === m.id ? 'on' : ''}" data-book="${id}" type="button" title="${esc(b.book)}" style="--el:${DK.ELEMENTS[b.element].color}">${esc(b.short || b.book)}</button>`; }).join('')}</span><small class="book-sub">${esc(m.book)}・${esc(m.sub)}</small>`;
    $('#mapTitle').querySelectorAll('.book-tab').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.book === m.id) return;
      c.settings.book = b.dataset.book; DK.Store.touch(c); DK.Sound.tap(); UI.render.map();
    }));
    $('#btnPacks').innerHTML = `<img src="${DK.Art.url('pack')}" alt="">神秘書頁 ${c.packs}`;
    $('#btnPacks').classList.toggle('primary', c.packs > 0);
    drawMapBg();
    const nodes = $('#screen-map .nodes');
    nodes.innerHTML = m.stages.map((st, i) => {
      const u = isUnlocked(c, i), s = stageState(c, st.id);
      const [x, y] = (m.nodePos || NODE_POS)[i];
      const kind = st.kind === 'boss' ? 'boss' : st.kind === 'elite' ? 'elite' : '';
      return `<button class="node ${kind} ${u.ok ? '' : 'locked'} ${s.stars ? 'done' : ''}" data-i="${i}" type="button" style="left:${(x / 960) * 100}%;top:${(y / 484) * 100}%">
        <span class="disc">${u.ok ? (st.kind === 'boss' ? `<img src="${DK.Art.url((st.boss && st.boss.art) || 'boss')}" alt="">` : st.kind === 'elite' ? `<img src="${DK.Art.url('elite')}" alt="">` : i + 1) : `<img src="${DK.Art.url('lock')}" alt="鎖住">`}</span>
        <span class="lbl">${esc(st.name)}</span><span class="stars">${starsHtml(s.stars, 15)}</span></button>`;
    }).join('') + mapHeroHtml(c, m);
    nodes.querySelectorAll('.node').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.i), u = isUnlocked(c, i);
      if (!u.ok) { flash(u.why === 'parent' ? '家長已經把這一關鎖起來，先把前面的關卡練熟喔！' : '先過了前一關才能來這裡！'); return; }
      DK.Sound.tap(); openPrep(i);
    }));
    const due = DK.Review.countDue(c), pending = c.review.length;
    $('#reviewNote').innerHTML = due ? `<b>${due} 隻錯題菁英怪</b>帶著上次答錯的題目回來了，下一關會出現！` : pending ? `有 ${pending} 題答錯的題目，過幾天會變成發光的錯題菁英怪回來。` : '目前沒有要複習的錯題，太棒了！';
    $('#fragNote').innerHTML = `<img src="${DK.Art.url('fragment')}" alt="">書頁碎片 ${c.fragments} / ${DK.FRAGMENTS_PER_PACK}`;
    if (DK.Daily) DK.Daily.renderButton(c, () => { if (UI.cur === 'map') UI.render.map(); }); // 今日任務按鈕
  };
  // 地圖上：主角站在「現在要打的那一關」旁邊，慢慢呼吸（只是裝飾，點不到）
  const mapHeroHtml = (c, m) => {
    const open = m.stages.map((st, i) => i).filter((i) => isUnlocked(c, i).ok);
    const cur = open.find((i) => !stageState(c, m.stages[i].id).stars) ?? (open.length ? open[open.length - 1] : -1); // 第一個還沒過的關；全部過了就站在最後一關
    if (cur < 0) return '';
    const [x, y] = (m.nodePos || NODE_POS)[cur], [hx, hy] = m.heroPos ? m.heroPos[cur] : [Math.min(925, x + 46), y + 6]; // 地圖有 heroPos 就站在指定的空位
    return `<img class="map-hero" src="${heroUrl(c)}" alt="" style="left:${(hx / 960) * 100}%;top:${(hy / 484) * 100}%">`;
  };
  const flash = (msg) => {
    let t = $('#flashMsg'); if (!t) { t = document.createElement('div'); t.id = 'flashMsg'; t.className = 'flash'; $('#stage').appendChild(t); }
    t.textContent = msg; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  };
  UI.flash = flash;

  // ---------- 關卡準備 ----------
  let prep = { i: 0, mode: 'normal', deck: [] };
  const away = (c, k) => !!(DK.Breed && DK.Breed.isAway(c, k)); // 培育屋：在培育屋陪蛋的卡
  const openPrep = (i) => {
    const c = child();
    prep.i = i;
    const hatched = (k) => c.cards[k] && DK.CARDS[k] && !DK.isEgg(c, k) && !away(c, k); // 蛋還不能上場；在培育屋陪蛋的卡也不能（培育屋）
    prep.deck = (c.deck || []).filter(hatched).slice(0, 5);
    if (!prep.deck.length) prep.deck = Object.keys(c.cards).filter(hatched).slice(0, 5);
    UI.show('prep');
  };
  // mbh-v50：三種難度各拿了幾星（舊存檔沒有 ms 的，js/ultimate.js 會先把已經 3 星的算成輕鬆 3 星）
  const modeStarsHtml = (s) => { const ms = s.ms || {}; return `<p class="mode-stars">${Object.entries(DK.MODES).map(([k, m]) => `<span>${m.name} ${'★'.repeat(ms[k] || 0)}${'☆'.repeat(3 - (ms[k] || 0))}</span>`).join('')}</p>`; };
  UI.render.prep = () => {
    const c = child(), st = MAP().stages[prep.i], s = stageState(c, st.id);
    $('#prepTitle').textContent = `第 ${prep.i + 1} 關　${st.name}`;
    const kindText = st.kind === 'boss' ? 'Boss 卡牌對戰：回合制，慢慢想沒關係。' : st.kind === 'elite' ? '菁英關：發光的菁英怪有護盾，要點它答題才打得破。' : '保衛戰：先答題，答對一題就選一張卡放上魔法陣。卡牌會自己攻擊，點卡牌答對就放絕招！';
    // 這關會出現的墨水怪；第一次出現的新墨水怪標「新！」並說明打法
    const types = st.waves ? [...new Set(st.waves.filter((w) => w.type).map((w) => w.type))] : [];
    const firstAt = (t) => MAP().stages.findIndex((x) => x.waves && x.waves.some((w) => w.type === t));
    const fresh = types.filter((t) => DK.MONSTER_INFO[t] && DK.MONSTER_INFO[t].isNew && firstAt(t) === prep.i);
    const monHtml = types.length ? `<div class="mon-intro">${types.map((t) => { const mi = DK.MONSTER_INFO[t] || { name: t }; return `<span class="mon-chip${fresh.includes(t) ? ' new' : ''}${mi.boss ? ' boss' : ''}"><img src="${DK.Art.url(DK.Art.monster[t] || t)}" alt="">${esc(mi.name)}${fresh.includes(t) ? '<i>新！</i>' : ''}</span>`; }).join('')}</div>${fresh.map((t) => `<p class="mon-tip"><b>${esc(DK.MONSTER_INFO[t].name)}</b>：${esc(DK.MONSTER_INFO[t].desc)}</p>`).join('')}` : '';
    $('#prepInfo').innerHTML = `<p class="kind">${kindText}</p>${monHtml}<div class="stars-big">${starsHtml(s.stars, 26)}</div>${modeStarsHtml(s)}
      <ul class="topics">${Object.keys(st.topics).map((t) => `<li><b>${esc(DK.Q.topics[t].name)}</b><span class="tier t${DK.Adaptive.tier(c, t)}">${DK.TIER_NAME[DK.Adaptive.tier(c, t)]}</span></li>`).join('')}</ul>`;
    const modes = $('#screen-prep .modes');
    modes.innerHTML = Object.entries(DK.MODES).map(([k, m]) => `<button class="mode ${k === prep.mode ? 'on' : ''}" data-m="${k}" type="button"><b>${m.name}</b><span>${k === 'easy' ? '答題時遊戲會停下來' : k === 'normal' ? '答題時遊戲變慢動作' : '墨水怪更多更快更硬'}</span><span class="rw">獎勵 ${'★'.repeat(m.reward)}</span></button>`).join('');
    modes.querySelectorAll('.mode').forEach((b) => b.addEventListener('click', () => { prep.mode = b.dataset.m; DK.Sound.tap(); UI.render.prep(); }));
    $('#deckTitle').textContent = `帶 ${prep.deck.length} / 5 張卡出發（點卡片選擇）`;
    const owned = Object.keys(DK.CARDS).filter((k) => c.cards[k] && !DK.isEgg(c, k) && !away(c, k));
    const awayN = Object.keys(DK.CARDS).filter((k) => c.cards[k] && !DK.isEgg(c, k) && away(c, k)).length;
    const eggs = Object.keys(DK.CARDS).filter((k) => DK.isEgg(c, k)).length;
    const dp = $('#screen-prep .deck-pick');
    dp.innerHTML = owned.map((k) => {
      const card = DK.CARDS[k], on = prep.deck.includes(k), pw = DK.cardPower(c, k);
      return `<button class="mini-card r${card.rarity} ${on ? 'on' : ''}" data-k="${k}" type="button"><img src="${DK.Art.url(DK.cardArt(c, k))}" alt=""><b>${esc(DK.cardName(c, k))}</b><span>Lv.${pw.level}　${st.kind === 'boss' ? esc(card.battle.text) : esc(card.desc)}</span>${on ? `<i>${prep.deck.indexOf(k) + 1}</i>` : ''}</button>`;
    }).join('') + (awayN ? `<p class="egg-note">還有 ${awayN} 張卡在培育屋陪蛋，明天回來。</p>` : '') + (eggs ? `<p class="egg-note"><img src="${DK.Art.url('egg_1')}" alt="">還有 ${eggs} 顆蛋，答對題目就會孵化，孵化後才能帶上場。</p>` : '');
    dp.querySelectorAll('.mini-card[data-k]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k, at = prep.deck.indexOf(k);
      if (at >= 0) { if (prep.deck.length > 1) prep.deck.splice(at, 1); }
      else if (prep.deck.length < 5) prep.deck.push(k);
      else flash('最多帶 5 張卡，先取消一張再選。');
      DK.Sound.tap(); UI.render.prep();
    }));
  };
  const startStage = () => {
    const c = child(), st = MAP().stages[prep.i];
    DK.curMap = MAP(); // 守塔關畫魔法書、Boss 戰開場白用
    c.deck = prep.deck.slice(); DK.Store.touch(c);
    DK.Growth.resetSession();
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
    // mbh-v42 平衡：同一關一天過關超過 2 次，只算答對題目的碎片；每天從關卡拿的碎片最多 DK.FRAG_DAY_CAP 個
    const fd = fragDay(c), again = r.win ? (fd.clears[st.id] = (fd.clears[st.id] || 0) + 1) > DK.SAME_STAGE_FULL : false;
    if (r.win) { if (!again) frag += r.stars + (m.reward - 1); ss.clears++; ss.stars = Math.max(ss.stars, r.stars); ss.bestMode = prep.mode; ss.ms = ss.ms || {}; ss.ms[prep.mode] = Math.max(ss.ms[prep.mode] || 0, r.stars); } // mbh-v50：每種難度的星星分開記（ms）
    const room0 = Math.max(0, DK.FRAG_DAY_CAP - fd.n), capped = frag > room0;
    frag = Math.min(frag, room0); fd.n += frag;
    c.fragments += frag;
    let packs = 0;
    while (c.fragments >= DK.FRAGMENTS_PER_PACK) { c.fragments -= DK.FRAGMENTS_PER_PACK; c.packs++; packs++; }
    let newCard = null;
    let newHow = null;
    if (first && st.firstReward) { newCard = st.firstReward; newHow = DK.Growth.addPoint(c, newCard); }
    if (first && st.kind === 'boss') { c.packs++; packs++; }
    const ult = DK.Ultimate ? DK.Ultimate.onStage(c, { win: r.win, kind: st.kind, mode: prep.mode, deck: prep.deck.slice() }) : null; // mbh-v50 隱藏卡（js/ultimate.js）
    const room = DK.Room ? DK.Room.refresh(c) : null; // 我的書房：第一次打倒 Boss 開放、新家具、戰利品
    if (DK.Daily) DK.Daily.onStage(c, { win: r.win, stars: r.stars, kind: st.kind, reviewed: r.reviewed || 0 }); // 每日任務：過關、三顆星、菁英怪
    DK.Store.touch(c); DK.Store.flush();
    const book = MAP().book;
    const title = r.win ? (st.kind === 'boss' ? `打倒${st.boss.name}了！` : `守住${book}了！`) : (st.kind === 'boss' ? `${st.boss.name}好強，再試一次！` : r.why === 'glutton' ? `大胃書蟲把${book}吃掉了，再試一次！` : '書頁被偷光了，再試一次！');
    setBg('#screen-result', r.win ? 'win_bg' : null); // 輸的時候不用勝利背景
    const box = $('#screen-result .result');
    box.classList.toggle('with-room', !!roomHtml(room)); // 有書房禮物時把結算畫面排緊一點，按鈕才不會被擠出畫面
    box.innerHTML = `<img class="res-hero ${r.win ? 'win' : 'lose'}" src="${r.win ? heroUrl(c) : DK.Art.url(r.why === 'glutton' ? 'glutton' : 'ink')}" alt=""><h2>${title}</h2>
      <div class="stars-big">${starsHtml(r.stars, 44)}</div>
      <ul class="res-stats"><li>答對 <b>${r.correct}</b> 題</li><li>答錯 <b>${r.wrong}</b> 題</li>${r.bestCombo ? `<li>最高連擊 <b>${r.bestCombo}</b></li>` : ''}${r.reviewed ? `<li>錯題複習完成 <b>${r.reviewed}</b></li>` : ''}</ul>
      <div class="rewards">${frag ? `<span><img src="${DK.Art.url('fragment')}" alt="">書頁碎片 +${frag}</span>` : ''}${packs ? `<span><img src="${DK.Art.url('pack')}" alt="">神秘書頁 +${packs}</span>` : ''}${newCard ? (newHow === 'egg' ? `<span class="new"><img src="${DK.Art.url(DK.eggArt(newCard))}" alt="">得到一顆${DK.RARITY[DK.CARDS[newCard].rarity]}的蛋！</span>` : `<span class="new"><img src="${DK.Art.url(DK.cardArt(c, newCard))}" alt="">${esc(DK.cardName(c, newCard))} ${newHow === 'up' ? '升級了！' : ptsText(c, newCard, newHow)}</span>`) : ''}${ult ? `<span class="new ult"><img src="${DK.Art.url(DK.cardArt(c, ult))}" alt="">你得到了一張神秘的卡：${esc(DK.cardName(c, ult))}！</span>` : ''}</div>
      ${capped ? `<p class="note">今天從關卡拿的書頁碎片滿 ${DK.FRAG_DAY_CAP} 個了，明天再來拿！</p>` : again ? '<p class="note">這一關今天已經過關 2 次了，這次只算答對題目的書頁碎片。換別的關卡會拿比較多喔！</p>' : ''}
      ${growthHtml(c)}
      ${roomHtml(room)}
      ${r.wrong ? '<p class="note">答錯的題目過幾天會變成發光的錯題菁英怪回來，打倒它就複習完成了。</p>' : ''}
      <div class="row center"><button class="btn" id="resAgain" type="button">再玩一次</button>${c.packs ? '<button class="btn primary" id="resPack" type="button">打開神秘書頁</button>' : ''}${roomHtml(room) ? '<button class="btn" id="resRoom" type="button">去看看書房</button>' : ''}<button class="btn primary" id="resMap" type="button">回地圖</button></div>`;
    UI.show('result');
    $('#resAgain').onclick = () => startStage();
    $('#resMap').onclick = () => UI.show('map');
    if ($('#resPack')) $('#resPack').onclick = () => UI.show('pack');
    if ($('#resRoom')) $('#resRoom').onclick = () => { DK.Sound.tap(); UI.show('room'); };
  };
  // 結算畫面：拿到書房、新家具、戰利品
  const roomHtml = (got) => {
    if (!got || (!got.opened && !got.items.length && !got.trophies.length)) return '';
    const things = got.items.map((k) => `<span><img src="${DK.Art.url(DK.FURNITURE[k].art)}" alt="">${esc(DK.FURNITURE[k].name)}</span>`)
      .concat(got.trophies.map((k) => `<span class="trophy"><img src="${DK.Art.url(DK.TROPHIES[k].art)}" alt="">戰利品：${esc(DK.TROPHIES[k].name)}</span>`)).join('');
    return `<div class="room-gift"><b>${got.opened ? '得到「我的書房」了！' : '書房多了新東西！'}</b>${things}</div>`;
  };
  const addCard = (c, k) => DK.Growth.addCard(c, k);
  // mbh-v42 平衡：每天的關卡碎片和每一關今天過關幾次
  DK.FRAG_DAY_CAP = 25; DK.SAME_STAGE_FULL = 2;
  const fragDay = (c) => {
    const d = new Date(DK.now()), t = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!c.fragDay || c.fragDay.day !== t) c.fragDay = { day: t, n: 0, clears: {} };
    return c.fragDay;
  };
  const ptsText = (c, k, how) => how === 'max' ? '已經滿級了' : how === 'pt' ? `升級點 ${c.cards[k].pts}/${DK.levelPts(c.cards[k].level)}` : '';
  // 結算畫面：這一關孵化的蛋、可以進化的生物
  const growthHtml = (c) => {
    const g = DK.Growth.session;
    const hatched = g.hatched.filter((k) => c.cards[k] && !DK.isEgg(c, k));
    const ready = g.ready.filter((k) => { const e = DK.evoState(c, k); return e && e.ready; });
    if (!hatched.length && !ready.length) return '';
    return `<div class="growth">${hatched.map((k) => `<span class="hatch"><img src="${DK.Art.url(DK.cardArt(c, k))}" alt="">蛋孵化了：${esc(DK.cardName(c, k))}！</span>`).join('')}${ready.map((k) => `<span class="evo"><img src="${DK.Art.url(DK.cardArt(c, k))}" alt="">${esc(DK.cardName(c, k))} 可以進化了！到卡牌圖鑑按「進化」</span>`).join('')}</div>`;
  };

  // ---------- 卡牌圖鑑 ----------
  UI.render.cards = () => {
    const c = child();
    $('#btnOpenPack').innerHTML = `打開神秘書頁（${c.packs}）`;
    $('#btnOpenPack').disabled = !c.packs;
    const col = DK.Synth.collect(c);
    $('#screen-cards .collect-count').textContent = `二上收集 ${col.have}/${col.total}` + (DK.Breed ? `　培育寶寶 ${DK.Breed.collect(c).have}/${DK.Breed.collect(c).total}` : '');
    $('#screen-cards .elements').innerHTML = Object.entries(DK.ELEMENTS).map(([k, e]) => {
      const n = c.stats.byElement[k] || 0, bonus = Math.min(30, Math.floor(n / 10));
      return `<div class="el ${e.active ? '' : 'off'}" style="--el:${e.color}"><b>${e.name}屬性</b><span>${e.active ? `答對 ${n} 題・卡牌 +${bonus}%` : '之後開放'}</span></div>`;
    }).join('');
    const bar = (have, need) => `<span class="gbar"><i style="width:${Math.round((100 * have) / need)}%"></i></span>`;
    $('#screen-cards .collection').innerHTML = Object.entries(DK.CARDS).map(([k, card]) => {
      const own = c.cards[k], el = DK.ELEMENTS[card.element].color;
      if (card.secret && !own) return ''; // mbh-v50：隱藏卡拿到以前完全不出現（沒有影子、沒有空格）
      if (own && DK.isEgg(c, k)) {
        return `<div class="card egg r${card.rarity}" data-k="${k}" style="--el:${el}">
          <div class="card-top"><span>${DK.RARITY[card.rarity]}</span><span>Lv.${own.level}</span></div>
          <img src="${DK.Art.url(DK.eggArt(k))}" alt=""><b>${DK.RARITY[card.rarity]}的蛋</b>
          <p>還要答對 <b>${DK.EGG_HATCH - own.egg}</b> 題就會孵化！</p>${bar(own.egg, DK.EGG_HATCH)}</div>`;
      }
      if (!own) {
        return `<div class="card unknown r${card.rarity}" style="--el:${el}"><div class="card-top"><span>${DK.RARITY[card.rarity]}</span><span></span></div>
          <img src="${DK.Art.url(card.art)}" alt=""><b>？？？</b><p>${card.breed ? '培育屋才拿得到' : card.synth ? '合成才拿得到' : card.bossOnly ? `打倒${card.bossFrom || '頭目'}才拿得到` : '打開神秘書頁可能得到牠的蛋'}</p></div>`;
      }
      const stg = DK.cardStage(c, k), e = DK.evoState(c, k), role = DK.ROLE[card.battle.kind];
      const evoHtml = !e ? '<p class="evo-done">已經是最終型態</p>'
        : e.waitLevel ? `<p class="evo-wait">升到 Lv.${e.level} 後開始累積進化</p>`
        : e.ready ? `<button class="btn small primary evo-btn" data-evo="${k}" type="button">進化</button>`
        : e.waitBoss && e.have >= e.need ? '<p class="evo-wait">還要帶著牠在勇者難度打倒一隻墨水王</p>'
        : `<p class="evo-wait">再答對 <b>${e.need - e.have}</b> 題可以進化</p>${bar(e.have, e.need)}${e.waitBoss ? '<p class="evo-wait">還要帶著牠在勇者難度打倒一隻墨水王</p>' : ''}`;
      return `<div class="card r${card.rarity} st${stg}" data-k="${k}" style="--el:${el}">
        <div class="card-top"><span>${DK.RARITY[card.rarity]}</span><span>Lv.${own.level}</span></div>
        <button class="lock-btn ${own.locked ? 'on' : ''}" data-lock="${k}" type="button" aria-label="${own.locked ? '解開鎖（可以拿去合成）' : '上鎖（不會被拿去合成）'}" aria-pressed="${own.locked ? 'true' : 'false'}"><img src="${DK.Art.url('lock')}" alt=""></button>
        <div class="card-tags">${role ? `<span class="role ${card.battle.kind}">${role}</span>` : ''}<span class="stage">${DK.STAGE_NAME[stg]}</span></div>
        <img src="${DK.Art.url(DK.cardArt(c, k))}" alt=""><b>${esc(DK.cardName(c, k))}</b>
        <p>${esc(card.desc)}</p>
        <p class="bt">卡牌戰：${esc(card.battle.text)}${stg > 1 ? `（進化 +${Math.round(DK.STAGE_BOOST[stg] * 100)}%）` : ''}</p>${away(c, k) ? '<p class="evo-wait br-away">在培育屋陪蛋，明天回來</p>' : ''}${evoHtml}</div>`;
    }).join('');
    DK.$$('#screen-cards [data-evo]').forEach((b) => b.addEventListener('click', () => evolve(b.dataset.evo)));
    DK.$$('#screen-cards [data-lock]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.lock, on = DK.Synth.toggleLock(c, k);
      DK.Store.touch(c); DK.Sound.tap(); UI.render.cards();
      flash(on ? `${DK.cardName(c, k)} 上鎖了，不會被拿去合成` : `${DK.cardName(c, k)} 解開鎖了`);
    }));
    // 點一下生物：跳一下；點一下蛋：搖一搖
    DK.$$('#screen-cards .card[data-k] > img').forEach((im) => im.addEventListener('click', () => {
      const cls = im.closest('.card').classList.contains('egg') ? 'tap-shake' : 'tap-hop';
      im.classList.remove(cls); void im.offsetWidth; im.classList.add(cls); clearTimeout(im._tapT); im._tapT = setTimeout(() => im.classList.remove(cls), 600);
    }));
  };
  const evolve = (k) => {
    const c = child(), before = DK.cardName(c, k);
    if (!DK.Growth.evolve(c, k)) return;
    DK.Store.touch(c); DK.Store.flush(); DK.Sound.win();
    UI.render.cards();
    const el = $(`#screen-cards .card[data-k="${k}"]`); if (el) el.classList.add('evolving');
    flash(`${before} 進化成 ${DK.cardName(c, k)} 了！`);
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
    const got = [rollCard(), rollCard()].map((k) => ({ k, how: DK.Growth.addPoint(c, k) }));
    if (DK.Daily) DK.Daily.onPack(c); // 每日任務：打開神秘書頁
    DK.Store.touch(c); DK.Store.flush();
    $('#screen-pack .pack-btn').classList.add('hidden');
    $('#screen-pack .pack-tip').textContent = got.some((g) => g.how === 'egg') ? '得到新的蛋了！答對題目就會孵化。' : '打開了！';
    $('#screen-pack .pack-cards').innerHTML = got.map(({ k, how }, i) => {
      const card = DK.CARDS[k], egg = DK.isEgg(c, k);
      const img = egg ? DK.Art.url(DK.eggArt(k)) : DK.Art.url(DK.cardArt(c, k));
      const name = egg ? `${DK.RARITY[card.rarity]}的蛋` : DK.cardName(c, k);
      const tag = how === 'egg' ? '新的蛋！' : (how === 'pt' || how === 'max') ? ptsText(c, k, how) : egg ? '蛋升級了！' : '升級了！';
      return `<div class="card flip r${card.rarity}${egg ? ' egg' : ''}" style="--el:${DK.ELEMENTS[card.element].color};animation-delay:${i * 0.25}s"><div class="card-top"><span>${DK.RARITY[card.rarity]}</span><span>Lv.${c.cards[k].level}</span></div><img src="${img}" alt="" style="animation-delay:${i * 0.25 + 0.45}s"><b>${esc(name)}</b><p class="tag">${tag}</p></div>`;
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
  // 星語之書用的英文聲音：家長可以看這台裝置有沒有英文聲音、試聽一次
  const enVoiceText = () => {
    const v = DK.Sound.en && DK.Sound.en(), has = v ? v.has() : false;
    return has ? `英語聲音：有（${esc(v.name())}）` : has === false ? '英語聲音：這台裝置沒有，英語的聽力題會換成看字的題目' : '英語聲音：還在讀取，按「試聽英文」看看';
  };
  UI.render.parent = () => {
    const c = child(), d = DK.Store.data, cloud = DK.Store.cloud;
    if (!c) return UI.show('title'); // 剛登出、這台裝置沒有小孩資料時
    const topics = Object.keys(DK.Q.topics);
    const box = $('#screen-parent .parent');
    const cloudHtml = DK.SINGLE_FILE ? '<p>這是試玩網頁版，進度只存在這個瀏覽器。正式版放到 GitHub Pages 並設定 Firebase 後，可以用家長的 Google 帳號登入雲端存檔。</p>'
      : !cloud.configured() ? '<p>雲端存檔尚未設定：建好 Firebase 專案、把設定貼進 <code>js/firebase-config.js</code> 後，這裡會出現 Google 登入按鈕。</p>'
      : cloud.user && DK.Store.access === 'pending' ? accessBoxHtml()
      : cloud.user ? `<p>已登入：${esc(cloud.user.displayName || '')}（${esc(cloud.user.email || '')}）</p>${DK.Store.cloudBlocked ? '<p class="note warn">雲端進度暫時讀不到，現在用的是這台裝置的進度，讀到之前不會寫上雲端。</p>' : ''}<button class="btn" id="pSignOut" type="button">登出</button><p class="note">登出時會先把進度存到雲端，再清掉這台裝置上的存檔。</p>`
      : '<p>現在沒登入：進度只留到關掉這個分頁。用家長的 Google 帳號登入、經過管理者核准後，進度會存到雲端，換裝置也能接著玩。</p><button class="btn primary" id="pSignIn" type="button">用 Google 登入</button>';
    box.innerHTML = `
      <div class="pcol">
        <section><h3>${esc(c.name)} 的設定</h3>
          ${(DK.MAP_ORDER || ['g2-math-1']).map((id) => { const m = DK.MAPS[id], lk = lockOf(c, m); return `<label>${esc(m.book)}鎖定單元<select class="pLock" data-map="${id}"><option value="0">不鎖定（照順序過關解鎖）</option>${m.stages.map((s, i) => `<option value="${i + 1}" ${lk === i + 1 ? 'selected' : ''}>只開放到第 ${i + 1} 關：${esc(s.name)}</option>`).join('')}</select></label>`; }).join('')}
          <label>錯題多久後回來<select id="pDelay">${[[0, '立刻（測試用）'], [1, '1 天後'], [2, '2 天後'], [3, '3 天後']].map(([v, t]) => `<option value="${v}" ${c.settings.reviewDelayDays === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <label class="check"><input type="checkbox" id="pSound" ${c.settings.sound !== false ? 'checked' : ''}> 音效</label>
          <label class="check"><input type="checkbox" id="pMusic" ${c.settings.music !== false ? 'checked' : ''}> 背景音樂</label>
          <label class="vol">背景音樂音量 <span><input type="range" id="pMusicVol" min="0" max="100" step="5" value="${DK.Music.settings().vol}"><b id="pMusicVolN">${DK.Music.settings().vol}</b></span></label>
          <div class="parent-voice"><span id="pEnVoice">${enVoiceText()}</span><button class="btn small" id="pEnTry" type="button">試聽英文</button></div>
          <p class="note">錯題：${c.review.length} 題，其中 ${DK.Review.countDue(c)} 題已經可以複習。</p>
        </section>
        <section><h3>帳號與存檔</h3>${cloudHtml}
          <div class="row"><button class="btn small" id="pExport" type="button">複製存檔文字</button><button class="btn small danger" id="pReset" type="button">清除 ${esc(c.name)} 的進度</button><button class="btn small danger" id="pDelete" type="button">刪除這個角色</button></div>
          <textarea id="pExportBox" class="hidden" readonly></textarea>
          <details class="privacy"><summary>隱私說明</summary>
            <p class="note">存了什麼：小孩的暱稱、頭像和遊戲進度（過關、卡牌、答對答錯、錯題）。用 Google 登入時，另外記下家長的 Google 名字和 Email，只用來核准帳號。</p>
            <p class="note">存在哪裡：沒登入時只在這台裝置的瀏覽器裡；登入後存在 Google 的 Firebase 雲端資料庫。</p>
            <p class="note">誰看得到：遊戲裡只有登入的這個家長帳號能讀寫自己的進度。管理者在後台看得到申請的 Google 名字、Email 和存檔，只用來核准帳號和處理問題，不會給別人。</p>
            <p class="note">怎麼刪除：用上面的「刪除這個角色」可以刪掉角色和雲端進度；要連帳號申請紀錄一起刪，請告訴管理者。</p>
          </details>
        </section>
      </div>
      <div class="pcol">
        ${DK.Store.isAdmin && cloud.user ? '<section id="pAdmin"><h3>試玩帳號核准（只有管理者看得到）</h3><div class="adm-list"><p class="note">讀取中…</p></div></section>' : ''}
        <section><h3>學習紀錄</h3>
          <table class="ptable"><thead><tr><th>主題</th><th>難度</th><th>答對</th><th>答錯</th></tr></thead><tbody>
          ${Object.keys(DK.ELEMENTS).filter((el) => topics.some((t) => DK.Q.subjectOf(t) === el)).map((el) => `<tr class="subj"><th colspan="4">${esc(DK.ELEMENTS[el].name)}</th></tr>` + topics.filter((t) => DK.Q.subjectOf(t) === el).map((t) => { const s = c.stats.byTopic[t] || { correct: 0, wrong: 0 }; return `<tr><td>${esc(DK.Q.topics[t].name)}<small>${esc(DK.Q.topics[t].code)}</small></td><td>${DK.TIER_NAME[DK.Adaptive.tier(c, t)]}</td><td>${s.correct}</td><td>${s.wrong}</td></tr>`; }).join('')).join('')}
          </tbody></table>
          <p class="note">總共答對 ${c.stats.correct} 題、答錯 ${c.stats.wrong} 題。難度會自動調整：連對 3 題升一級，連錯 2 題降一級。</p>
        </section>
      </div>`;
    const save = () => { DK.Store.touch(c); };
    DK.$$('#screen-parent .pLock').forEach((sel) => (sel.onchange = (e) => {
      c.settings.lock = c.settings.lock || {}; c.settings.lock[sel.dataset.map] = Number(e.target.value);
      if (sel.dataset.map === 'g2-math-1') c.settings.lockUpTo = Number(e.target.value); // 舊版程式還認得這個欄位
      save();
    }));
    $('#pDelay').onchange = (e) => { c.settings.reviewDelayDays = Number(e.target.value); c.review.forEach((r) => (r.dueAt = Math.min(r.dueAt, (r.addedAt || DK.now()) + c.settings.reviewDelayDays * DK.DAY))); save(); };
    $('#pSound').onchange = (e) => { c.settings.sound = e.target.checked; save(); };
    $('#pMusic').onchange = (e) => { c.settings.music = e.target.checked; save(); if (c.settings.music) DK.Music.start(); DK.Music.sync(); };
    $('#pMusicVol').oninput = (e) => { c.settings.musicVol = Number(e.target.value); $('#pMusicVolN').textContent = e.target.value; DK.Music.sync(); };
    $('#pMusicVol').onchange = () => save();
    $('#pEnTry').onclick = () => { DK.Sound.sayEn('A, B, C. Hello!'); $('#pEnVoice').innerHTML = enVoiceText(); };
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
    $('#pDelete').onclick = () => {
      const chk = DK.Store.canDeleteChild(c.id);
      if (!chk.ok) { flash(chk.why); return; }
      openDeleteBox(c);
    };
    if ($('#pSignIn')) $('#pSignIn').onclick = () => cloudSignIn();
    bindAccessBox(box);
    if ($('#pAdmin')) renderAdmin();
    if ($('#pSignOut')) $('#pSignOut').onclick = async () => {
      const b = $('#pSignOut'); b.disabled = true; b.textContent = '存檔中…';
      const done = await DK.Store.signOutAndClear(() => UI.confirm('還有進度沒有存到雲端。現在登出，這台裝置上這些還沒存上去的進度會被清掉。確定要登出嗎？'))
        .catch((e) => { flash('登出沒有完成：' + (e.code || e.message)); return false; });
      if (done) { flash('已登出，這台裝置的存檔已經清掉'); UI.show('title'); }
      else if ($('#pSignOut')) { const nb = $('#pSignOut'); nb.disabled = false; nb.textContent = '登出'; }
    };
  };

  // 「刪除這個角色」的確認視窗：把能分辨是哪一個角色的資料都列出來，要打「刪除」兩個字才能按
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmtTime = (t) => { if (!t) return '不知道'; const d = new Date(t); return `${d.getFullYear()}/${pad2(d.getMonth() + 1)}/${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
  const openDeleteBox = (c) => {
    let box = $('#delBox');
    if (!box) { box = document.createElement('div'); box.id = 'delBox'; box.className = 'overlay hidden'; $('#confirmBox').after(box); }
    const stages = Object.values(c.progress.stages || {});
    const stars = stages.reduce((a, s) => a + (s.stars || 0), 0), cleared = stages.filter((s) => (s.stars || 0) > 0).length;
    const correct = (c.stats && c.stats.correct) || 0, cloudOn = !!DK.Store.cloud.user;
    box.innerHTML = `<div class="panel del-panel"><h3>要刪除這個角色嗎？</h3>
      <div class="del-who"><img src="${heroUrl(c)}" alt=""><div><b>${esc(c.name)}</b>
        <p>${stars} 顆星．答對 ${correct} 題．過了 ${cleared} 關．${Object.keys(c.cards || {}).length} 張卡</p>
        <p>建立時間：${fmtTime(c.createdAt)}</p><p>角色代號最後 4 碼：${esc(String(c.id).slice(-4))}</p></div></div>
      ${correct > 0 ? '<p class="note warn">這個角色有學習進度，刪掉就無法復原。</p>' : ''}
      <p class="note">刪除後，這個角色的進度、卡牌和錯題都會不見${cloudOn ? '，雲端上的也會一起刪掉' : ''}。</p>
      <label class="del-type">要刪除的話，請在下面打「刪除」兩個字<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <p class="note warn del-err hidden"></p>
      <div class="row center"><button class="btn danger" data-yes type="button" disabled>刪除</button><button class="btn ghost" data-no type="button">取消</button></div></div>`;
    box.classList.remove('hidden');
    const inp = box.querySelector('input'), yes = box.querySelector('[data-yes]'), no = box.querySelector('[data-no]'), err = box.querySelector('.del-err');
    const typed = () => inp.value.trim() === '刪除';
    inp.addEventListener('input', () => { yes.disabled = !typed(); });
    setTimeout(() => inp.focus(), 50);
    no.onclick = () => box.classList.add('hidden');
    yes.onclick = async () => {
      if (!typed()) return;
      yes.disabled = true; no.disabled = true; inp.disabled = true; yes.textContent = '刪除中…'; err.classList.add('hidden');
      try {
        await DK.Store.deleteChild(c.id);
        box.classList.add('hidden');
        flash(`已刪除 ${c.name}（代號 …${String(c.id).slice(-4)}）`);
        UI.show('profiles');
      } catch (e) {
        err.textContent = '沒有刪除：' + (e.message || e.code || e); err.classList.remove('hidden');
        yes.textContent = '刪除'; no.disabled = false; inp.disabled = false; yes.disabled = !typed();
      }
    };
  };

  // ---------- 綁定按鈕 ----------
  UI.bind = () => {
    DK.$$('[data-go]').forEach((b) => b.addEventListener('click', () => { DK.Sound.tap(); UI.show(b.dataset.go); }));
    $('#btnStart').onclick = () => { DK.Sound.tap(); DK.Music.start(); UI.show(DK.Store.child() ? 'map' : 'profiles'); };
    DK.$$('.mus-btn').forEach((b) => b.addEventListener('click', () => { DK.Music.toggle(); DK.Sound.tap(); }));
    $('#btnFull').onclick = () => { const r = document.documentElement; (r.requestFullscreen ? r.requestFullscreen() : Promise.reject()).catch(() => flash('這個瀏覽器不能切換全螢幕')); };
    $('#mapWho').onclick = () => UI.show('profiles');
    $('#btnPacks').onclick = () => UI.show('pack');
    $('#btnCards').onclick = () => UI.show('cards');
    $('#btnParent').onclick = () => parentGate();
    $('#btnGo').onclick = () => { DK.Sound.tap(); startStage(); };
    $('#btnOpenPack').onclick = () => UI.show('pack');
    $('#btnSynth').onclick = () => { DK.Sound.tap(); DK.SynthUI.open(); };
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
    // 存檔層留下的訊息（例如登入後找回雲端角色）顯示一次
    DK.Store.on(() => { if (DK.Store.notice) { const m = DK.Store.notice; DK.Store.notice = ''; flash(m); } });
  };
  DK.UI = UI;
})(window.DK);
