// 測試版 mbh-v54：假 3D 的卡牌放大旋轉、魔王圖鑑、書房「拿起來看」。只在測試版載入（test/play.html）。
// - 卡牌圖鑑：點一張自己有的生物（不是蛋），卡牌放大到中間，左右拖可以轉；卡牌有厚度、背面是程式畫的魔法書、轉的時候會反光，生物會稍微浮出卡面。
// - 魔王圖鑑：卡牌圖鑑上方的「魔王圖鑑」按鈕。28 隻魔王（巨大版算在原本那隻裡面）；打倒過的可以點開放在會轉的魔法台上看，
//   還沒打倒的只有黑影和「？？？」。魔王的厚度是同一張圖疊 10 層，背面是變暗、左右相反的影子。
// - 書房：點一隻生物，跳一下、冒愛心，然後拿起來放大看（同一個看卡畫面，按「放回去」）。
// - 魔王圖鑑點開打倒過的魔王，會寫牠送你的書房飾品。
// - 手機設定「減少動態效果」時不自己轉，只能用手拖。
// 隱藏卡：這裡只會打開「自己已經有的」卡，不列出任何卡的清單，所以沒拿到的隱藏卡不會出現。
(function (DK) {
  const $ = DK.$, esc = DK.esc, UI = DK.UI;
  const child = () => DK.Store.child();
  const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAYERS = 10; // 魔王疊幾層
  const SPIN = { card: 18, boss: 24 }; // 自己慢慢轉：每秒幾度

  const evoLine = (c, k) => {
    const e = DK.evoState(c, k);
    if (!e) return '已經是最終型態';
    if (e.waitLevel) return `升到 Lv.${e.level} 開始累積進化`;
    if (e.ready) return '可以進化了！到卡牌圖鑑按「進化」';
    if (e.waitBoss && e.have >= e.need) return '還要帶著牠在勇者難度打倒一隻墨水王';
    return `再答對 ${e.need - e.have} 題可以進化`;
  };

  // ---------- 魔王資料：同一張圖的魔王算同一隻（一上、一下、二上的算盤蟲王一樣；巨大版也算在原本那隻） ----------
  const bossList = () => {
    const list = [], by = {};
    Object.values(DK.MAPS || {}).forEach((m) => (m.stages || []).forEach((st) => {
      if (st.kind !== 'boss' || !st.boss) return;
      const art = st.boss.art || 'boss';
      let e = by[art];
      if (!e) { e = by[art] = { art, name: '', books: [], stages: [], big: [] }; list.push(e); }
      const big = !!st.boss.g3big || /^巨大/.test(st.boss.name);
      if (big) { e.big.push(st.id); if (!e.bigName) e.bigName = st.boss.name.replace(/^巨大/, ''); } else { e.stages.push(st.id); if (!e.name) e.name = st.boss.name; }
      const book = m.sub || m.name || m.short || '';
      if (book && !e.books.includes(book)) e.books.push(book);
    }));
    list.forEach((e) => { if (!e.name) e.name = e.bigName || '魔王'; delete e.bigName; });
    return list;
  };
  const clears = (c, ids) => ids.reduce((n, id) => n + (((c.progress.stages[id] || {}).clears) || 0), 0);
  const bossState = (c, e) => {
    const small = clears(c, e.stages), big = clears(c, e.big);
    return { beaten: small + big > 0, wins: small + big, bigBeaten: big > 0 };
  };

  // ---------- 看卡／看魔王的視窗 ----------
  let box = null, view = null, raf = 0;
  const ensureBox = () => {
    if (box) return box;
    box = document.createElement('div');
    box.id = 'dx3d'; box.className = 'overlay hidden dx-overlay';
    box.innerHTML = '<div class="dx-panel"><div class="dx-stage" aria-label="左右拖可以轉"><div class="dx-spin"></div></div><div class="dx-info"></div><div class="row center"><button class="btn primary dx-close" type="button">關起來</button></div></div>';
    $('#confirmBox').before(box);
    const stage = box.querySelector('.dx-stage');
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    box.querySelector('.dx-close').addEventListener('click', () => { DK.Sound.tap(); close(); });
    stage.addEventListener('pointerdown', (e) => {
      if (!view) return;
      e.preventDefault();
      view.drag = { x: e.clientX, a: view.a, t: Date.now() }; view.vel = 0; view.idleAt = 0;
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* 舊瀏覽器 */ }
    });
    stage.addEventListener('pointermove', (e) => {
      if (!view || !view.drag) return;
      const now = Date.now(), na = view.drag.a + (e.clientX - view.drag.x) * 0.7;
      const dt = Math.max(1, now - (view.lastT || now));
      view.vel = ((na - view.a) / dt) * 1000; view.lastT = now;
      view.a = na; paint();
    });
    const up = () => { if (!view || !view.drag) return; view.drag = null; view.idleAt = Date.now() + 2200; };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    document.addEventListener('keydown', (e) => { if (view && e.key === 'Escape') close(); });
    return box;
  };

  // 角度畫上去：轉的角度、反光的位置
  const paint = () => {
    if (!view || !box) return;
    const spin = box.querySelector('.dx-spin');
    spin.style.transform = `rotateX(-8deg) rotateY(${view.a.toFixed(1)}deg)`;
    const r = (view.a * Math.PI) / 180;
    spin.style.setProperty('--sh', (50 + 70 * Math.sin(r)).toFixed(1) + '%');
    spin.style.setProperty('--shop', (0.25 + 0.55 * Math.abs(Math.sin(r))).toFixed(2));
  };
  const loop = () => {
    raf = 0;
    if (!view) return;
    const now = Date.now(), dt = Math.min(0.05, (now - (view.t || now)) / 1000); view.t = now;
    if (!view.drag) {
      if (Math.abs(view.vel) > 2) { view.a += view.vel * dt; view.vel *= Math.pow(0.04, dt); } // 放手後慢慢停
      else if (!reduce() && now > view.idleAt) view.a += SPIN[view.kind] * dt; // 沒在拖就自己慢慢轉
    }
    paint();
    raf = requestAnimationFrame(loop);
  };
  const openView = (kind, html, info, closeText) => {
    ensureBox();
    view = { kind, a: kind === 'card' ? -24 : -30, vel: 0, drag: null, idleAt: 0, t: Date.now() };
    box.querySelector('.dx-spin').className = `dx-spin dx-${kind}`;
    box.querySelector('.dx-spin').innerHTML = html;
    box.querySelector('.dx-info').innerHTML = info;
    box.querySelector('.dx-close').textContent = closeText || '關起來';
    box.classList.remove('hidden');
    paint();
    if (!raf && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(loop);
  };
  const close = () => {
    if (!box) return;
    box.classList.add('hidden');
    box.querySelector('.dx-spin').innerHTML = '';
    view = null;
    if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
    raf = 0;
  };

  // 卡牌：厚度（四個邊）、正面（生物浮出來）、背面（魔法書）
  const openCard = (k, opts) => {
    const c = child(); if (!c) return false;
    const o = c.cards[k], card = DK.CARDS[k];
    if (!o || !card || DK.isEgg(c, k)) return false; // 只看自己有的、已經孵出來的
    const stg = DK.cardStage(c, k), el = DK.ELEMENTS[card.element] || {}, name = DK.cardName(c, k);
    const art = DK.Art.url(DK.cardArt(c, k));
    const html = `<div class="dx-card r${card.rarity} st${stg}" style="--el:${el.color || '#a88bff'}">
      <div class="dx-edge dx-l"></div><div class="dx-edge dx-r"></div><div class="dx-edge dx-t"></div><div class="dx-edge dx-b"></div>
      <div class="dx-face dx-front"><div class="card-top"><span>${DK.RARITY[card.rarity]}</span><span>Lv.${o.level}</span></div>
        <div class="dx-window"></div><b class="dx-name">${esc(name)}</b><span class="dx-stg">${DK.STAGE_NAME[stg]}・${esc(el.name || '')}屬性</span><i class="dx-shine"></i></div>
      <img class="dx-pop" src="${art}" alt="${esc(name)}" draggable="false">
      <div class="dx-face dx-back"><div class="dx-book"><span class="dx-star">✦</span><span class="dx-title">魔法書屋</span></div><i class="dx-shine"></i></div>
    </div>`;
    const info = `<b>${esc(name)}</b>　Lv.${o.level}　${DK.STAGE_NAME[stg]}<br><span class="dx-sub">${esc(evoLine(c, k))}</span><br><span class="dx-tip">左右拖可以轉</span>`;
    openView('card', html, info, opts && opts.room ? '放回去' : '關起來');
    return true;
  };

  // 書房飾品（mbh-v54 測試版）：打倒過的魔王送的飾品；只在打倒過的魔王這裡顯示
  const decoLine = (art) => {
    const k = DK.Room && DK.Room.decoOf ? DK.Room.decoOf(art) : '', f = k && DK.FURNITURE[k];
    return f ? `<br><span class="dx-sub dx-deco"><img src="${DK.Art.url(f.art)}" alt="">送你的飾品：${esc(f.name)}（在書房）</span>` : '';
  };
  // 魔王：魔法台＋同一張圖疊 10 層，最後面是變暗、左右相反的影子
  const openBoss = (art) => {
    const c = child(); if (!c) return false;
    const e = bossList().find((x) => x.art === art); if (!e) return false;
    const s = bossState(c, e); if (!s.beaten) return false;
    const src = DK.Art.url(art);
    let layers = '';
    for (let i = 0; i < LAYERS; i++) {
      const z = -6 + (12 * i) / (LAYERS - 1), front = i === LAYERS - 1;
      layers += `<img class="dx-ly${front ? ' dx-ly-front' : ''}" src="${src}" alt="${front ? esc(e.name) : ''}" draggable="false" style="transform:translateZ(${z.toFixed(2)}px)">`;
    }
    const html = `<div class="dx-podium"><i class="dx-ring"></i></div><div class="dx-bossfig">${layers}<img class="dx-ly dx-ly-back" src="${src}" alt="" draggable="false"></div>`;
    const info = `<b>${esc(e.name)}</b>　打倒 ${s.wins} 次<br><span class="dx-sub">出現在：${esc(e.books.join('、'))}</span>${e.big.length ? `<br><span class="dx-sub">巨大版：${s.bigBeaten ? '也打倒了！' : '還沒打倒'}</span>` : ''}${decoLine(e.art)}<br><span class="dx-tip">左右拖可以轉</span>`;
    openView('boss', html, info);
    return true;
  };

  // ---------- 魔王圖鑑清單 ----------
  let dex = null;
  const ensureDex = () => {
    if (dex) return dex;
    dex = document.createElement('div');
    dex.id = 'bossDex'; dex.className = 'overlay hidden';
    dex.innerHTML = '<div class="panel bd-panel"><div class="bd-head"><h3>魔王圖鑑 <small class="bd-count"></small></h3><button class="btn small bd-close" type="button">關起來</button></div><div class="bd-grid"></div></div>';
    $('#confirmBox').before(dex);
    dex.addEventListener('click', (e) => { if (e.target === dex) closeDex(); });
    dex.querySelector('.bd-close').addEventListener('click', () => { DK.Sound.tap(); closeDex(); });
    return dex;
  };
  const openDex = () => {
    const c = child(); if (!c) return;
    ensureDex();
    const list = bossList();
    const st = list.map((e) => bossState(c, e));
    dex.querySelector('.bd-count').textContent = `已打倒 ${st.filter((s) => s.beaten).length}/${list.length}`;
    dex.querySelector('.bd-grid').innerHTML = list.map((e, i) => {
      const s = st[i];
      return `<button class="bd-boss${s.beaten ? '' : ' unknown'}" data-art="${esc(e.art)}" type="button"><img src="${DK.Art.url(e.art)}" alt="" draggable="false"><b>${s.beaten ? esc(e.name) : '？？？'}</b></button>`;
    }).join('');
    dex.querySelectorAll('.bd-boss').forEach((b) => b.addEventListener('click', () => {
      if (b.classList.contains('unknown')) {
        DK.Sound.tap(); b.classList.remove('tap-shake'); void b.offsetWidth; b.classList.add('tap-shake');
        UI.flash('還沒打倒這隻魔王');
        return;
      }
      DK.Sound.pop(); openBoss(b.dataset.art);
    }));
    dex.classList.remove('hidden');
  };
  const closeDex = () => { if (dex) dex.classList.add('hidden'); };

  // ---------- 接到卡牌圖鑑上 ----------
  const prevCards = UI.render.cards;
  UI.render.cards = () => {
    prevCards();
    DK.$$('#screen-cards .card[data-k]:not(.egg) > img').forEach((im) => im.addEventListener('click', () => {
      const k = im.closest('.card').dataset.k;
      clearTimeout(im._dxT); im._dxT = setTimeout(() => { if (UI.cur === 'cards') openCard(k); }, 320); // 先跳一下再放大
    }));
  };
  const prevShow = UI.show;
  UI.show = function (...a) { close(); closeDex(); return prevShow.apply(this, a); }; // 換畫面時把視窗收起來

  const init = () => {
    const synth = $('#btnSynth');
    if (synth && !$('#btnBossDex')) {
      const b = document.createElement('button');
      b.className = 'btn small'; b.id = 'btnBossDex'; b.type = 'button'; b.textContent = '魔王圖鑑';
      synth.before(b);
      b.addEventListener('click', () => { DK.Sound.tap(); openDex(); });
    }
  };
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  }

  DK.Dex3D = { openCard, openBoss, openDex, close, closeDex, bossList, bossState, evoLine, isOpen: () => !!view, view: () => view };
})(window.DK);
