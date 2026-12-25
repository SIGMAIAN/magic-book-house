// 答題面板：數字題（鍵盤直接打數字、Enter 送出；觸控用大數字鍵）、選擇題（點選或按 1-4）。
// 國語新增：排句子（type 'order'：依序點詞語卡，按 1-9 也可以，Backspace 拿回最後一張，Enter 送出）、
//           拖部首組字（type 'build'：把部首拖到空格，或直接點部首；按 1-4 也可以，Enter 送出）、
//           大字選擇題（choice 加 big:'hz' 字放大、big:'zy' 注音放大）。
// 英語新增：big:'en' 英文放大、big:'pic' 選項是單字圖（選項的值是單字代號，圖由 DK.EN.pic 畫）；
//           圖示區有「🔊 再聽一次」(.en-say) 的題目，打開時自動用英文聲音唸一次。
// DK.Ask.open(q, { title, onDone(correct, ms) })
// 測試版（test/js/ask-zy-test.js）：正式版 js/ui/ask.js 的複製本，加上一年級題目的注音（DK.ZY，在 test/js/zhuyin-test.js）。
// 正式版 ask.js 以後有改，這個檔案要跟著改。
(function (DK) {
  let el, state = null;
  const build = () => {
    el = document.createElement('div');
    el.id = 'ask';
    el.className = 'ask hidden';
    el.innerHTML = `<div class="ask-card" role="dialog" aria-modal="true" aria-labelledby="askPrompt">
      <div class="ask-head"><span class="ask-title"></span><span class="ask-tier"></span><button class="btn small ghost ask-speak" type="button">唸題目</button><button class="btn small ghost ask-close hidden" type="button">取消</button></div>
      <div class="ask-body"><div class="ask-left"><div id="askPrompt" class="ask-prompt"></div><div class="ask-visual"></div></div>
      <div class="ask-right"></div></div>
      <div class="ask-feedback hidden"></div>
    </div>`;
    DK.$('#stage').appendChild(el);
    el.querySelector('.ask-close').addEventListener('click', () => { const s = state; close(); s && s.opts.onCancel && s.opts.onCancel(); });
    el.querySelector('.ask-speak').addEventListener('click', () => state && DK.Sound.speak(state.q.speak || state.q.prompt));
    // 英語聽力題：圖示區的「🔊 再聽一次」只唸英文
    el.querySelector('.ask-visual').addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.en-say'); if (b && state) DK.Sound.sayEn(b.dataset.say); });
    document.addEventListener('keydown', onKey);
  };
  const close = () => { if (el) el.classList.add('hidden'); state = null; };
  // 有注音的題目：一般文字用 Z()，題目和解說用 ZQ()（「」裡可能不加）；沒有注音就照舊跳脫
  const Z = (s) => (state && state.zy ? DK.ZY.html(s) : DK.esc(s));
  const ZQ = (s) => (state && state.zy ? DK.ZY.htmlQ(s, DK.ZY.ansBare(state.zy, state.q), state.zy.fill) : DK.esc(s));
  const ZO = (s) => (state && state.zy && !state.zy.optsBare ? DK.ZY.html(s) : DK.esc(s));

  const submit = (val) => {
    if (!state || state.answered) return;
    const q = state.q;
    if (q.type === 'num' && (val === '' || val === null)) return;
    if ((q.type === 'order' || q.type === 'build') && !val) return;
    const correct = q.type === 'num' ? Number(val) === Number(q.answer) : q.answers ? q.answers.includes(String(val)) : String(val) === String(q.answer);
    state.answered = true;
    const ms = DK.now() - state.t0;
    const fb = el.querySelector('.ask-feedback');
    if (correct) {
      DK.Sound.right();
      fb.className = 'ask-feedback good';
      fb.innerHTML = `<b>答對了！</b>${ms < (state.opts.fastMs || 8000) ? '<span class="fast">好快！</span>' : ''}`;
      el.querySelector('.ask-card').classList.add('glow');
      setTimeout(() => { const s = state; close(); s && s.opts.onDone(true, ms); }, 650);
    } else {
      DK.Sound.wrong();
      fb.className = 'ask-feedback bad';
      const ans = q.big === 'pic' && DK.EN ? DK.EN.picAnswer(q.answer) : `${ZO(q.answer)}${q.slot ? Z(q.slot) : ''}${q.unit ? ' ' + Z(q.unit) : ''}`;
      fb.innerHTML = `<div><b>再想想看</b>　正確答案是 <b class="ans">${ans}</b></div><div class="hint">提示：${ZQ(q.hint || '')}</div><button class="btn primary" type="button">知道了</button>`;
      const btn = fb.querySelector('button');
      btn.addEventListener('click', () => { const s = state; close(); s && s.opts.onDone(false, ms); });
      setTimeout(() => btn.focus(), 30);
      state.waitAck = true;
    }
  };

  const renderNum = (right, q) => {
    right.innerHTML = `<div class="num-display"><span class="num-val"></span><span class="num-unit">${Z(q.unit || '')}</span></div>
      <div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-k="${n}">${n}</button>`).join('')}<button type="button" data-k="del" class="del">刪除</button><button type="button" data-k="0">0</button><button type="button" data-k="ok" class="ok">確定</button></div>`;
    right.querySelectorAll('.numpad button').forEach((b) => b.addEventListener('click', () => press(b.dataset.k)));
  };
  // 排句子：上面是排好的句子（點一下拿回來），下面是詞語卡
  const renderOrder = (right, q) => {
    right.innerHTML = `<div class="order-line" aria-live="polite"></div><div class="order-tiles">${q.tiles.map((t, i) => `<button type="button" data-i="${i}"><small>${i + 1}</small>${Z(t)}</button>`).join('')}</div>
      <div class="row center"><button type="button" class="btn small ghost order-clear">重排</button><button type="button" class="btn small primary order-ok">確定</button></div>`;
    right.querySelectorAll('.order-tiles button').forEach((b) => b.addEventListener('click', () => orderPick(Number(b.dataset.i))));
    right.querySelector('.order-clear').addEventListener('click', () => { if (!state || state.answered) return; state.picked = []; drawOrder(); });
    right.querySelector('.order-ok').addEventListener('click', () => orderSubmit());
    drawOrder();
  };
  const drawOrder = () => {
    const q = state.q, line = el.querySelector('.order-line');
    line.innerHTML = state.picked.map((i, k) => `<button type="button" data-k="${k}">${Z(q.tiles[i])}</button>`).join('') + (state.picked.length < q.tiles.length ? '<span class="order-gap"></span>' : '') + (q.slot ? `<span class="order-end">${Z(q.slot)}</span>` : '');
    line.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { if (!state || state.answered) return; state.picked.splice(Number(b.dataset.k), 1); DK.Sound.tap(); drawOrder(); }));
    el.querySelectorAll('.order-tiles button').forEach((b) => (b.disabled = state.picked.includes(Number(b.dataset.i))));
    el.querySelector('.order-ok').disabled = state.picked.length < q.tiles.length;
  };
  const orderPick = (i) => {
    if (!state || state.answered || state.picked.includes(i) || i >= state.q.tiles.length) return;
    DK.Sound.tap(); state.picked.push(i); drawOrder();
  };
  const orderSubmit = () => {
    if (!state || state.picked.length < state.q.tiles.length) return;
    submit(state.picked.map((i) => state.q.tiles[i]).join(''));
  };
  // 拖部首組字：□＋部件 → 組成的字；部首可以拖到空格，也可以直接點
  const renderBuild = (right, q) => {
    right.innerHTML = `<div class="build-eq"><span class="build-slot" tabindex="-1">？</span><span class="build-plus">＋</span><span class="build-base">${DK.esc(q.base)}</span><span class="build-arrow">→</span><span class="build-made">？</span></div>
      <div class="build-parts">${q.parts.map((p, i) => `<button type="button" data-p="${DK.esc(p)}"><small>${i + 1}</small>${DK.esc(p)}</button>`).join('')}</div>
      <div class="row center"><button type="button" class="btn small primary build-ok" disabled>確定</button></div>`;
    right.querySelectorAll('.build-parts button').forEach((b) => {
      b.addEventListener('click', () => { if (b.dataset.dragged) { delete b.dataset.dragged; return; } buildPlace(b.dataset.p); });
      b.addEventListener('pointerdown', (e) => buildDrag(e, b));
    });
    right.querySelector('.build-ok').addEventListener('click', () => state && state.part && submit(state.q.made[state.part]));
  };
  const buildPlace = (p) => {
    if (!state || state.answered || !(p in state.q.made)) return;
    DK.Sound.tap(); state.part = p;
    el.querySelector('.build-slot').textContent = p;
    el.querySelector('.build-slot').classList.add('filled');
    el.querySelector('.build-made').textContent = state.q.made[p];
    el.querySelectorAll('.build-parts button').forEach((b) => b.classList.toggle('on', b.dataset.p === p));
    el.querySelector('.build-ok').disabled = false;
  };
  // 用手指或滑鼠拖：拖到空格放開就放進去；沒拖到空格就當作沒拖
  const buildDrag = (e, b) => {
    if (!state || state.answered) return;
    const sx = e.clientX, sy = e.clientY; let ghost = null;
    const move = (ev) => {
      if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
      if (!ghost) { ghost = document.createElement('div'); ghost.className = 'build-ghost'; ghost.textContent = b.dataset.p; document.body.appendChild(ghost); }
      ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if (!ghost) return;
      ghost.remove(); b.dataset.dragged = '1'; setTimeout(() => delete b.dataset.dragged, 0);
      const slot = el && el.querySelector('.build-slot'); if (!slot) return;
      const r = slot.getBoundingClientRect(), pad = 30;
      if (ev.clientX >= r.left - pad && ev.clientX <= r.right + pad && ev.clientY >= r.top - pad && ev.clientY <= r.bottom + pad) buildPlace(b.dataset.p);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  };
  const renderChoice = (right, q) => {
    const label = (o) => (q.big === 'pic' && DK.EN ? DK.EN.pic(o) : ZO(o));
    right.innerHTML = `<div class="choices ${q.options.length > 3 ? 'four' : ''} ${q.big ? 'big-' + q.big : ''}">${q.options.map((o, i) => `<button type="button" data-v="${DK.esc(o)}"><small>${i + 1}</small>${label(o)}</button>`).join('')}</div>`;
    right.querySelectorAll('.choices button').forEach((b) => b.addEventListener('click', () => submit(b.dataset.v)));
  };
  const press = (k) => {
    if (!state || state.answered) return;
    DK.Sound.tap();
    if (k === 'ok') return submit(state.val);
    if (k === 'del') state.val = state.val.slice(0, -1);
    else if (state.val.length < 4) state.val += k;
    el.querySelector('.num-val').textContent = state.val;
  };
  const onKey = (e) => {
    if (!state) return;
    if (state.waitAck) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.querySelector('.ask-feedback button').click(); } return; }
    if (state.answered) return;
    if (state.q.type === 'order') {
      const i = Number(e.key) - 1;
      if (i >= 0 && i < 9) orderPick(i);
      else if (e.key === 'Backspace') { e.preventDefault(); if (state.picked.length) { state.picked.pop(); drawOrder(); } }
      else if (e.key === 'Enter') { e.preventDefault(); orderSubmit(); }
    } else if (state.q.type === 'build') {
      const i = Number(e.key) - 1;
      if (i >= 0 && i < state.q.parts.length) buildPlace(state.q.parts[i]);
      else if (e.key === 'Enter' && state.part) { e.preventDefault(); submit(state.q.made[state.part]); }
    } else if (state.q.type === 'num') {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') { e.preventDefault(); press('del'); }
      else if (e.key === 'Enter') { e.preventDefault(); press('ok'); }
    } else {
      const i = Number(e.key) - 1;
      if (i >= 0 && i < state.q.options.length) submit(state.q.options[i]);
      const map = { '>': '>', '<': '<', '=': '=' };
      if (map[e.key] && state.q.options.includes(map[e.key])) submit(map[e.key]);
    }
    if (e.key === 'Escape' && state.opts.cancelable) { const s = state; close(); s.opts.onCancel && s.opts.onCancel(); }
  };

  DK.Ask = {
    open(q, opts) {
      if (!el) build();
      state = { q, opts, val: '', picked: [], part: null, t0: DK.now(), answered: false, zy: DK.ZY ? DK.ZY.rules(q) : null };
      el.classList.toggle('zy-on', !!state.zy);
      el.querySelector('.ask-title').textContent = opts.title || '回答問題';
      el.querySelector('.ask-tier').textContent = q.isReview ? '錯題複習' : DK.TIER_NAME[q.tier] || '';
      el.querySelector('.ask-tier').className = 'ask-tier t' + (q.isReview ? 'r' : q.tier);
      // 大小於題：「130 □ 91」這段算式單獨放一行、字放大，不會被拆成兩行
      const cmp = /^(.*?：)\s*(\d+\s*□\s*\d+)$/.exec(q.prompt || '');
      if (cmp) el.querySelector('.ask-prompt').innerHTML = `${ZQ(cmp[1])}<span class="cmp-expr">${DK.esc(cmp[2])}</span>`;
      else if (state.zy) el.querySelector('.ask-prompt').innerHTML = ZQ(q.prompt);
      else el.querySelector('.ask-prompt').textContent = q.prompt;
      el.querySelector('.ask-visual').innerHTML = q.visual || '';
      if (state.zy && !state.zy.visualBare) DK.ZY.markEl(el.querySelector('.ask-visual'));
      el.querySelector('.ask-visual').classList.toggle('big-grid', q.topic === 'area'); // 數格子的方格圖放大
      el.querySelector('.ask-visual').classList.toggle('hidden', !q.visual);
      el.querySelector('.ask-feedback').className = 'ask-feedback hidden';
      el.querySelector('.ask-card').classList.remove('glow');
      el.classList.toggle('wide', !!q.visual || q.type === 'order');
      el.dataset.type = q.type;
      el.querySelector('.ask-close').classList.toggle('hidden', !opts.cancelable);
      const right = el.querySelector('.ask-right');
      if (q.type === 'num') renderNum(right, q);
      else if (q.type === 'order') renderOrder(right, q);
      else if (q.type === 'build') renderBuild(right, q);
      else renderChoice(right, q);
      el.classList.remove('hidden');
      const say = el.querySelector('.ask-visual .en-say');
      if (opts.autoSpeak) DK.Sound.speak(q.speak || q.prompt);
      else if (say) DK.Sound.sayEn(say.dataset.say); // 英語聽力題：守塔、Boss 也自動唸英文
    },
    isOpen: () => !!state,
    close,
  };
})(window.DK);
