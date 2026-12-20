// 入口版面（2026-12-19 確認 1A 2A＋每天 10 題上限；mbh-v36 從測試版搬上正式版）。
// 1. 「我的年級」：建角色時自己選（照日期先選好上／下學期），存在 settings.grade（例如 '2a'）。
//    在比「我的年級」高的學期過 3 關，會自動升到那個學期；只會往上升。選錯了家長專區可以改。
//    舊存檔沒有這一欄時補成二上（'2a'）。現在玩的學期存在 settings.sem。
// 2. 學期書櫃：地圖上方的「二上」標籤，點開 12 格，點哪格就換到哪個學期（重新載入那個學期）。
// 3. 低年級的卡牌經驗：比「我的年級」低一個年級拿一半，低兩個年級以上拿四分之一。
//    這個遊戲的卡牌經驗 = 答對一題時「等著進化的卡」往下一型態 +1，和「每答對 5 題 1 片書頁碎片」。
//    星星（和星星給的書頁碎片）、錯題複習、今日任務、孵蛋、活動都照算。
// 4. 每天上限：每個角色每天在低年級答對、有拿到卡牌經驗的題目最多 10 題，之後當天不給卡牌經驗。
//    日期用這台裝置的日期，半夜十二點重新算。
// 5. 新學期問一句（2026-12-20 確認，3A）：2/1–7/31 第一次打開時，「我的年級」還是上學期就問要不要換到下學期；
//    8/1–1/31「我的年級」還是下學期就問要不要升到下一個年級的上學期。按「先不要」這學期不再問；六下不問升。
//    問過的學期記在 settings.termAsked（例如 '2027b'）。日期用活動程式的日期（測試版的假日期按鈕也算）。
// 6. 換學期都是重新載入同一頁、網址加 ?s=學期（js/semester-load.js 只載入那個學期的題庫）。
(function (DK) {
  const CAP = 10;
  const SEMS = () => DK.SEMS;
  const cur = () => DK.SEM;
  // 這一頁的網址（正式版 index.html，測試版 test/play.html）；換學期時重新載入同一頁
  const page = () => location.pathname;
  const short = (s) => s.name[0] + s.name[3]; // 一年級上學期 → 一上
  const semOf = (id) => SEMS().find((s) => s.id === id) || SEMS().find((s) => s.id === '2a');
  const order = (id) => SEMS().findIndex((s) => s.id === id);
  const gradeNum = (id) => Number(String(id)[0]) || 2;
  const myOf = (c) => (c && c.settings && semOf(c.settings.grade).id) || '2a';
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = () => { const d = new Date(DK.now()); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  // 預設的「我的年級」：這一頁正在玩的年級；上學期是 8 月到 1 月，下學期是 2 月到 7 月
  const defaultSem = () => { const m = new Date(DK.now()).getMonth() + 1; return `${gradeNum(cur().id)}${m >= 2 && m <= 7 ? 'b' : 'a'}`; };
  // 低年級打折：1 = 照算，0.5 = 低一個年級，0.25 = 低兩個年級以上
  const factor = (c) => { const diff = gradeNum(myOf(c)) - gradeNum(cur().id); return diff <= 0 ? 1 : diff === 1 ? 0.5 : 0.25; };
  const lowOf = (c) => {
    const t = dayKey();
    if (!c.lowXp || c.lowXp.day !== t) c.lowXp = { day: t, n: 0, credit: 0 };
    return c.lowXp;
  };

  // ---- 新學期問一句 ----
  // 今天：活動程式的日期（測試版的假日期按鈕也算），沒有活動程式就用裝置日期
  const today = () => (DK.Events && DK.Events.today ? DK.Events.today() : dayKey());
  // 這一天屬於哪個學期：2–7 月是那一年的下學期（'2027b'），8–12 月是那一年的上學期（'2026a'），1 月算前一年的上學期
  const termKey = (day) => { const y = Number(day.slice(0, 4)), m = Number(day.slice(5, 7)); return m >= 2 && m <= 7 ? `${y}b` : `${m === 1 ? y - 1 : y}a`; };
  // 要問換到哪個學期；不用問就是 null
  const termTarget = (c, day) => {
    const my = myOf(c), g = gradeNum(my), half = my[1], lower = termKey(day).endsWith('b');
    const t = lower ? (half === 'a' ? `${g}b` : null) : (half === 'b' && g < 6 ? `${g + 1}a` : null);
    const s = t && SEMS().find((x) => x.id === t);
    return s && s.maps.length ? t : null;
  };

  const GX = DK.GradeXP = { CAP, factor, myOf, defaultSem, dayKey, short, today, termKey, termTarget, session: { corr: 0, eff: 0, capHit: false }, lastGrade: null };
  GX.resetSession = () => { GX.session = { corr: 0, eff: 0, capHit: false }; };

  // ---- 答對一題：低年級時進化題數打折、過了上限就不加 ----
  const G = DK.Growth, orig = G.onCorrect;
  G.onCorrect = function (child) {
    const S = GX.session, f = factor(child);
    S.corr++;
    if (f >= 1) { S.eff++; return orig.call(this, child); }
    const lx = lowOf(child);
    let allow = false;
    if (lx.n < CAP) {
      lx.n++; S.eff += f; lx.credit = (lx.credit || 0) + f;
      if (lx.credit >= 1 - 1e-9) { lx.credit = Math.max(0, lx.credit - 1); allow = true; }
      if (lx.n >= CAP) S.capHit = true;
    } else S.capHit = true;
    if (allow) return orig.call(this, child);
    // 這一題不給進化題數：蛋照樣 +1，已孵化的卡進化題數放回原本的數字
    const before = {};
    Object.keys(child.cards || {}).forEach((k) => { const o = child.cards[k]; if (DK.CARDS[k] && o && !DK.isEgg(child, k)) before[k] = o.evo || 0; });
    const out = orig.call(this, child);
    Object.keys(before).forEach((k) => { child.cards[k].evo = before[k]; });
    out.ready = out.ready.filter((k) => !(k in before));
    return out;
  };

  // ---- 存檔：舊存檔補「我的年級」= 二上；建角色時用表單選的年級 ----
  const boot = DK.Store.boot;
  DK.Store.boot = function () {
    const data = boot.apply(this, arguments);
    Object.values((data && data.children) || {}).forEach((c) => { if (c && c.settings && !c.settings.grade) c.settings.grade = '2a'; });
    return data;
  };
  const removeChild = DK.Store.removeChild;
  DK.Store.removeChild = function (id) {
    const c = this.data && this.data.children[id];
    GX.lastGrade = c && c.settings ? c.settings.grade : null;
    return removeChild.apply(this, arguments);
  };
  const addChild = DK.Store.addChild;
  DK.Store.addChild = function () {
    const c = addChild.apply(this, arguments);
    const f = document.querySelector('#screen-profiles .new-child');
    const sel = f && !f.classList.contains('hidden') && f.querySelector('select[name=grade]');
    c.settings.grade = (sel && sel.value) || GX.lastGrade || defaultSem();
    c.settings.sem = cur().id;
    c.settings.termAsked = termKey(today()); // 新角色的年級照日期選過了，這學期不用再問
    GX.lastGrade = null;
    return c;
  };

  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const options = (sel) => SEMS().map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.name)}</option>`).join('');

  // 建角色表單：加「我的年級」
  const addGradeField = () => {
    const f = document.querySelector('#screen-profiles .new-child');
    if (!f || f.querySelector('select[name=grade]')) return;
    const lab = document.createElement('label');
    lab.className = 'grade-pick';
    lab.innerHTML = `我的年級 <select name="grade">${options(defaultSem())}</select>`;
    const row = f.querySelector('.row'); f.insertBefore(lab, row);
  };

  // ---- 學期書櫃 ----
  const shelfHtml = (c) => {
    const my = myOf(c), here = cur().id;
    return `<div class="panel shelf-panel"><h2>學期書櫃</h2><div class="shelf-grid">${SEMS().map((s) => {
      const tag = s.id === here ? '現在玩的' : s.id === my ? '我的學期' : gradeNum(s.id) < gradeNum(my) ? '複習' : '';
      const cls = ['shelf-book', s.id === my ? 'mine' : '', s.id === here ? 'here' : '', gradeNum(s.id) < gradeNum(my) ? 'review' : '', s.maps.length ? '' : 'off'].join(' ');
      return `<button class="${cls}" data-sem="${s.id}" type="button" ${s.maps.length ? '' : 'disabled'}><b>${esc(short(s))}</b><small>${tag || '&nbsp;'}</small></button>`;
    }).join('')}</div><p class="note">我的年級：${esc(semOf(my).name)}。比我的年級低的書是「複習」，卡牌經驗會少一些。</p><p class="note shelf-proof">二上以外的題目還在校對，看到錯的請告訴我們</p><div class="row center"><button class="btn" data-close type="button">關起來</button></div></div>`;
  };
  const openShelf = () => {
    const c = DK.Store.child(); if (!c) return;
    let box = document.getElementById('semShelf');
    if (!box) { box = document.createElement('div'); box.id = 'semShelf'; box.className = 'overlay'; document.getElementById('stage').appendChild(box); }
    box.innerHTML = shelfHtml(c);
    box.classList.remove('hidden');
    box.querySelector('[data-close]').onclick = () => box.classList.add('hidden');
    box.querySelectorAll('.shelf-book[data-sem]').forEach((b) => (b.onclick = async () => {
      const id = b.dataset.sem;
      if (DK.Sound && DK.Sound.tap) DK.Sound.tap();
      if (id === cur().id) { box.classList.add('hidden'); return; }
      await goSem(c, id);
    }));
  };
  GX.openShelf = openShelf;
  // 換到某個學期：記下來、存檔，重新載入那個學期，載入後直接到地圖
  const goSem = async (c, id) => {
    c.settings.sem = id; DK.Store.touch(c);
    try { await DK.Store.flush(); } catch (e) { /* 存檔失敗也照樣換 */ }
    try { sessionStorage.setItem('mbhGoMap', '1'); } catch (e) { /* 不能用 sessionStorage */ }
    GX.go(page() + '?s=' + id);
  };
  GX.go = (url) => { location.href = url; }; // 檢查程式會換掉這個

  // 新學期的問句：每次載入頁面最多問一次
  let asked = false;
  const askTerm = () => {
    const c = DK.Store.child(); if (!c || asked) return;
    const day = today(), key = termKey(day), t = termTarget(c, day);
    if (!t || c.settings.termAsked === key) return;
    asked = true;
    const up = gradeNum(t) > gradeNum(myOf(c)), name = short(semOf(t));
    let box = document.getElementById('termAsk');
    if (!box) { box = document.createElement('div'); box.id = 'termAsk'; box.className = 'overlay'; document.getElementById('stage').appendChild(box); }
    box.innerHTML = `<div class="panel term-panel"><h2>新學期到了</h2><p>${up ? '要升到' : '要換到'}${esc(name)}嗎？</p><p class="note">現在是${esc(semOf(myOf(c)).name)}。換了以後，「我的年級」會變成${esc(semOf(t).name)}。</p><div class="row center"><button class="btn primary" data-yes type="button">${up ? '升到' : '換到'}${esc(name)}</button><button class="btn" data-no type="button">先不要</button></div></div>`;
    box.classList.remove('hidden');
    box.querySelector('[data-no]').onclick = () => {
      if (DK.Sound && DK.Sound.tap) DK.Sound.tap();
      c.settings.termAsked = key; DK.Store.touch(c);
      box.classList.add('hidden');
    };
    box.querySelector('[data-yes]').onclick = async () => {
      if (DK.Sound && DK.Sound.tap) DK.Sound.tap();
      c.settings.termAsked = key; c.settings.grade = t;
      box.classList.add('hidden');
      if (t === cur().id) { c.settings.sem = t; DK.Store.touch(c); return; }
      await goSem(c, t);
    };
  };
  GX.askTerm = askTerm;
  GX.resetAsk = () => { asked = false; };

  // 結算畫面：書頁碎片顯示扣掉打折的部分，加一行說明；在更高學期過 3 關時升年級
  const fixResult = (c, delta, raised) => {
    const box = document.querySelector('#screen-result .result'); if (!box) return;
    if (delta > 0) {
      box.querySelectorAll('.rewards span').forEach((sp) => {
        const m = sp.textContent.match(/書頁碎片 \+(\d+)/); if (!m) return;
        const n = Number(m[1]) - delta;
        if (n > 0) sp.lastChild.textContent = `書頁碎片 +${n}`; else sp.remove();
      });
    }
    const S = GX.session, lines = [];
    if (S.capHit) lines.push('今天複習的卡牌經驗已經拿滿了，明天再來');
    else if (S.corr && factor(c) < 1) lines.push('這是比你的年級低的書，卡牌經驗會少一些');
    if (raised) lines.push(`你的年級升到${semOf(raised).name}了！`);
    lines.forEach((t) => { const p = document.createElement('p'); p.className = 'note grade-note'; p.textContent = t; const row = box.querySelector('.row.center'); box.insertBefore(p, row); });
  };
  const clearedHere = (c) => cur().maps.reduce((n, id) => n + ((DK.MAPS[id] && DK.MAPS[id].stages) || []).filter((st) => ((c.progress.stages[st.id] || {}).clears || 0) > 0).length, 0);
  const wrapStart = (mode) => {
    if (!mode || !mode.start || mode.start.gx) return;
    const start = mode.start;
    mode.start = function (opts) {
      GX.resetSession();
      if (opts && opts.onEnd) {
        const onEnd = opts.onEnd;
        opts = Object.assign({}, opts, { onEnd: (r) => {
          const c = DK.Store.child(), S = GX.session;
          let delta = 0;
          if (c && r && S.corr > S.eff) {
            const n = r.correct || 0, eff = Math.max(0, n - (S.corr - S.eff));
            delta = Math.max(0, Math.floor(n / 5) - Math.floor(eff / 5));
            c.fragments = (c.fragments || 0) - delta; // 結算時會再加上照算的碎片，打折的部分先扣掉
          }
          const out = onEnd(r);
          let raised = null;
          if (c && order(cur().id) > order(myOf(c)) && clearedHere(c) >= 3) { c.settings.grade = cur().id; raised = cur().id; DK.Store.touch(c); DK.Store.flush(); }
          if (c) fixResult(c, delta, raised);
          return out;
        } });
        GX.lastEnd = opts.onEnd; // 給檢查程式用
      }
      return start.call(this, opts);
    };
    mode.start.gx = true;
  };

  const start = () => {
    addGradeField();
    wrapStart(DK.TD); wrapStart(DK.Boss);
    const R = DK.UI && DK.UI.render;
    if (R && R.map && !R.map.gx) {
      const map = R.map;
      R.map = function () {
        const out = map.apply(this, arguments);
        const c = DK.Store.child(), t = document.getElementById('mapTitle');
        if (c && t && !t.querySelector('.sem-badge')) {
          if (c.settings.sem !== cur().id) { c.settings.sem = cur().id; DK.Store.touch(c); }
          const b = document.createElement('button');
          b.className = 'sem-badge'; b.type = 'button'; b.textContent = short(cur());
          b.title = '換學期'; b.onclick = () => { if (DK.Sound && DK.Sound.tap) DK.Sound.tap(); openShelf(); };
          t.prepend(b);
        }
        return out;
      };
      R.map.gx = true;
    }
    if (R && R.parent && !R.parent.gx) {
      const parent = R.parent;
      R.parent = function () {
        const out = parent.apply(this, arguments);
        const c = DK.Store.child(), sec = document.querySelector('#screen-parent .pcol section');
        if (c && sec && !document.getElementById('pGrade')) {
          const lab = document.createElement('label');
          lab.innerHTML = `我的年級（選錯時在這裡改）<select id="pGrade">${options(myOf(c))}</select>`;
          const p = document.createElement('p'); p.className = 'note';
          p.textContent = `比我的年級低的學期，卡牌經驗低一個年級拿一半、低兩個年級以上拿四分之一，每天最多算 ${CAP} 題。今天已經算了 ${(c.lowXp && c.lowXp.day === dayKey()) ? c.lowXp.n : 0} 題。`;
          const h = sec.querySelector('h3'); h.after(lab, p);
          lab.querySelector('select').onchange = (e) => { c.settings.grade = e.target.value; DK.Store.touch(c); };
        }
        return out;
      };
      R.parent.gx = true;
    }
    // 到大廳或地圖時，看要不要問新學期
    if (DK.UI && !DK.UI.show.gxTerm) {
      const show = DK.UI.show;
      DK.UI.show = function () {
        const out = show.apply(this, arguments);
        if (this.cur === 'lobby' || this.cur === 'map') { try { askTerm(); } catch (e) { /* 問句出錯不影響遊戲 */ } }
        return out;
      };
      DK.UI.show.gxTerm = true;
    }
    // 從學期書櫃換學期：重新載入後直接回地圖；網址沒寫學期時，回到這個角色上次玩的學期
    setTimeout(() => {
      const c = DK.Store.child();
      const want = new URLSearchParams(location.search).get('s');
      if (!want && c && c.settings.sem && c.settings.sem !== cur().id && semOf(c.settings.sem).maps.length) { asked = true; location.replace(page() + '?s=' + c.settings.sem); return; }
      let go = null;
      try { go = sessionStorage.getItem('mbhGoMap'); sessionStorage.removeItem('mbhGoMap'); } catch (e) { /* 不能用 sessionStorage */ }
      if (go && c && DK.UI) DK.UI.show('map');
    }, 0);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window.DK);
