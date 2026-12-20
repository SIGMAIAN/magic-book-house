// 測試版：家長專區的學習紀錄只列現在這個學期（2026-12-20 確認，1A 2A）
// 1A 現在這個學期的主題照列；其他學期每個學期收成一行答對、答錯總數，按一下才展開。
// 2A 沒答過的主題也照列，看得出哪些還沒練到。
// 只改顯示方式，存檔和答題紀錄不動。正式版的檔案不改：這個檔案只在 test/play.html 載入（build-play.js 加在 lobby-test.js 後面）。
(function (DK) {
  const UI = DK.UI;
  if (!UI || !UI.render || !UI.render.parent || typeof document === 'undefined') return;
  const esc = (s) => DK.esc(String(s));

  // 每個學期用到的主題：從那個學期每本書每一關的題目主題收集
  const semTopics = (sem) => {
    const set = new Set();
    (sem.maps || []).forEach((id) => {
      const m = DK.MAPS[id];
      if (m) m.stages.forEach((st) => Object.keys(st.topics || {}).forEach((k) => { if (DK.Q.topics[k]) set.add(k); }));
    });
    return [...set];
  };

  const statOf = (c, t) => c.stats.byTopic[t] || { correct: 0, wrong: 0 };
  const rowsHtml = (c, list) => Object.keys(DK.ELEMENTS)
    .filter((el) => list.some((t) => DK.Q.subjectOf(t) === el))
    .map((el) => `<tr class="subj"><th colspan="4">${esc(DK.ELEMENTS[el].name)}</th></tr>` + list.filter((t) => DK.Q.subjectOf(t) === el).map((t) => {
      const s = statOf(c, t);
      return `<tr><td>${esc(DK.Q.topics[t].name)}<small>${esc(DK.Q.topics[t].code)}</small></td><td>${DK.TIER_NAME[DK.Adaptive.tier(c, t)]}</td><td>${s.correct}</td><td>${s.wrong}</td></tr>`;
    }).join('')).join('');
  const tableHtml = (c, list) => `<table class="ptable"><thead><tr><th>主題</th><th>難度</th><th>答對</th><th>答錯</th></tr></thead><tbody>${rowsHtml(c, list)}</tbody></table>`;
  const sumOf = (c, list) => list.reduce((a, t) => { const s = statOf(c, t); a.correct += s.correct; a.wrong += s.wrong; return a; }, { correct: 0, wrong: 0 });

  const css = document.createElement('style');
  css.textContent = [
    '.ptable-sem { margin: 6px 0 4px; font-weight: 700; }',
    '.psem { border-bottom: 1px solid var(--line); }',
    '.psem summary { cursor: pointer; padding: 6px 8px; display: flex; justify-content: space-between; gap: 8px; font-size: 14px; }',
    '.psem summary span { opacity: .75; white-space: nowrap; }',
    '.psem[open] summary { background: #f6f0ff; }',
    '.psem .ptable { margin-bottom: 6px; }',
    '.psem-head { margin: 12px 0 4px; font-weight: 700; }',
  ].join('\n');
  document.head.appendChild(css);

  const parent0 = UI.render.parent;
  UI.render.parent = function () {
    const out = parent0.apply(this, arguments);
    const c = DK.Store.child(), sems = DK.TEST_SEMS, cur = DK.TEST_SEM;
    if (!c || !sems || !cur) return out;
    const sec = [...document.querySelectorAll('#screen-parent .pcol section')].find((s) => { const h = s.querySelector('h3'); return h && h.textContent === '學習紀錄'; });
    const old = sec && sec.querySelector('.ptable');
    if (!old) return out;

    const curList = semTopics(cur);
    const wrap = document.createElement('div');
    wrap.className = 'ptable-wrap';
    let html = `<p class="ptable-sem">現在的學期：${esc(cur.name)}</p>${tableHtml(c, curList)}`;
    const others = sems.filter((s) => s !== cur && s.maps && s.maps.length);
    // 不屬於任何學期的主題（現在沒有，以後新增題庫時放這裡，避免紀錄不見）
    const used = new Set(); sems.forEach((s) => semTopics(s).forEach((t) => used.add(t)));
    const rest = Object.keys(DK.Q.topics).filter((t) => !used.has(t));
    if (others.length || rest.length) {
      html += '<p class="psem-head">其他學期（按一下看細項）</p>';
      const one = (name, list, key) => { const s = sumOf(c, list); return `<details class="psem" data-sem="${key}"><summary>${esc(name)}<span>答對 ${s.correct}・答錯 ${s.wrong}</span></summary>${tableHtml(c, list)}</details>`; };
      html += others.map((s) => one(s.name, semTopics(s), s.id)).join('');
      if (rest.length) html += one('其他主題', rest, 'rest');
    }
    wrap.innerHTML = html;
    old.replaceWith(wrap);
    return out;
  };
})(window.DK);
