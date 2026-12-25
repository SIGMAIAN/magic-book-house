// 大廳新圖（2026-12-20 確認，1A 2A 3A 4A）：毛毛畫的書本小島背景和 9 棟建築。
// 1. 背景 art/lobby_bg.jpg（1600×900）放在一個 16:9 的「小島框」裡，框外用同一張圖放大、模糊補滿。
// 2. 每個入口換成一棟建築（art/lobby_*.png），建築下面一塊小牌子寫名字，字由程式寫。
//    書本保衛戰＝城堡、卡牌圖鑑＝相框小屋、合成＝魔法鍋小屋、我的書房＝貓咪小屋（沒開放時變灰）、
//    神秘書頁＝帳篷，今日任務和學期書櫃的字寫在木板和招牌上，活動＝小攤子，家長＝燈塔。
// 3. 按了做什麼都跟原本一樣（js/lobby.js）；活動攤子按了打開小視窗，列出現在的活動（2026-12-21 v40：底下的活動按鈕收進攤子），沒有活動時變灰。
// 4. 圖沒下載好（例如沒網路）就照原本的木牌按鈕，不影響遊戲。
// 測試版培育屋（2026-12-25）：這是 js/lobby-art.js 的複製，只多了一棟「培育屋」（毛毛畫的 test/art/lobby_breed.png），放在下面中間，點了打開培育屋。
(function (DK) {
  const UI = DK && DK.UI; if (!UI || !UI.render || !UI.render.lobby || typeof document === 'undefined') return;
  const sec = document.getElementById('screen-lobby'); if (!sec) return;
  const area = sec.querySelector('.lobby-area'); if (!area) return;
  const $ = (s) => sec.querySelector(s);
  const esc = (s) => DK.esc(String(s));

  // 建築的位置：在 1600×900 背景上的中心 x、底部 y、寬度（都用百分比）
  const SPOT = {
    map: { x: 50.3, y: 52.2, w: 25.0, img: 'defense' },
    cards: { x: 27.5, y: 36.7, w: 15.6, img: 'cards' },
    synth: { x: 71.9, y: 36.7, w: 15.6, img: 'synth' },
    room: { x: 25.0, y: 62.2, w: 15.6, img: 'room' },
    pack: { x: 77.2, y: 62.2, w: 16.3, img: 'pack' },
    daily: { x: 37.5, y: 66.7, w: 9.4, img: 'daily' },
    shelf: { x: 63.4, y: 66.7, w: 9.4, img: 'shelf' },
    event: { x: 35.0, y: 88.9, w: 10.6, img: 'event' },
    parent: { x: 66.9, y: 92.2, w: 7.5, img: 'parent' },
    breed: { x: 50.6, y: 98.6, w: 9.2, img: 'breed' }, // 測試版培育屋
  };
  const IMGS = ['defense', 'cards', 'synth', 'room', 'pack', 'daily', 'shelf', 'event', 'parent'];
  const src = (k) => (k === 'breed' ? 'test/art/lobby_breed.png' : `art/lobby_${k}.png`); // 培育屋的圖先放在測試版
  const BG = 'art/lobby_bg.jpg';

  const css = document.createElement('style');
  css.textContent = [
    '#screen-lobby.lb-art { background: #2a6aac; }',
    '#screen-lobby.lb-art::before { content: ""; position: absolute; inset: -20px; background: url("' + BG + '") center / cover no-repeat; filter: blur(10px) brightness(.92); z-index: 0; }',
    '#screen-lobby.lb-art > * { position: relative; z-index: 1; }',
    '#screen-lobby.lb-art .lobby-area { position: relative; }',
    '.lb-world { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); background: url("' + BG + '") center / 100% 100% no-repeat; --u: .5px; font-size: max(11px, calc(var(--u) * 24)); }',
    '.lb-world .lb-bld { position: absolute; transform: translate(-50%, -100%); padding: 0; margin: 0; border: 0; background: none; box-shadow: none; animation: none; min-width: 0; width: auto; display: block; cursor: pointer; font: inherit; color: var(--choco); text-align: center; }',
    '.lb-world .lb-bld:active { transform: translate(-50%, calc(-100% + 3px)); box-shadow: none; }',
    '.lb-world .lb-bld > img.lb-b { display: block; width: 100%; height: auto; filter: drop-shadow(0 calc(var(--u) * 8) calc(var(--u) * 6) rgba(40, 30, 80, .35)); transition: filter .2s; }',
    '.lb-world .lb-bld:hover > img.lb-b { filter: drop-shadow(0 0 calc(var(--u) * 18) rgba(255, 230, 150, .95)); }',
    '.lb-world .lb-tag { position: absolute; left: 50%; top: 96%; transform: translateX(-50%); white-space: nowrap; display: flex; flex-direction: column; align-items: center; padding: .15em .7em .2em; border-radius: .7em;',
    '  background: linear-gradient(#fff6de, #f2d9a6); border: max(2px, calc(var(--u) * 3)) solid var(--choco); box-shadow: 0 max(2px, calc(var(--u) * 4)) 0 var(--choco); line-height: 1.15; }',
    '.lb-world .lb-tag b { font-size: 1em; }',
    '.lb-world .lb-tag small { font-size: .7em; opacity: .85; }',
    '.lb-world .lb-bld .lb-badge { position: absolute; top: 4%; right: 6%; min-width: 28px; height: 28px; padding: 0 6px; border-radius: 999px; background: #ef476f; color: #fff; border: 2px solid #fff; display: grid; place-items: center; font-weight: 700; font-size: 15px; font-style: normal; }',
    // 上排的卡牌圖鑑、合成畫在下排建築上面，名字牌才不會被我的書房、神秘書頁擋住
    '.lb-world [data-place="cards"], .lb-world [data-place="synth"] { z-index: 2; }',
    '.lb-world .lb-bld.locked, .lb-world .lb-bld.off { filter: grayscale(.75); opacity: .85; }',
    '.lb-world .lb-bld.locked .lb-tag small, .lb-world .lb-bld.off .lb-tag small { white-space: normal; max-width: 9em; text-align: center; }',
    '.lb-world .lb-bld.locked[data-place="breed"] .lb-tag small { white-space: nowrap; max-width: none; }', // 培育屋招牌：名牌只拿到小屋一半寬，鎖住的短句不折行，才不會被畫面底邊切掉
    // 今日任務、學期書櫃、活動：字寫在建築上的木板和招牌
    '.lb-world .lb-on { position: absolute; left: 50%; transform: translate(-50%, -50%); font-weight: 700; white-space: nowrap; color: #5a3a1a; text-shadow: 0 1px 0 #fff8e6; pointer-events: none; text-align: center; line-height: 1.2; }',
    '.lb-world .lb-on b { display: block; }',
    '.lb-world [data-place="daily"] .lb-on { top: 54%; left: 46%; font-size: .8em; }',
    '.lb-world [data-place="shelf"] .lb-on { top: 33%; left: 48%; font-size: .7em; }',
    '.lb-world [data-place="event"] .lb-on { top: 76%; font-size: .85em; }',
    '.lb-world [data-place="breed"] .lb-tag { top: 64%; }', // 培育屋在畫面最下面：名牌放在小屋前面，才不會被切掉
    '.lb-world [data-place="daily"] .daily-dot { top: 18%; right: 8%; }',
    '.lb-world .lb-hero2 { position: absolute; transform: translate(-50%, -100%); pointer-events: none; animation: lbBreath2 3s ease-in-out infinite; filter: drop-shadow(0 6px 4px rgba(61,44,94,.35)); }',
    '@keyframes lbBreath2 { 0%, 100% { transform: translate(-50%, -100%) scale(1); } 50% { transform: translate(-50%, -100%) scale(1.03); } }',
    // 活動按鈕收進活動攤子：底下那排不顯示（按鈕還在，攤子的小視窗借用它們）
    '#screen-lobby.lb-art .lb-events { display: none !important; }',
    '#screen-lobby.lb-art > .lb-evbox { position: absolute; inset: 0; z-index: 40; }', // 蓋在大廳上面（上面那條 > * 會把它變成 relative）
    '.lb-evbox .panel { max-width: 92%; }',
    '.lb-evlist { display: flex; flex-direction: column; align-items: stretch; gap: 10px; margin-bottom: 14px; }',
    '.lb-evlist .btn { white-space: nowrap; justify-content: center; }',
    '.lb-evlist .btn svg { width: 22px; height: 22px; flex: none; }',
    '#screen-lobby.lb-art .lb-place:not(.lb-bld), #screen-lobby.lb-art #lobbyDaily, #screen-lobby.lb-art #lobbyShelf, #screen-lobby.lb-art .lobby-area > .lb-hero { display: none !important; }',
    '@media (prefers-reduced-motion: reduce) { .lb-world .lb-hero2 { animation: none; } }',
  ].join('\n');
  document.head.appendChild(css);

  // ---------- 先把圖下載好 ----------
  let ready = false, failed = false;
  const need = [BG].concat(IMGS.map(src), [src('breed')]);
  let left = need.length;
  need.forEach((u) => {
    const im = new Image();
    im.onload = () => { if (--left === 0 && !failed) { ready = true; if (UI.cur === 'lobby') UI.render.lobby(); } };
    im.onerror = () => { failed = true; }; // 有一張下載不到：這次照原本的木牌按鈕
    im.src = u;
  });

  // ---------- 小島框 ----------
  const world = document.createElement('div');
  world.className = 'lb-world';
  const mk = (key, label) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'lb-bld'; b.dataset.place = key; b.setAttribute('aria-label', label);
    const s = SPOT[key];
    b.style.left = s.x + '%'; b.style.top = s.y + '%'; b.style.width = s.w + '%';
    world.appendChild(b);
    return b;
  };
  const B = {};
  ['map', 'cards', 'synth', 'room', 'pack'].forEach((k) => { B[k] = mk(k, k); });
  B.daily = mk('daily', '今日任務'); B.shelf = mk('shelf', '學期書櫃');
  B.event = mk('event', '活動'); B.parent = mk('parent', '家長');
  B.breed = mk('breed', '培育屋');
  const hero = document.createElement('img');
  hero.className = 'lb-hero2'; hero.alt = '';
  hero.style.left = '50.3%'; hero.style.top = '77%'; hero.style.width = '7%';
  world.appendChild(hero);
  area.appendChild(world);

  // ---------- 活動小視窗：點活動攤子打開，列出現在的活動和進度 ----------
  const evBox = document.createElement('div');
  evBox.className = 'overlay hidden lb-evbox';
  evBox.setAttribute('role', 'dialog'); evBox.setAttribute('aria-label', '活動');
  evBox.innerHTML = '<div class="panel"><h2>活動</h2><div class="lb-evlist"></div><button class="btn" type="button" data-close>關閉</button></div>';
  sec.appendChild(evBox);
  const evSrc = () => sec.querySelectorAll('.lb-events button');
  const closeEv = () => evBox.classList.add('hidden');
  const fillEv = () => {
    const list = evBox.querySelector('.lb-evlist');
    list.innerHTML = '';
    evSrc().forEach((o) => {
      const b = o.cloneNode(true);
      b.removeAttribute('data-ev');
      b.onclick = () => { closeEv(); o.click(); }; // 跟原本按活動按鈕一樣
      list.appendChild(b);
    });
  };
  const openEv = () => { if (!evSrc().length) return; fillEv(); evBox.classList.remove('hidden'); };
  evBox.querySelector('[data-close]').onclick = () => { if (DK.Sound) DK.Sound.tap(); closeEv(); };
  evBox.addEventListener('click', (e) => { if (e.target === evBox) closeEv(); });

  const fit = () => {
    // 用 offsetWidth/offsetHeight：整個遊戲畫面（#stage 960×540）有用 scale 放大縮小，
    // getBoundingClientRect 拿到的是放大後的大小，設回 style 會再被放大一次
    const aw = area.offsetWidth, ah = area.offsetHeight;
    if (!aw || !ah) return;
    const w = Math.min(aw, ah * 16 / 9), h = w * 9 / 16;
    world.style.width = w + 'px'; world.style.height = h + 'px';
    world.style.setProperty('--u', (w / 1600) + 'px');
  };
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { if (UI.cur === 'lobby') fit(); });

  // 原本的按鈕（藏起來，按了做原本的事）
  const orig = (k) => area.querySelector(`.lb-place[data-place="${k}"]:not(.lb-bld)`);
  const fill = (b, img, title, sub) => {
    const badge = b.querySelector('.lb-badge');
    b.innerHTML = `<img class="lb-b" src="${src(img)}" alt=""><span class="lb-tag"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>`;
    if (badge) b.appendChild(badge);
  };

  const BREED_LOCK = '打倒第一個 Boss 就能打開';
  const BREED_LOCK_SIGN = '打倒 Boss 才打開'; // 招牌上的短句：培育屋在畫面最下面，長句會折成三行被切掉；點下去還是跳出完整那句
  const breedOpen = (c) => !!(c && DK.Room && (DK.Room.fix(c).open || DK.Room.bossesBeaten(c).length > 0));
  const render0 = UI.render.lobby;
  UI.render.lobby = function () {
    const out = render0.apply(this, arguments);
    sec.classList.toggle('lb-art', ready);
    if (!ready) return out;
    fit();
    // 五個地點：照原本按鈕寫好的字、徽章、上鎖
    ['map', 'cards', 'synth', 'room', 'pack'].forEach((k) => {
      const o = orig(k), b = B[k]; if (!o) return;
      const t = o.querySelector('b'), s = o.querySelector('small');
      b.innerHTML = '';
      const bd = o.querySelector('.lb-badge');
      fill(b, SPOT[k].img, t ? t.textContent : '', s ? s.textContent : '');
      if (bd) b.appendChild(bd.cloneNode(true));
      b.classList.toggle('locked', o.classList.contains('locked'));
      b.setAttribute('aria-label', t ? t.textContent : k);
    });
    // 今日任務、學期書櫃：字寫在木板和招牌上
    const d = document.getElementById('lobbyDaily'), sh = document.getElementById('lobbyShelf');
    B.daily.hidden = !d || d.hidden;
    if (d && !d.hidden) {
      B.daily.innerHTML = `<img class="lb-b" src="${src('daily')}" alt=""><span class="lb-on">${d.innerHTML}</span>`;
      const dot = B.daily.querySelector('.daily-dot'); if (dot) B.daily.appendChild(dot);
    }
    B.shelf.hidden = !sh || sh.hidden;
    if (sh && !sh.hidden) B.shelf.innerHTML = `<img class="lb-b" src="${src('shelf')}" alt=""><span class="lb-on">${sh.innerHTML}</span>`;
    // 活動攤子：有活動才亮，右上角小數字＝有幾個活動（攤子在畫面最下面，不放名牌，免得被切掉）
    const evs = evSrc();
    B.event.innerHTML = `<img class="lb-b" src="${src('event')}" alt=""><span class="lb-on">${evs.length ? '活動' : ''}</span>${evs.length ? `<i class="lb-badge">${evs.length}</i>` : ''}`;
    B.event.classList.toggle('off', !evs.length);
    B.event.setAttribute('aria-label', evs.length ? `活動，有 ${evs.length} 個` : '活動，現在沒有活動');
    if (!evBox.classList.contains('hidden')) { if (evs.length) fillEv(); else closeEv(); }
    fill(B.parent, 'parent', '家長', '');
    const bo = breedOpen(DK.Store && DK.Store.child ? DK.Store.child() : null); // 和書房同一個條件：打倒第一個 Boss 才打開
    fill(B.breed, 'breed', '培育屋', bo ? '' : BREED_LOCK_SIGN);
    B.breed.classList.toggle('locked', !bo);
    const c = DK.Store && DK.Store.child ? DK.Store.child() : null;
    if (c) hero.src = DK.Art.url(DK.Art.hero(c));
    return out;
  };

  world.addEventListener('click', (e) => {
    const b = e.target.closest('.lb-bld'); if (!b) return;
    const k = b.dataset.place;
    if (k === 'daily') { const d = document.getElementById('lobbyDaily'); if (d) d.click(); return; }
    if (k === 'shelf') { const s = document.getElementById('lobbyShelf'); if (s) s.click(); return; }
    if (k === 'parent') { const p = document.getElementById('lobbyParent'); if (p) p.click(); return; }
    if (k === 'event') { if (DK.Sound) DK.Sound.tap(); openEv(); return; }
    if (k === 'breed') {
      if (DK.Sound) DK.Sound.tap();
      if (!breedOpen(DK.Store && DK.Store.child ? DK.Store.child() : null)) { if (UI.flash) UI.flash(BREED_LOCK); return; }
      if (DK.BreedUI) DK.BreedUI.open(); return;
    }
    // 其他五棟：js/lobby.js 對整個大廳的點擊處理會看 data-place，做原本的事
  });
  DK.LobbyArt = { SPOT, ready: () => ready, fit, openEvents: openEv };
})(window.DK);
