// 我的書房畫面：孵化的生物在房間裡走來走去、睡覺、跳一下；蛋在蛋籃裡搖；戰利品牆；「擺設」可以拖家具、換顏色、收起來。
// 存檔只在按「擺好了」（或擺設到一半直接離開書房）時寫一次；每天第一次進來拿小加成時也寫一次。
(function (DK) {
  const $ = DK.$, esc = DK.esc, UI = DK.UI;
  const W = DK.ROOM_W, H = DK.ROOM_H, PET = 84;
  const NEST = { x: 875, y: 478, w: 150 };
  const child = () => DK.Store.child();
  const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let edit = null; // 擺設中：{ items: 複製一份的家具位置, sel: 選到的家具, dirty }
  let fresh = new Set(); // 這次進來才剛拿到的家具／戰利品（發亮）
  let pets = [], timer = null, bubbleT = null;

  const fmtDay = (t) => { if (!t) return '更早以前'; const d = new Date(t); return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`; };
  const hueCss = (h) => (h ? `hue-rotate(${h}deg)` : 'none');
  const trophyBoss = (tk) => { const id = Object.keys(DK.ROOM_BOSS_GIFTS).find((s) => DK.ROOM_BOSS_GIFTS[s].trophy === tk); return id ? DK.Room.bossName(id) : ''; };

  // ---------- 畫面 ----------
  UI.render.room = () => {
    const c = child(); if (!c) return UI.show('profiles');
    const r = DK.Room.fix(c);
    const got = DK.Room.refresh(c);
    if (!r.open) { UI.show('map'); UI.flash('打倒第一個 Boss 就能拿到書房'); return; }
    if (!edit) {
      const day = DK.Room.daily(c);
      fresh = new Set(r.news);
      const changed = got.opened || got.items.length || got.trophies.length || day.first || r.news.length;
      r.news = [];
      if (changed) DK.Store.touch(c);
      const msg = [];
      if (day.frag) msg.push(`墨水井送你 1 片書頁碎片${day.packs ? '，湊滿一張神秘書頁了' : ''}`);
      if (day.eggs) msg.push(`魔法暖爐讓 ${day.eggs} 顆蛋暖暖的，各多 1 題`);
      if (msg.length) setTimeout(() => UI.flash(msg.join('；')), 400);
    }
    const area = $('#screen-room .room-area');
    const on = !!DK.Art.custom.room_bg;
    area.classList.toggle('has-bg', on);
    area.style.backgroundImage = on ? `url("${DK.Art.url('room_bg')}")` : '';
    $('#btnArrange').textContent = edit ? '擺好了' : '擺設';
    $('#btnArrange').classList.toggle('primary', !!edit);
    area.classList.toggle('editing', !!edit);
    drawItems(c); drawTrophies(c); drawNest(c); drawPets(c); drawTools(c);
    hideBubble();
    startPets();
  };

  const itemsOf = (c) => (edit ? edit.items : c.room.items);
  const drawItems = (c) => {
    const items = itemsOf(c);
    $('#screen-room .room-items').innerHTML = Object.keys(DK.FURNITURE).filter((k) => items[k] && items[k].placed).map((k) => {
      const f = DK.FURNITURE[k], o = items[k];
      const z = f.flat ? 1 : f.wall ? 2 : Math.round(o.y);
      return `<img class="furn${f.flat ? ' flat' : ''}${fresh.has(k) ? ' fresh' : ''}${edit && edit.sel === k ? ' sel' : ''}" data-k="${k}" src="${DK.Art.url(f.art)}" alt="${esc(f.name)}" draggable="false"
        style="left:${o.x - f.w / 2}px;top:${o.y - f.w}px;width:${f.w}px;height:${f.w}px;z-index:${z};filter:${hueCss(o.hue)}">`;
    }).join('');
    $('#screen-room .room-items').querySelectorAll('.furn').forEach((el) => {
      el.addEventListener('pointerdown', (e) => (edit ? dragStart(e, el) : null));
      el.addEventListener('click', () => {
        if (edit) return;
        const f = DK.FURNITURE[el.dataset.k], o = items[el.dataset.k];
        DK.Sound.tap(); bubble(o.x, o.y - f.w, `<b>${esc(f.name)}</b>${f.bonus ? `<br>${esc(f.bonus)}` : ''}`);
      });
    });
  };
  const drawTrophies = (c) => {
    const t = c.room.trophies;
    const box = $('#screen-room .trophy-wall');
    box.innerHTML = `<span class="tw-title">戰利品</span><div class="tw-slots">${Object.keys(DK.TROPHIES).map((k) => {
      const tr = DK.TROPHIES[k], has = t[k] !== undefined;
      return `<button class="trophy${has ? '' : ' none'}${fresh.has('t:' + k) ? ' fresh' : ''}" data-t="${k}" type="button"><img src="${DK.Art.url(tr.art)}" alt="${has ? esc(tr.name) : '還沒拿到'}"></button>`;
    }).join('')}</div>`;
    box.querySelectorAll('.trophy').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.t, tr = DK.TROPHIES[k], has = t[k] !== undefined, boss = trophyBoss(k);
      DK.Sound.tap(); b.classList.remove('tap-hop'); void b.offsetWidth; b.classList.add('tap-hop');
      const rc = b.getBoundingClientRect(), ar = $('#screen-room .room-area').getBoundingClientRect(), sc = ar.width / W || 1;
      const x = (rc.left + rc.width / 2 - ar.left) / sc, y = (rc.bottom - ar.top) / sc + 70;
      bubble(x, y, has ? `<b>${esc(tr.name)}</b><br>${fmtDay(t[k])}打倒${esc(boss)}` : `<b>？？？</b><br>打倒${esc(boss)}就能拿到`);
    }));
  };
  const drawNest = (c) => {
    const eggs = Object.keys(DK.CARDS).filter((k) => DK.isEgg(c, k));
    const shown = eggs.slice(0, 4), more = eggs.length - shown.length;
    const el = $('#screen-room .room-nest');
    el.style.cssText = `left:${NEST.x - NEST.w / 2}px;top:${NEST.y - NEST.w}px;width:${NEST.w}px;height:${NEST.w}px;z-index:${NEST.y}`;
    el.innerHTML = `<img class="nest-img" src="${DK.Art.url('f_nest')}" alt="蛋籃">${shown.map((k, i) => `<button class="nest-egg" data-k="${k}" type="button" style="left:${[22, 58, 38, 74][i]}px;top:${[46, 44, 30, 28][i]}px;animation-delay:${i * 0.5}s"><img src="${DK.Art.url(DK.eggArt(k))}" alt="蛋"></button>`).join('')}${more > 0 ? `<span class="nest-more">+${more}</span>` : ''}`;
    el.querySelector('.nest-img').addEventListener('click', () => {
      DK.Sound.tap(); bubble(NEST.x, NEST.y - NEST.w + 40, eggs.length ? `<b>蛋籃</b><br>有 ${eggs.length} 顆蛋，點蛋看看還要多久孵化` : '<b>蛋籃</b><br>現在沒有蛋。打開神秘書頁拿到新生物時，蛋會放在這裡');
    });
    el.querySelectorAll('.nest-egg').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k, o = c.cards[k]; if (!o || !DK.isEgg(c, k)) return;
      DK.Sound.pop(); b.classList.remove('tap-shake'); void b.offsetWidth; b.classList.add('tap-shake');
      bubble(NEST.x, NEST.y - NEST.w + 40, `<b>${DK.RARITY[DK.CARDS[k].rarity]}的蛋</b><br>再答對 ${Math.max(1, DK.EGG_HATCH - o.egg)} 題就會孵化`);
    }));
  };

  // ---------- 生物 ----------
  const evoLine = (c, k) => {
    const e = DK.evoState(c, k);
    if (!e) return '已經是最終型態';
    if (e.waitLevel) return `升到 Lv.${e.level} 開始累積進化`;
    if (e.ready) return '可以進化了！到卡牌圖鑑按「進化」';
    if (e.waitBoss && e.have >= e.need) return '還要帶著牠在勇者難度打倒一隻墨水王';
    return `再答對 ${e.need - e.have} 題可以進化`;
  };
  const drawPets = (c) => {
    const box = $('#screen-room .room-pets');
    const ks = Object.keys(DK.CARDS).filter((k) => c.cards[k] && !DK.isEgg(c, k));
    const old = {}; pets.forEach((p) => (old[p.k] = p));
    pets = ks.map((k, i) => {
      const p = old[k] || { k, x: 120 + ((i * 137) % 700), y: 300 + ((i * 53) % 170), busy: 0 };
      return { k, x: p.x, y: p.y, busy: 0 };
    });
    box.innerHTML = pets.map((p) => `<button class="pet" data-k="${p.k}" type="button" style="${petPos(p)}"><img src="${DK.Art.url(DK.cardArt(c, p.k))}" alt="${esc(DK.cardName(c, p.k))}" draggable="false"><i class="zz">Zz</i></button>`).join('');
    pets.forEach((p) => {
      p.el = box.querySelector(`.pet[data-k="${p.k}"]`);
      p.el.addEventListener('click', () => {
        if (edit) return;
        const o = c.cards[p.k];
        p.el.classList.remove('sleep', 'hop'); void p.el.offsetWidth; p.el.classList.add('hop');
        p.busy = Date.now() + 1500;
        setTimeout(() => p.el && p.el.classList.remove('hop'), 600);
        heart(p.x, p.y - PET);
        DK.Sound.pop();
        bubble(p.x, p.y - PET - 6, `<b>${esc(DK.cardName(c, p.k))}</b>　Lv.${o.level}　${DK.STAGE_NAME[DK.cardStage(c, p.k)]}<br>${evoLine(c, p.k)}`);
      });
    });
  };
  const petPos = (p) => `left:${p.x - PET / 2}px;top:${p.y - PET}px;z-index:${Math.round(p.y) + 1}`;
  const tick = () => {
    if (UI.cur !== 'room') { clearInterval(timer); timer = null; return; }
    if (reduce()) return;
    const now = Date.now();
    pets.forEach((p) => {
      if (!p.el || now < p.busy || Math.random() > 0.3) return;
      const roll = Math.random();
      p.el.classList.remove('sleep');
      if (roll < 0.6) { // 走到別的地方
        const nx = 60 + Math.random() * (W - 120), ny = DK.ROOM_FLOOR_TOP + 70 + Math.random() * (H - DK.ROOM_FLOOR_TOP - 76);
        const d = Math.min(5, Math.max(0.8, Math.hypot(nx - p.x, ny - p.y) / 70));
        p.el.classList.toggle('left', nx < p.x);
        p.el.classList.add('walk');
        p.el.style.transition = `left ${d}s linear, top ${d}s linear`;
        p.x = nx; p.y = ny; p.el.style.cssText += ';' + petPos(p);
        p.busy = now + d * 1000 + 500;
        setTimeout(() => p.el && p.el.classList.remove('walk'), d * 1000);
      } else if (roll < 0.8) { // 睡一下
        p.el.classList.add('sleep'); p.busy = now + 4000 + Math.random() * 3000;
      } else { // 跳一下
        p.el.classList.add('hop'); p.busy = now + 900;
        setTimeout(() => p.el && p.el.classList.remove('hop'), 600);
      }
    });
  };
  const startPets = () => { if (!timer) timer = setInterval(tick, 800); };

  // ---------- 對話框、愛心 ----------
  const bubble = (x, y, html) => {
    const b = $('#screen-room .room-bubble');
    b.innerHTML = html; b.classList.remove('hidden');
    const bw = 260;
    b.style.left = Math.max(6, Math.min(W - bw - 6, x - bw / 2)) + 'px';
    b.style.top = Math.max(6, y - 74) + 'px';
    clearTimeout(bubbleT); bubbleT = setTimeout(hideBubble, 3600);
  };
  const hideBubble = () => { const b = $('#screen-room .room-bubble'); if (b) b.classList.add('hidden'); };
  const heart = (x, y) => {
    const h = document.createElement('span'); h.className = 'room-heart'; h.textContent = '❤';
    h.style.left = x + 'px'; h.style.top = y + 'px';
    $('#screen-room .room-area').appendChild(h);
    setTimeout(() => h.remove(), 1000);
  };

  // ---------- 擺設 ----------
  const drawTools = (c) => {
    const tools = $('#screen-room .room-tools');
    tools.classList.toggle('hidden', !edit);
    if (!edit) return;
    const it = edit.items, sel = edit.sel && it[edit.sel] && it[edit.sel].placed ? edit.sel : null;
    const stored = Object.keys(DK.FURNITURE).filter((k) => it[k] && !it[k].placed);
    tools.innerHTML = `<div class="rt-sel">${sel ? `<b>${esc(DK.FURNITURE[sel].name)}</b>
        <span class="rt-colors">${DK.ROOM_COLORS.map((h) => `<button class="rt-color${(it[sel].hue || 0) === h ? ' on' : ''}" data-h="${h}" type="button" aria-label="換顏色"><img src="${DK.Art.url(DK.FURNITURE[sel].art)}" alt="" style="filter:${hueCss(h)}"></button>`).join('')}</span>
        <button class="btn small" id="rtStore" type="button">收起</button>` : '<span class="rt-tip">拖家具換位置；點一下家具可以換顏色或收起來</span>'}</div>
      <div class="rt-stored">${stored.length ? '<span>收起來的：</span>' + stored.map((k) => `<button class="rt-item" data-k="${k}" type="button"><img src="${DK.Art.url(DK.FURNITURE[k].art)}" alt=""><span>${esc(DK.FURNITURE[k].name)}</span></button>`).join('') : ''}</div>`;
    tools.querySelectorAll('.rt-color').forEach((b) => b.addEventListener('click', () => {
      it[sel].hue = Number(b.dataset.h); edit.dirty = true; DK.Sound.tap(); redrawEdit(c);
    }));
    if ($('#rtStore')) $('#rtStore').onclick = () => { it[sel].placed = false; edit.sel = null; edit.dirty = true; DK.Sound.tap(); redrawEdit(c); };
    tools.querySelectorAll('.rt-item').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k, f = DK.FURNITURE[k];
      const [x, y] = DK.Room.clamp(k, f.pos[0], f.pos[1]);
      Object.assign(it[k], { x, y, placed: true }); edit.sel = k; edit.dirty = true; DK.Sound.pop(); redrawEdit(c);
    }));
  };
  const redrawEdit = (c) => { drawItems(c); drawTools(c); };
  const dragStart = (e, el) => {
    e.preventDefault();
    const c = child(), k = el.dataset.k, o = edit.items[k], f = DK.FURNITURE[k];
    const area = $('#screen-room .room-area'), ar = area.getBoundingClientRect(), sc = ar.width / W || 1;
    const px = (ev) => [(ev.clientX - ar.left) / sc, (ev.clientY - ar.top) / sc];
    const [sx, sy] = px(e), ox = o.x - sx, oy = o.y - sy;
    let moved = false;
    if (edit.sel !== k) { edit.sel = k; area.querySelectorAll('.furn.sel').forEach((x) => x.classList.remove('sel')); el.classList.add('sel'); drawTools(c); }
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* 舊瀏覽器 */ }
    const move = (ev) => {
      const [mx, my] = px(ev);
      if (!moved && Math.hypot(mx - sx, my - sy) < 4) return;
      moved = true;
      const [x, y] = DK.Room.clamp(k, mx + ox, my + oy);
      o.x = x; o.y = y; edit.dirty = true;
      el.style.left = x - f.w / 2 + 'px'; el.style.top = y - f.w + 'px';
      if (!f.flat && !f.wall) el.style.zIndex = Math.round(y);
    };
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  // 擺好了：一次存檔
  const commit = () => {
    const c = child(); if (!c || !edit) return;
    const changed = edit.dirty;
    if (changed) { c.room.items = edit.items; DK.Store.touch(c); DK.Store.flush(); }
    edit = null;
    return changed;
  };
  const toggleEdit = () => {
    const c = child(); if (!c) return;
    DK.Sound.tap();
    if (edit) { const changed = commit(); fresh = new Set(); UI.render.room(); if (changed) UI.flash('書房擺好了！'); return; }
    edit = { items: JSON.parse(JSON.stringify(c.room.items)), sel: null, dirty: false };
    fresh = new Set(); UI.render.room();
  };
  const leave = () => { DK.Sound.tap(); if (edit) commit(); UI.show('map'); };

  // 地圖上的書房按鈕（還沒開放時顯示鎖）
  const mapButton = () => {
    const c = child(), b = $('#btnRoom'); if (!c || !b) return;
    const r = DK.Room.fix(c), open = r.open || DK.Room.bossesBeaten(c).length > 0;
    b.classList.toggle('locked', !open);
    b.innerHTML = open ? `書房${r.news.length ? '<i class="news-dot">新</i>' : ''}` : `<img src="${DK.Art.url('lock')}" alt="">書房`;
  };
  const prevMap = UI.render.map;
  UI.render.map = () => { prevMap(); mapButton(); };

  const init = () => {
    $('#btnRoom').addEventListener('click', () => {
      const c = child(); if (!c) return;
      if (!DK.Room.fix(c).open && !DK.Room.bossesBeaten(c).length) { DK.Sound.tap(); UI.flash('打倒第一個 Boss 就能拿到書房'); return; }
      DK.Sound.tap(); UI.show('room');
    });
    $('#btnArrange').addEventListener('click', toggleEdit);
    $('#roomBack').addEventListener('click', leave);
    $('#screen-room .room-area').addEventListener('click', (e) => {
      if (edit && e.target.classList.contains('room-area')) { edit.sel = null; redrawEdit(child()); }
    });
  };
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }
  // 給測試用
  DK.RoomUI = { commit, isEditing: () => !!edit, startEdit: () => { if (!edit) toggleEdit(); }, edit: () => edit, tick, pets: () => pets };
})(window.DK);
