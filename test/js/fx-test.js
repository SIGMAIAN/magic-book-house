// 測試版：卡牌技能特效（毛毛畫的 16 張特效圖，所有卡共用）
// 保衛戰：子彈加上科目顏色的光，絕招比較大、有金邊；打中時在墨水怪身上跳出那個技能的圖；光環卡充能時腳下有花圈。
// 卡牌戰：攻擊圖從主角飛向魔王；護盾罩住主角；補血愛心往上飄；輔助在主角頭上出現金色箭頭。
// 只在測試版載入（build-play.js），正式版不受影響。圖還沒載好或缺圖時，照舊畫原本的圓點。
(function (DK) {
  if (!DK || !DK.TD) return;
  const NAMES = ['shot', 'rapid', 'snipe', 'burst', 'frost', 'heal', 'break', 'knock', 'stun', 'bolt', 'whirl', 'aura', 'attack', 'shield', 'hearts', 'boost'];
  const IMG = {};
  NAMES.forEach((n) => { const im = new Image(); im.decoding = 'async'; im.src = `test/art/fx/fx_${n}.png`; IMG[n] = im; });
  const ready = (n) => { const im = IMG[n]; return !!(im && im.complete && im.naturalWidth > 0); };
  const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX_FX = 40;
  const DIRECTED = { shot: 1, rapid: 1, snipe: 1, bolt: 1 }; // 有方向的圖（畫的時候朝右）

  // 每張卡對應一種特效：照順序找，第一個符合的就用
  const kindOf = (td) => {
    if (!td) return 'shot';
    if (td.all) return 'whirl';
    if (td.chain) return 'bolt';
    if (td.stun) return 'stun';
    if (td.knock) return 'knock';
    if (td.guardBreak) return 'break';
    if (td.heal) return 'heal';
    if (td.splash) return 'burst';
    if (td.aura) return 'aura';
    if (td.slow) return 'frost';
    if ((td.range || 0) >= 200) return 'snipe';
    if ((td.rate || 1) <= 0.3) return 'rapid';
    return 'shot';
  };
  const colorOf = (id) => { const c = DK.CARDS && DK.CARDS[id], e = c && DK.ELEMENTS && DK.ELEMENTS[c.element]; return (e && e.color) || '#c9a6ff'; };
  DK.FX = { kindOf, colorOf, IMG, ready, MAX_FX, list: () => Object.keys(DK.CARDS || {}).map((id) => ({ id, name: DK.CARDS[id].name, fx: kindOf(DK.CARDS[id].td), battle: DK.CARDS[id].battle && DK.CARDS[id].battle.kind })) };

  // 柔和的光（科目顏色），先畫好存起來
  const glows = {};
  const glow = (c) => {
    if (glows[c] !== undefined) return glows[c];
    let cv = null;
    try {
      cv = document.createElement('canvas'); cv.width = cv.height = 64;
      const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 4, 32, 32, 32);
      gr.addColorStop(0, c); gr.addColorStop(0.45, c); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalAlpha = 0.75; g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    } catch (e) { cv = null; }
    return (glows[c] = cv);
  };

  let patched = false;
  const patch = (game) => {
    if (patched || !game) return;
    const P = Object.getPrototypeOf(game);
    if (!P || typeof P.draw !== 'function' || typeof P.hitExtra !== 'function' || typeof P.tickFx !== 'function') return;
    patched = true;
    const addFx = (g, f) => { g._skfx = g._skfx || []; g._skfx.push(f); if (g._skfx.length > MAX_FX) g._skfx.splice(0, g._skfx.length - MAX_FX); };

    // 打中：找出是哪一發子彈（同一隻怪、同一組數值、剛打中），在怪身上跳出圖
    const hitExtra = P.hitExtra;
    P.hitExtra = function (m, td, dmg) {
      try {
        if (m && td && !this.calm) {
          const s = (this.shots || []).find((x) => x.done && !x._fxDone && x.target === m && x.td === td);
          if (s) {
            s._fxDone = true;
            const k = s.normal ? 'shot' : kindOf(td);
            addFx(this, { k, x: m.x, y: m.y - 10, t: 0.45, t0: 0.45, size: s.normal ? 34 : k === 'burst' ? 70 + (td.splash || 0) * 0.6 : 56, c: colorOf(s.card), sp: !s.normal });
          } else if (td.all) { // 旋風：一次打全部，每座塔每一下只畫一個
            const tw = (this.towers || []).find((t) => t.card && t.card.td === td);
            if (tw && tw._whirlAt !== this.t) { tw._whirlAt = this.t; addFx(this, { k: 'whirl', x: tw.x, y: tw.y, t: 0.5, t0: 0.5, size: Math.min(200, (td.range || 130) * 1.3), c: colorOf(tw.cardId), sp: true, spin: 1 }); }
          }
        }
      } catch (e) { /* 特效出錯不影響遊戲 */ }
      return hitExtra.call(this, m, td, dmg);
    };

    const tickFx = P.tickFx;
    P.tickFx = function (dt) {
      if (this._skfx) { for (const f of this._skfx) f.t -= dt; this._skfx = this._skfx.filter((f) => f.t > 0); }
      return tickFx.call(this, dt);
    };

    const draw = P.draw;
    P.draw = function (ctx) {
      const all = this.shots || [];
      const mine = [], rest = [];
      for (const s of all) { const k = s.normal ? 'shot' : kindOf(s.td); const fk = DIRECTED[k] ? k : 'shot'; (ready(fk) ? mine : rest).push(s); }
      this.shots = rest; // 圖還沒好的子彈照舊畫圓點
      try { draw.call(this, ctx); } finally { this.shots = all; }
      try { drawMine(this, ctx, mine); } catch (e) { /* 特效出錯不影響遊戲 */ }
    };
  };

  const drawImg = (ctx, k, x, y, size, rot, alpha) => {
    if (!ready(k)) return false;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); if (rot) ctx.rotate(rot);
    ctx.drawImage(IMG[k], -size / 2, -size / 2, size, size); ctx.restore();
    return true;
  };

  const drawMine = (g, ctx, mine) => {
    const still = reduce();
    // 光環卡充能時，腳下一圈花環（中間是空的，生物站在中間）
    for (const tw of g.towers || []) {
      if (!(tw.card && tw.card.td && tw.card.td.aura && tw.charge > 0)) continue;
      drawImg(ctx, 'aura', tw.x, tw.y + 4, 128, still ? 0 : g.t * 0.6, 0.85);
    }
    // 子彈
    for (const s of mine) {
      const k = s.normal ? 'shot' : kindOf(s.td), fk = DIRECTED[k] ? k : 'shot';
      const tx = s.target ? s.target.x : s.x + 1, ty = s.target ? s.target.y : s.y;
      const rot = Math.atan2(ty - s.y, tx - s.x);
      const size = s.normal ? 26 : s.splash ? 46 : 38;
      const gl = glow(colorOf(s.card));
      if (gl) { const gs = size * 1.35; ctx.drawImage(gl, s.x - gs / 2, s.y - gs / 2, gs, gs); }
      if (!s.normal) { ctx.save(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(s.x, s.y, size * 0.48, 0, 7); ctx.stroke(); ctx.restore(); }
      drawImg(ctx, fk, s.x, s.y, size, rot, 1);
    }
    // 閃電：原本的折線中間，再放一個閃電圖
    for (const f of g.fx || []) {
      if (f.kind !== 'bolt') continue;
      drawImg(ctx, 'bolt', (f.x + f.x2) / 2, (f.y + f.y2) / 2, 40, Math.atan2(f.y2 - f.y, f.x2 - f.x), Math.min(1, f.t * 4));
    }
    // 打中的特效：先放大一點再淡掉
    for (const f of g._skfx || []) {
      const q = 1 - f.t / f.t0, a = Math.min(1, (1 - q) * 1.6);
      const z = f.size * (still ? 1 : 0.75 + 0.35 * Math.min(1, q * 3));
      const rot = still ? 0 : f.spin ? q * 4 : 0;
      if (f.sp) { const gl = glow(f.c); if (gl) { ctx.save(); ctx.globalAlpha = 0.5 * a; ctx.drawImage(gl, f.x - z * 0.65, f.y - z * 0.65, z * 1.3, z * 1.3); ctx.restore(); } }
      drawImg(ctx, f.k, f.x, f.y - (still || f.k !== 'heal' ? 0 : q * 18), z, rot, a);
    }
  };

  const start = DK.TD.start.bind(DK.TD);
  DK.TD.start = function (opts) { const game = start(opts); try { patch(game); } catch (e) { /* 特效出錯不影響遊戲 */ } return game; };

  // ---------- 卡牌戰：看到數字跳出來時，加上特效圖 ----------
  const css = document.createElement('style');
  css.textContent = [
    '.skfx { position: absolute; pointer-events: none; z-index: 30; width: 120px; height: 120px; margin: -60px 0 0 -60px; }',
    '.skfx.big { width: 180px; height: 180px; margin: -90px 0 0 -90px; }',
  ].join('\n');
  (document.head || document.documentElement).appendChild(css);

  const screen = () => document.getElementById('screen-boss');
  const center = (node, host) => { const a = node.getBoundingClientRect(), b = host.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, h: a.height }; };
  const fly = (k, from, to, opts) => {
    const host = screen(); if (!host || !ready(k)) return;
    if (host.querySelectorAll('.skfx').length >= MAX_FX) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const im = document.createElement('img'); im.src = IMG[k].src; im.alt = ''; im.className = 'skfx' + (opts.big ? ' big' : '');
    im.style.left = `${from.x}px`; im.style.top = `${from.y}px`;
    host.appendChild(im);
    const still = reduce();
    const frames = opts.frames(from, to, still);
    let anim = null;
    try { anim = im.animate(frames, { duration: opts.ms, easing: 'ease-out', fill: 'forwards' }); } catch (e) { anim = null; }
    setTimeout(() => im.remove(), opts.ms + 60);
    return anim;
  };
  const T = (dx, dy, s, r) => `translate(${dx}px, ${dy}px) scale(${s}) rotate(${r || 0}deg)`;

  const onNum = (n) => {
    const host = screen(); if (!host) return;
    const bossFig = host.querySelector('.boss-fig'), heroFig = host.querySelector('.hero-fig');
    if (!bossFig || !heroFig) return;
    const inBoss = bossFig.contains(n), txt = n.textContent || '', cls = n.classList;
    const H = center(heroFig, host), Bo = center(bossFig, host);
    if (inBoss && txt.startsWith('-')) { // 攻擊：從主角飛向魔王
      fly('attack', H, Bo, { ms: 520, big: true, frames: (a, b, still) => still
        ? [{ transform: T(b.x - a.x, b.y - a.y, 1), opacity: 1 }, { transform: T(b.x - a.x, b.y - a.y, 1), opacity: 0 }]
        : [{ transform: T(0, 0, 0.4, 0), opacity: 1 }, { transform: T((b.x - a.x) * 0.8, (b.y - a.y) * 0.8, 0.9, 120), opacity: 1, offset: 0.55 }, { transform: T(b.x - a.x, b.y - a.y, 1.25, 200), opacity: 0 }] });
      return;
    }
    if (!heroFig.contains(n)) return;
    if (cls.contains('shield') && txt.startsWith('+')) { // 護盾：罩住主角
      fly('shield', H, H, { ms: 900, big: true, frames: (a, b, still) => still
        ? [{ transform: T(0, 0, 1), opacity: 0.85 }, { transform: T(0, 0, 1), opacity: 0 }]
        : [{ transform: T(0, 10, 0.5), opacity: 0 }, { transform: T(0, 0, 1.1), opacity: 0.9, offset: 0.3 }, { transform: T(0, 0, 1), opacity: 0.85, offset: 0.7 }, { transform: T(0, 0, 1.05), opacity: 0 }] });
    } else if (cls.contains('heal') && txt.startsWith('下一張')) { // 輔助：主角頭上出現金色箭頭
      const top = { x: H.x, y: H.y - H.h * 0.55 };
      fly('boost', top, top, { ms: 900, frames: (a, b, still) => still
        ? [{ transform: T(0, 0, 1), opacity: 1 }, { transform: T(0, 0, 1), opacity: 0 }]
        : [{ transform: T(0, 20, 0.6), opacity: 0 }, { transform: T(0, 0, 1), opacity: 1, offset: 0.35 }, { transform: T(0, -30, 1), opacity: 0 }] });
    } else if (cls.contains('heal') && txt.startsWith('+')) { // 補血：愛心往上飄
      fly('hearts', H, H, { ms: 1000, frames: (a, b, still) => still
        ? [{ transform: T(0, 0, 1), opacity: 1 }, { transform: T(0, 0, 1), opacity: 0 }]
        : [{ transform: T(0, 20, 0.6), opacity: 0 }, { transform: T(0, -10, 1), opacity: 1, offset: 0.3 }, { transform: T(0, -70, 1), opacity: 0 }] });
    }
  };

  const watch = () => {
    const host = screen(); if (!host || typeof MutationObserver !== 'function') return;
    new MutationObserver((list) => {
      for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList && n.classList.contains('dmg')) { try { onNum(n); } catch (e) { /* 特效出錯不影響遊戲 */ } }
    }).observe(host, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})(window.DK);
