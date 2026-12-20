// 魔法書屋大廳（2026-12-20 確認，1A 2A 3A 4A；mbh-v36 從測試版搬上正式版）
// 1A 先借用開始畫面的 3D 背景，地點用會發光的木牌按鈕；之後毛毛有額度再畫大廳圖。
// 2A 開始冒險、選角色以後先到大廳；卡牌圖鑑、書房、神秘書頁、家長按返回都回大廳。
//    關卡準備、打完的結算、中途離開還是回冒險地圖。
// 3A 冒險地圖上面只留名字、學期和科目、音樂，再加「大廳」按鈕；卡牌、書房、神秘書頁、家長移到大廳。
// 學期書櫃（2026-12-20 確認，2A）：大廳裡一塊招牌，和今日任務牌並排，點開就是 js/grade.js 的學期書櫃。
(function (DK) {
  const UI = DK.UI; if (!UI || typeof document === 'undefined') return;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => DK.esc(String(s));
  const AVATARS = { pink: '#ffd6e6', mint: '#bdf0e4', lemon: '#fff1a8', lavender: '#e0d4ff', sky: '#cdeaff' };
  const child = () => DK.Store.child();

  // ---------- 畫面 ----------
  const sec = document.createElement('section');
  sec.id = 'screen-lobby'; sec.className = 'screen hidden';
  sec.innerHTML = `<header class="bar">
      <button class="who" id="lobbyWho" type="button"></button>
      <h2>魔法書屋大廳<small class="lobby-sub"></small></h2>
      <div class="row"><span class="lobby-frag"></span><button class="btn small mus-btn" type="button" aria-label="背景音樂開關">♪ 開</button><button class="btn small ghost" id="lobbyParent" type="button">家長</button></div>
    </header>
    <div class="lobby-area">
      <button class="lb-place lb-go" data-place="map" type="button"></button>
      <button class="lb-place lb-cards" data-place="cards" type="button"></button>
      <button class="lb-place lb-synth" data-place="synth" type="button"></button>
      <button class="lb-place lb-room" data-place="room" type="button"></button>
      <button class="lb-place lb-pack" data-place="pack" type="button"></button>
      <button class="lb-daily" id="lobbyDaily" type="button"></button>
      <button class="lb-daily lb-shelf" id="lobbyShelf" type="button"></button>
      <img class="lb-hero" alt="">
      <div class="lb-events"></div>
    </div>`;
  const stage = document.getElementById('stage');
  const mapSec = document.getElementById('screen-map');
  if (stage && mapSec) mapSec.after(sec);
  // 今日任務的視窗原本放在地圖畫面裡，搬到最外層，大廳和地圖都能打開
  const dailyBox = document.getElementById('dailyBox');
  if (stage && dailyBox) stage.appendChild(dailyBox);
  // 地圖上面加「大廳」按鈕（3A）
  const mapRow = document.querySelector('#screen-map .bar .row');
  if (mapRow) {
    const b = document.createElement('button');
    b.className = 'btn small primary'; b.id = 'btnLobby'; b.type = 'button'; b.textContent = '大廳';
    b.onclick = () => { if (DK.Sound) DK.Sound.tap(); UI.show('lobby'); };
    mapRow.prepend(b);
  }
  // 返回鈕的字改成「大廳」
  const relabel = (sel, txt) => { const el = document.querySelector(sel); if (el) el.textContent = txt; };
  relabel('#screen-cards .bar [data-go="map"]', '返回大廳');
  relabel('#screen-pack .pack-actions [data-go="map"]', '回大廳');
  relabel('#roomBack', '返回大廳');
  relabel('#screen-parent .bar [data-go="map"]', '返回大廳');

  const css = document.createElement('style');
  css.textContent = [
    // 3A：地圖上面這幾個按鈕藏起來（按鈕還在，大廳會借用它們原本的功能）
    '#screen-map #btnPacks, #screen-map #btnCards, #screen-map #btnRoom, #screen-map #btnParent { display: none !important; }',
    '#screen-lobby.has-bg .bar { background: rgba(255,255,255,.8); border-color: rgba(61,44,94,.25); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); }',
    '#screen-lobby .bar h2 small { display: block; font-size: 13px; font-weight: 400; opacity: .8; }',
    '.lobby-frag { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; font-weight: 700; margin-right: 4px; }',
    '.lobby-frag img { width: 22px; height: 22px; }',
    '.lobby-area { position: relative; flex: 1; }',
    '.lb-place { position: absolute; transform: translate(-50%, -50%); font: inherit; color: var(--choco); cursor: pointer;',
    '  display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 2px 8px; text-align: left; width: max-content; min-width: 176px; padding: 8px 14px 8px 8px;',
    '  background: linear-gradient(#fbe2ae, #e8b56b); border: 3px solid var(--choco); border-radius: 18px;',
    '  box-shadow: 0 4px 0 var(--choco), 0 0 18px 4px rgba(255, 214, 120, .75); animation: lbGlow 2.6s ease-in-out infinite; }',
    '.lb-place:active { transform: translate(-50%, calc(-50% + 3px)); box-shadow: 0 1px 0 var(--choco), 0 0 18px 4px rgba(255, 214, 120, .75); }',
    '.lb-place img { grid-row: span 2; width: 58px; height: 58px; object-fit: contain; filter: drop-shadow(0 2px 2px rgba(61,44,94,.3)); }',
    '.lb-place b { font-size: 20px; line-height: 1.1; }',
    '.lb-place small { font-size: 13px; line-height: 1.25; opacity: .85; max-width: 9.5em; }',
    '.lb-place .lb-badge { position: absolute; top: -10px; right: -10px; min-width: 28px; height: 28px; padding: 0 6px; border-radius: 999px; background: #ef476f; color: #fff; border: 2px solid #fff; display: grid; place-items: center; font-weight: 700; font-size: 15px; }',
    '.lb-place.locked { filter: grayscale(.7); opacity: .85; animation: none; box-shadow: 0 4px 0 var(--choco); }',
    '.lb-go { left: 50%; top: 27%; min-width: 250px; padding: 10px 20px 10px 10px; }',
    '.lb-go img { width: 72px; height: 72px; }',
    '.lb-go b { font-size: 26px; }',
    '.lb-cards { left: 15%; top: 30%; }',
    '.lb-synth { left: 15%; top: 64%; }',
    '.lb-room { left: 85%; top: 30%; }',
    '.lb-pack { left: 85%; top: 64%; }',
    '.lb-daily { position: absolute; left: 39%; top: 54%; transform: translate(-50%, -50%); font: inherit; font-weight: 700; font-size: 17px; color: #fff; cursor: pointer;',
    '  padding: 8px 18px; background: linear-gradient(#a8743f, #7a4e26); border: 3px solid #4a2c14; border-radius: 12px; box-shadow: 0 4px 0 #4a2c14; text-shadow: 0 2px 0 #4a2c14; }',
    '.lb-daily .daily-dot { top: -6px; right: -6px; }',
    '.lb-shelf { left: 61%; }',
    '.lb-shelf b { display: inline-block; margin-left: 6px; padding: 0 7px; border-radius: 8px; background: #7b5cff; text-shadow: none; }',
    '.lb-hero { position: absolute; left: 50%; bottom: 46px; width: 104px; transform: translateX(-50%); pointer-events: none; animation: lbBreath 3s ease-in-out infinite; filter: drop-shadow(0 6px 4px rgba(61,44,94,.35)); }',
    '.lb-events { position: absolute; left: 0; right: 0; bottom: 6px; display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; padding: 0 10px; }',
    '.lb-events .btn { white-space: nowrap; }',
    '.lb-events .btn svg { width: 22px; height: 22px; flex: none; }',
    '@keyframes lbGlow { 0%, 100% { box-shadow: 0 4px 0 var(--choco), 0 0 12px 2px rgba(255, 214, 120, .55); } 50% { box-shadow: 0 4px 0 var(--choco), 0 0 22px 7px rgba(255, 224, 140, .95); } }',
    '@keyframes lbBreath { 0%, 100% { transform: translateX(-50%) scale(1); } 50% { transform: translateX(-50%) scale(1.03); } }',
    '@media (prefers-reduced-motion: reduce) { .lb-place, .lb-hero { animation: none; } }',
  ].join('\n');
  document.head.appendChild(css);

  // ---------- 哪些畫面要回大廳 ----------
  // 小朋友在這些畫面「按了按鈕」要去冒險地圖時，改到大廳（2A）：開始冒險、選角色、建立角色，
  // 卡牌圖鑑、神秘書頁、書房、家長的返回。關卡準備、結算、守塔和頭目戰的離開還是回地圖。
  // 只有按按鈕的當下才改（window.event 有值）；程式自己切到地圖（例如從學期書櫃換學期、重新載入後回地圖）照舊。
  const TO_LOBBY = new Set(['title', 'profiles', 'cards', 'pack', 'room', 'parent', 'synth']);
  const show0 = UI.show;
  UI.show = function (name) {
    if (name === 'map' && TO_LOBBY.has(this.cur) && window.event) name = 'lobby';
    return show0.call(this, name);
  };

  // ---------- 畫大廳 ----------
  const bookOf = (c) => {
    const id = c.settings && DK.MAPS[c.settings.book] ? c.settings.book : (DK.MAP_ORDER || Object.keys(DK.MAPS))[0];
    return DK.MAPS[id];
  };
  const setBg = () => {
    const on = !!DK.Art.custom.title_bg, haze = 'rgba(255, 255, 255, .22)';
    sec.classList.toggle('has-bg', on);
    sec.style.backgroundImage = on ? `linear-gradient(${haze}, ${haze}), url("${DK.Art.url('title_bg')}")` : '';
  };
  const place = (key, img, title, sub) => {
    const b = sec.querySelector(`[data-place="${key}"]`);
    b.innerHTML = `<img src="${DK.Art.url(img)}" alt=""><b>${esc(title)}</b><small>${esc(sub)}</small>`;
    return b;
  };
  const roomOpen = (c) => DK.Room && (DK.Room.fix(c).open || DK.Room.bossesBeaten(c).length > 0);

  UI.render.lobby = () => {
    const c = child(); if (!c) { show0.call(UI, 'profiles'); return; }
    setBg();
    $('#lobbyWho').innerHTML = `<span class="av-dot" style="--av:${AVATARS[c.avatar] || '#fff'}"><img src="${DK.Art.url(DK.Art.hero(c))}" alt=""></span>${esc(c.name)}`;
    sec.querySelector('.lobby-sub').textContent = `${c.name} 的魔法書屋`;
    sec.querySelector('.lobby-frag').innerHTML = `<img src="${DK.Art.url('fragment')}" alt="">書頁碎片 ${c.fragments} / ${DK.FRAGMENTS_PER_PACK}`;
    const m = bookOf(c);
    place('map', 'inkblob', '書本保衛戰', `${m ? (m.short || m.book) : ''}・打墨水怪`);
    const own = Object.keys(c.cards || {}).length;
    place('cards', 'c_dragon', '卡牌圖鑑', `已經有 ${own} 張卡`);
    place('synth', 'f_inkwell', '合成', '兩張卡變出新卡');
    const ro = roomOpen(c), rb = place('room', ro ? 'f_lamp' : 'lock', '我的書房', ro ? '擺設和寵物' : '打倒第一個 Boss 就能拿到');
    rb.classList.toggle('locked', !ro);
    if (ro && DK.Room.fix(c).news.length) rb.insertAdjacentHTML('beforeend', '<i class="lb-badge">新</i>');
    const pb = place('pack', 'pack', '神秘書頁', c.packs > 0 ? `有 ${c.packs} 頁可以打開` : '集滿書頁碎片就能拿到');
    if (c.packs > 0) pb.insertAdjacentHTML('beforeend', `<i class="lb-badge">${c.packs}</i>`);
    // 今日任務牌
    const d = $('#lobbyDaily');
    if (DK.Daily) {
      const got = DK.Daily.claimable(c);
      d.hidden = false;
      d.innerHTML = `今日任務 ${DK.Daily.doneCount(c)}/3${got ? '<i class="daily-dot" aria-label="有獎勵可以領"></i>' : ''}`;
    } else d.hidden = true;
    // 學期書櫃牌：寫現在玩的學期
    const sh = $('#lobbyShelf'), sem = DK.SEM;
    sh.hidden = !(DK.GradeXP && DK.GradeXP.openShelf && sem);
    if (sem) sh.innerHTML = `學期書櫃<b>${esc(DK.GradeXP ? DK.GradeXP.short(sem) : sem.name)}</b>`;
    sec.querySelector('.lb-hero').src = DK.Art.url(DK.Art.hero(c));
    // 活動：有活動時才出現。按鈕內容和功能借用地圖下面的活動按鈕（先把地圖畫一次，讓活動按鈕是最新的）
    const evBox = sec.querySelector('.lb-events');
    evBox.innerHTML = '';
    const act = DK.Events && DK.Events.active ? DK.Events.active() : [];
    if (act.length) {
      UI.render.map();
      document.querySelectorAll('#screen-map .map-foot .ev-btn').forEach((orig) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = orig.className; b.dataset.ev = orig.id; b.innerHTML = orig.innerHTML;
        const cs = getComputedStyle(orig);
        b.style.background = cs.backgroundColor; b.style.color = cs.color; b.style.borderColor = cs.borderTopColor;
        b.onclick = () => orig.click();
        evBox.appendChild(b);
      });
    }
  };

  // ---------- 按鈕 ----------
  const rerender = () => { if (UI.cur === 'lobby') UI.render.lobby(); };
  sec.addEventListener('click', (e) => {
    const p = e.target.closest('[data-place]'); if (!p) return;
    const c = child(); if (!c) return;
    const k = p.dataset.place;
    if (k === 'map') { if (DK.Sound) DK.Sound.tap(); show0.call(UI, 'map'); }
    else if (k === 'cards') { if (DK.Sound) DK.Sound.tap(); UI.show('cards'); }
    else if (k === 'synth') { if (DK.Sound) DK.Sound.tap(); DK.SynthUI.open(); }
    else if (k === 'room') { const b = document.getElementById('btnRoom'); if (b) b.click(); } // 書房原本的按鈕：沒開放時會說明
    else if (k === 'pack') { if (DK.Sound) DK.Sound.tap(); UI.show('pack'); }
  });
  $('#lobbyDaily').onclick = () => { const c = child(); if (!c || !DK.Daily) return; if (DK.Sound) DK.Sound.tap(); DK.Daily.open(c, rerender); };
  $('#lobbyShelf').onclick = () => { if (!child() || !DK.GradeXP) return; if (DK.Sound) DK.Sound.tap(); DK.GradeXP.openShelf(); };
  $('#lobbyParent').onclick = () => { const b = document.getElementById('btnParent'); if (b) b.click(); }; // 一樣要先答家長題
  $('#lobbyWho').onclick = () => { if (DK.Sound) DK.Sound.tap(); UI.show('profiles'); };
  // 存檔有變化（例如雲端讀到資料）時，大廳也重畫
  if (DK.Store && DK.Store.on) DK.Store.on(rerender);
  DK.Lobby = { render: () => UI.render.lobby(), TO_LOBBY };
})(window.DK);
