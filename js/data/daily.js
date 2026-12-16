// 每日任務板（2026-12-16）：地圖下方的「今日任務」。
// 每天 3 個任務，各從一組挑一個：答題組、闖關組、探索組。日期照這台裝置的日期，過了半夜 12 點就換新任務。
// 完成後按「領獎」：每個任務送 1 顆任務星和 1 個書頁碎片；3 個都領完，再加送 3 個書頁碎片。
// 任務星目前只記數量、顯示出來，之後才有用途。
// 存檔欄位（在小孩資料上）：
//   daily：{ day: 'YYYY-MM-DD', tasks: [{ id, kind, target, have, book?, claimed }], bonus: 是否已送加碼 }
//   taskStars：累積的任務星
// 答題次數是包住 DK.Quiz.prototype.report 來算（不改 learning.js）；過關和開卡包由 screens.js 呼叫 onStage / onPack。
(function (DK) {
  const BONUS = 3; // 三個都領完再送的書頁碎片
  const today = () => (DK.Room && DK.Room.today ? DK.Room.today() : new Date().toISOString().slice(0, 10));
  const P = (a) => a[Math.floor(Math.random() * a.length)];
  const mapOfElement = (el) => (DK.MAP_ORDER || []).find((id) => DK.MAPS[id] && DK.MAPS[id].element === el);

  // 任務種類：text 顯示的文字、group 屬於哪一組
  const KINDS = {
    c10: { group: 'answer', target: 10, text: () => '答對 10 題' },
    c15: { group: 'answer', target: 15, text: () => '答對 15 題' },
    streak5: { group: 'answer', target: 5, text: () => '連續答對 5 題' },
    clear1: { group: 'stage', target: 1, text: () => '過 1 關' },
    star3: { group: 'stage', target: 1, text: () => '拿 3 顆星過 1 關' },
    elite: { group: 'stage', target: 1, text: () => '打倒菁英怪' },
    book5: { group: 'explore', target: 5, text: (t) => `到${(DK.MAPS[t.book] || {}).short || '別的書'}答對 5 題` },
    pack1: { group: 'explore', target: 1, text: () => '打開 1 張神秘書頁' },
  };
  // 打得到菁英怪嗎：有錯題在等複習，或有一本書的菁英怪關已經可以打
  const eliteReachable = (c) => (c.review || []).length > 0 || (DK.MAP_ORDER || []).some((id) => {
    const m = DK.MAPS[id]; if (!m) return false;
    const i = m.stages.findIndex((s) => s.kind === 'elite');
    if (i < 1) return false;
    const prev = (c.progress.stages || {})[m.stages[i - 1].id];
    return !!(prev && prev.clears);
  });
  const newTasks = (c) => {
    const answer = P(['c10', 'c15', 'streak5']);
    const stage = P(eliteReachable(c) ? ['clear1', 'star3', 'elite'] : ['clear1', 'star3']);
    const books = (DK.MAP_ORDER || []).filter((id) => id !== c.settings.book);
    const explore = c.packs > 0 && (!books.length || Math.random() < 0.4) ? 'pack1' : books.length ? 'book5' : 'pack1';
    return [answer, stage, explore].map((kind) => {
      const t = { id: DK.uid(), kind, target: KINDS[kind].target, have: 0, claimed: false };
      if (kind === 'book5') t.book = P(books);
      return t;
    });
  };
  const isDone = (t) => t.have >= t.target;
  const bump = (t, n) => { if (!isDone(t)) t.have = Math.min(t.target, t.have + n); };

  const Daily = {
    BONUS,
    KINDS,
    // 確定今天的任務存在；換日了就重新出 3 個任務
    ensure(c) {
      if (!c) return null;
      const d = today();
      if (!c.daily || typeof c.daily !== 'object' || c.daily.day !== d || !Array.isArray(c.daily.tasks) || !c.daily.tasks.length) {
        c.daily = { day: d, tasks: newTasks(c), bonus: false };
      }
      if (typeof c.taskStars !== 'number') c.taskStars = 0;
      return c.daily;
    },
    text: (t) => (KINDS[t.kind] ? KINDS[t.kind].text(t) : ''),
    isDone,
    doneCount: (c) => Daily.ensure(c).tasks.filter(isDone).length,
    claimable: (c) => Daily.ensure(c).tasks.some((t) => isDone(t) && !t.claimed),
    // 答一題（不在這裡存檔，跟著關卡結束一起存，不多寫雲端）
    onAnswer(c, q, ok) {
      const dl = Daily.ensure(c); if (!dl || !q) return;
      dl.tasks.forEach((t) => {
        if (t.kind === 'c10' || t.kind === 'c15') { if (ok) bump(t, 1); }
        else if (t.kind === 'streak5') { if (!isDone(t)) t.have = ok ? t.have + 1 : 0; }
        else if (t.kind === 'book5') { if (ok && mapOfElement(q.element) === t.book) bump(t, 1); }
      });
    },
    // 一關結束：r = { win, stars, kind, reviewed }
    onStage(c, r) {
      const dl = Daily.ensure(c); if (!dl || !r) return;
      dl.tasks.forEach((t) => {
        if (t.kind === 'clear1' && r.win) bump(t, 1);
        else if (t.kind === 'star3' && r.win && r.stars >= 3) bump(t, 1);
        else if (t.kind === 'elite' && ((r.win && r.kind === 'elite') || r.reviewed > 0)) bump(t, 1);
      });
    },
    onPack(c) {
      const dl = Daily.ensure(c); if (!dl) return;
      dl.tasks.forEach((t) => { if (t.kind === 'pack1') bump(t, 1); });
    },
    // 領獎：回傳 { star, frag, bonus, packs }；不能領時回傳 null
    claim(c, id) {
      const dl = Daily.ensure(c), t = dl.tasks.find((x) => x.id === id);
      if (!t || !isDone(t) || t.claimed) return null;
      t.claimed = true;
      let frag = 1, bonus = 0;
      c.taskStars = (c.taskStars || 0) + 1;
      if (!dl.bonus && dl.tasks.every((x) => x.claimed)) { dl.bonus = true; bonus = BONUS; frag += BONUS; }
      c.fragments += frag;
      let packs = 0;
      while (c.fragments >= DK.FRAGMENTS_PER_PACK) { c.fragments -= DK.FRAGMENTS_PER_PACK; c.packs++; packs++; }
      if (DK.Store) { DK.Store.touch(c); DK.Store.flush(); }
      return { star: 1, frag, bonus, packs };
    },
  };

  // 答題計數：包住 Quiz.report，原本的功能不變
  if (DK.Quiz && DK.Quiz.prototype.report && !DK.Quiz.prototype.report.dailyWrapped) {
    const orig = DK.Quiz.prototype.report;
    const wrapped = function (q, ok, ms) {
      const r = orig.call(this, q, ok, ms);
      try { Daily.onAnswer(this.child, q, ok); } catch (e) { /* 任務板出錯不影響答題 */ }
      return r;
    };
    wrapped.dailyWrapped = true;
    DK.Quiz.prototype.report = wrapped;
  }

  // ---------- 畫面：地圖下方的按鈕和任務板 ----------
  const esc = (s) => DK.esc(String(s));
  const $ = (s) => (typeof document !== 'undefined' ? document.querySelector(s) : null);
  Daily.renderButton = (c, onChange) => {
    const b = $('#btnDaily'); if (!b || !c) return;
    const n = Daily.doneCount(c), got = Daily.claimable(c);
    b.innerHTML = `今日任務 ${n}/3${got ? '<i class="daily-dot" aria-label="有獎勵可以領"></i>' : ''}`;
    b.classList.toggle('primary', got);
    b.onclick = () => { if (DK.Sound) DK.Sound.tap(); Daily.open(c, onChange); };
  };
  Daily.open = (c, onChange) => {
    const box = $('#dailyBox'); if (!box || !c) return;
    const dl = Daily.ensure(c);
    const bar = (t) => `<span class="gbar"><i style="width:${Math.round((100 * Math.min(t.have, t.target)) / t.target)}%"></i></span>`;
    const allClaimed = dl.tasks.every((t) => t.claimed);
    box.querySelector('.daily-list').innerHTML = dl.tasks.map((t) => {
      const done = isDone(t);
      const btn = t.claimed ? '<span class="daily-got">已領取</span>' : `<button class="btn small ${done ? 'primary' : ''}" type="button" data-claim="${esc(t.id)}" ${done ? '' : 'disabled'}>領獎</button>`;
      return `<li class="${t.claimed ? 'claimed' : done ? 'done' : ''}"><b>${esc(Daily.text(t))}</b><span class="daily-prog">${bar(t)}<small>${Math.min(t.have, t.target)} / ${t.target}</small></span>${btn}</li>`;
    }).join('');
    box.querySelector('.daily-sum').innerHTML = `每完成一個：任務星 +1、書頁碎片 +1。${allClaimed ? '今天三個都完成了，加送的書頁碎片已經送出！' : `三個都領完，再加送 ${BONUS} 個書頁碎片！`}<br>任務星：<b>${c.taskStars || 0}</b>　書頁碎片：<b>${c.fragments} / ${DK.FRAGMENTS_PER_PACK}</b>`;
    box.querySelector('.daily-msg').textContent = '';
    box.querySelectorAll('[data-claim]').forEach((el) => el.addEventListener('click', () => {
      const got = Daily.claim(c, el.dataset.claim); if (!got) return;
      if (DK.Sound) DK.Sound.win();
      Daily.open(c, onChange);
      box.querySelector('.daily-msg').textContent = `任務星 +1、書頁碎片 +${got.frag}${got.bonus ? `（三個都完成，加送 ${got.bonus} 個）` : ''}${got.packs ? `，湊滿變成神秘書頁 +${got.packs}！` : '！'}`;
      if (onChange) onChange();
    }));
    box.querySelector('[data-close]').onclick = () => { box.classList.add('hidden'); if (onChange) onChange(); };
    box.classList.remove('hidden');
  };

  DK.Daily = Daily;
})(window.DK);
