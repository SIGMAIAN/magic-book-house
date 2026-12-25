// 合成畫面（mbh-v30，2026-12-17；你選的 1A 2A 3A 4A 5B）
// 從卡牌圖鑑的「合成」按鈕進來：選兩張卡 → （不是配方時）選成功要升級的那張 → 可以放魔法碎片 → 按「合成」
// → 先跳出風險警告（只寫會發生什麼事，不寫機率數字）→ 按「確定合成」才真的合成。
// 規則和機率在 js/data/cards.js 的 DK.Synth；機率只在背後運作，畫面上不顯示任何百分比。
// 測試版培育屋（2026-12-25）：這是 js/ui/synth.js 的複製，只改了合成的卡片清單（在培育屋陪蛋的卡、培育寶寶不列出來）。
(function (DK) {
  const $ = DK.$, esc = DK.esc, UI = DK.UI;
  const child = () => DK.Store.child();
  let st = { sel: [], up: null, shards: 0 };
  const reset = () => { st = { sel: [], up: null, shards: 0 }; };
  const nm = (c, k) => esc(DK.cardName(c, k));
  const img = (c, k) => DK.Art.url(DK.cardArt(c, k));

  // 可以拿來看的卡：已經孵化的卡（傳說卡也列出來，但不能選）
  // 測試版培育屋：在培育屋陪蛋的卡、培育寶寶不列出來
  const ownedHatched = (c) => Object.keys(DK.CARDS).filter((k) => c.cards[k] && !DK.isEgg(c, k) && !(DK.Breed && (DK.Breed.isAway(c, k) || DK.Breed.isBaby(k))));

  UI.render.synth = () => {
    const c = child();
    const [a, b] = st.sel;
    // 選了兩張以後，碎片最多放到「再放也不會更容易」為止
    const maxS = a && b ? DK.Synth.maxShards(c, a, b) : Math.min(3, DK.Synth.shards(c));
    st.shards = Math.max(0, Math.min(st.shards, maxS));
    $('#screen-synth .synth-pick').innerHTML = ownedHatched(c).map((k) => {
      const card = DK.CARDS[k], why = DK.Synth.whyNot(c, k), on = st.sel.indexOf(k);
      return `<button class="mini-card r${card.rarity} ${on >= 0 ? 'on' : ''} ${why ? 'off' : ''}" data-k="${k}" type="button" ${why ? 'aria-disabled="true"' : ''}><img src="${img(c, k)}" alt=""><b>${nm(c, k)}</b><span>Lv.${c.cards[k].level}　${why ? esc(why) : DK.STAGE_NAME[DK.cardStage(c, k)]}</span>${on >= 0 ? `<i>${on + 1}</i>` : ''}</button>`;
    }).join('') || '<p class="note">還沒有可以合成的卡。</p>';
    DK.$$('#screen-synth .synth-pick [data-k]').forEach((btn) => btn.addEventListener('click', () => pick(btn.dataset.k)));

    const slot = (k, i) => k ? `<div class="synth-slot filled" data-slot="${i}"><img src="${img(c, k)}" alt=""><b>${nm(c, k)}</b><span>Lv.${c.cards[k].level}</span></div>`
      : `<div class="synth-slot" data-slot="${i}"><span>選第 ${i + 1} 張卡</span></div>`;
    let mid = '';
    const r = a && b ? DK.Synth.recipe(a, b) : null;
    if (a && b && r) {
      const found = (c.recipesFound || []).includes(r.id);
      mid = `<p class="synth-recipe">這兩張是配方！${found ? `成功會得到 <b>${esc(DK.CARDS[r.out].name)}</b>` : '成功會得到一顆新的蛋'}</p>`;
    } else if (a && b) {
      mid = `<p class="synth-ask">成功的話，要讓哪一張升 1 級？</p><div class="row center synth-up">${[a, b].map((k) => `<button class="btn small ${st.up === k ? 'primary' : ''}" data-up="${k}" type="button">${nm(c, k)}</button>`).join('')}</div>`;
    }
    const have = DK.Synth.shards(c);
    const shardRow = `<div class="synth-shards"><img src="${DK.Art.url('shard')}" alt=""><span>魔法碎片：你有 <b>${have}</b> 個</span>${have ? `<span class="stepper"><button class="btn small" data-sh="-1" type="button" ${st.shards <= 0 ? 'disabled' : ''} aria-label="少放一個">－</button><b>${st.shards}</b><button class="btn small" data-sh="1" type="button" ${st.shards >= maxS ? 'disabled' : ''} aria-label="多放一個">＋</button></span><small>${a && b && st.shards >= maxS && maxS > 0 ? '放滿了' : '放越多，越容易成功'}</small>` : '<small>合成沒成功時會得到魔法碎片</small>'}</div>`;
    const p = DK.Synth.preview(c, a, b, st.up);
    $('#screen-synth .synth-table').innerHTML = `<div class="synth-slots">${slot(a, 0)}<span class="synth-plus">＋</span>${slot(b, 1)}</div>${mid}${shardRow}
      <p class="synth-msg">${a && b && !p.ok ? esc(p.why) : !a || !b ? '從左邊選兩張卡（要 Lv.2 以上、沒上鎖）' : ''}</p>
      <button class="btn primary synth-go" type="button" ${p.ok ? '' : 'disabled'}>合成</button>`;
    DK.$$('#screen-synth [data-slot]').forEach((el) => el.addEventListener('click', () => { const k = st.sel[Number(el.dataset.slot)]; if (k) pick(k); }));
    DK.$$('#screen-synth [data-up]').forEach((el) => el.addEventListener('click', () => { st.up = el.dataset.up; DK.Sound.tap(); UI.render.synth(); }));
    DK.$$('#screen-synth [data-sh]').forEach((el) => el.addEventListener('click', () => { st.shards += Number(el.dataset.sh); DK.Sound.tap(); UI.render.synth(); }));
    $('#screen-synth .synth-go').onclick = () => warn();
    $('#btnRecipeBook').onclick = () => book();
  };

  const pick = (k) => {
    const c = child(), at = st.sel.indexOf(k);
    if (at >= 0) { st.sel.splice(at, 1); if (st.up === k) st.up = null; }
    else {
      const why = DK.Synth.whyNot(c, k);
      if (why) { UI.flash(`${DK.cardName(c, k)}：${why}`); return; }
      if (st.sel.length >= 2) { UI.flash('只能放兩張卡，先點一張拿下來'); return; }
      st.sel.push(k);
    }
    DK.Sound.tap(); UI.render.synth();
  };

  // 風險警告：只說會發生什麼事，不說機率
  const warnText = (c, p) => {
    const lines = [];
    if (p.recipe) lines.push(`不管成功或失敗，<b>${nm(c, p.drop[0])}</b>和<b>${nm(c, p.drop[1])}</b>都會降 1 級。`);
    else lines.push(`不管成功或失敗，<b>${nm(c, p.drop[0])}</b>會降 1 級；成功的話，<b>${nm(c, p.up)}</b>升 1 級。`);
    lines.push('卡不會不見，型態也不會變回去。');
    lines.push('失敗的話，你會得到 1 個魔法碎片，下次放進來比較容易成功。');
    if (st.shards) lines.push(`這次放了 ${st.shards} 個魔法碎片，比較容易成功。`);
    else if (DK.Synth.shards(c)) lines.push('放魔法碎片會比較容易成功。');
    return lines.map((x) => `<p>${x}</p>`).join('');
  };
  const warn = () => {
    const c = child(), [a, b] = st.sel, p = DK.Synth.preview(c, a, b, st.up); if (!p.ok) return;
    const box = $('#synthWarn');
    box.querySelector('.msg').innerHTML = warnText(c, p);
    box.classList.remove('hidden'); DK.Sound.tap();
    box.querySelector('[data-yes]').onclick = () => { box.classList.add('hidden'); go(); };
    box.querySelector('[data-no]').onclick = () => { box.classList.add('hidden'); DK.Sound.tap(); };
  };

  const go = () => {
    const c = child(), [a, b] = st.sel;
    const res = DK.Synth.run(c, a, b, st.up, st.shards);
    if (!res.ok) { UI.flash(res.why); return; }
    DK.Store.touch(c); DK.Store.flush(); // 先存好再給看結果（重新整理也不能重來）
    const box = $('#synthResult'), card = box.querySelector('.synth-res');
    let head, pic;
    if (res.success && res.newCard) {
      const egg = DK.isEgg(c, res.newCard);
      pic = egg ? DK.Art.url(DK.eggArt(res.newCard)) : img(c, res.newCard);
      head = res.how === 'egg' ? `成功了！得到一顆${DK.RARITY[DK.CARDS[res.newCard].rarity]}的蛋！` : `成功了！${esc(DK.cardName(c, res.newCard))} 升 1 級了！`;
      DK.Sound.win();
    } else if (res.success) {
      pic = img(c, res.up); head = `成功了！${esc(DK.cardName(c, res.up))} 升到 Lv.${c.cards[res.up].level}！`; DK.Sound.win();
    } else {
      pic = DK.Art.url('shard'); head = '這次沒有成功……得到 1 個魔法碎片！'; DK.Sound.pop();
    }
    const drops = res.drop.map((k) => `${esc(DK.cardName(c, k))} 降到 Lv.${c.cards[k].level}`).join('、');
    card.className = `synth-res ${res.success ? 'ok' : 'fail'}`;
    card.innerHTML = `<img src="${pic}" alt=""><h3>${head}</h3><p>${drops}。</p>${res.success && res.newCard && res.how === 'egg' ? '<p>答對題目就會孵化，配方也記進配方書了。</p>' : ''}`;
    box.classList.remove('hidden');
    reset();
    box.querySelector('[data-again]').onclick = () => { box.classList.add('hidden'); DK.Sound.tap(); UI.render.synth(); };
    box.querySelector('[data-cards]').onclick = () => { box.classList.add('hidden'); DK.Sound.tap(); UI.show('cards'); };
  };

  // 配方書：發現過的配方寫出來；還沒發現的只有影子和提示
  const book = () => {
    const c = child(), found = c.recipesFound || [];
    const rows = DK.RECIPES.map((r) => {
      const ok = found.includes(r.id), out = DK.CARDS[r.out];
      return ok ? `<li class="found"><img src="${DK.Art.url(out.art)}" alt=""><span><b>${esc(out.name)}</b>${esc(DK.CARDS[r.a].name)}＋${esc(DK.CARDS[r.b].name)}</span></li>`
        : `<li class="shadow"><img src="${DK.Art.url(out.art)}" alt=""><span><b>？？？</b>${esc(r.hint)}</span></li>`;
    }).concat(DK.BIG_RECIPES.map(() => `<li class="shadow big"><img src="${DK.Art.url('egg_4')}" alt=""><span><b>大合成</b>之後開放</span></li>`)).join('');
    const box = $('#recipeBook');
    box.querySelector('.recipe-count').textContent = `發現了 ${found.length} / ${DK.RECIPES.length} 個配方`;
    box.querySelector('.recipe-list').innerHTML = rows;
    box.classList.remove('hidden'); DK.Sound.tap();
    box.querySelector('[data-close]').onclick = () => { box.classList.add('hidden'); DK.Sound.tap(); };
  };

  DK.SynthUI = { open() { reset(); UI.show('synth'); }, book };
})(window.DK);
