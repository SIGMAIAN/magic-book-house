// 戰鬥模式二：Boss 卡牌對戰（回合制，不拚手速）
// 每回合抽 3 張，選一張出手並回答它的題目。答對發動：攻擊打 Boss、護盾擋傷害、治療補血。
// Boss 有弱點屬性（算盤蟲王怕數學、錯字墨水王怕國語），弱點屬性的攻擊 ×1.5。
(function (DK) {
  const HERO_HP = 40;
  const PATTERN = [ // 關卡沒寫 boss.pattern 時用這組招式
   { atk: 7, say: '啃書頁' }, { atk: 8, say: '甩算盤珠' }, { atk: 4, shield: 10, say: '躲進算盤框' }, { atk: 12, say: '墨水大噴射', big: true }];
  let B = null;

  const el = (s) => DK.$(s, DK.$('#screen-boss'));
  const render = () => {
    const b = B;
    el('.boss-hp .fill').style.width = `${(b.bossHp / b.bossMax) * 100}%`;
    el('.boss-hp .txt').textContent = `${Math.max(0, Math.ceil(b.bossHp))} / ${b.bossMax}`;
    el('.boss-shield').textContent = b.bossShield > 0 ? `護盾 ${b.bossShield}` : '';
    el('.boss-shield').classList.toggle('hidden', !(b.bossShield > 0));
    el('.hero-hp .fill').style.width = `${(b.hp / HERO_HP) * 100}%`;
    el('.hero-hp .txt').textContent = `${Math.max(0, Math.ceil(b.hp))} / ${HERO_HP}`;
    el('.hero-shield').textContent = b.shield > 0 ? `護盾 ${b.shield}` : '';
    el('.hero-shield').classList.toggle('hidden', !(b.shield > 0));
    const nx = b.nextMove;
    el('.boss-intent').innerHTML = `下一招：<b>${nx.say}</b>　${nx.atk ? `攻擊 ${Math.round(nx.atk * b.mode.bossAtk * (b.bossHp <= b.bossMax / 2 ? BOSS_ANGRY : 1))}${b.bossHp <= b.bossMax / 2 ? '（生氣了！）' : ''}` : ''}${nx.shield ? `　護盾 ${nx.shield}` : ''}`;
    el('.boss-turn').textContent = `第 ${b.turn} 回合`;
    el('.boss-weak').textContent = `弱點：${DK.ELEMENTS[b.weak].name}屬性 ×1.5`;
  };
  const log = (html) => { const l = el('.boss-log'); l.innerHTML = html; l.classList.remove('pop'); void l.offsetWidth; l.classList.add('pop'); };
  // 被打到：整個晃一下，圖片閃一下白光（閃光用程式加減 class，系統設定「減少動態效果」時也看得到誰被打）
  const shake = (sel) => {
    const x = el(sel); x.classList.remove('shake'); void x.offsetWidth; x.classList.add('shake');
    const im = x.querySelector('img'); if (im) { im.classList.add('hurt'); clearTimeout(im._hurtT); im._hurtT = setTimeout(() => im.classList.remove('hurt'), 180); }
  };
  // 角色動作：加一個 class 播一次（施法、歡呼），時間到自動拿掉
  const pose = (sel, cls, ms) => { const x = el(sel); if (!x) return; x.classList.remove(cls); void x.offsetWidth; x.classList.add(cls); clearTimeout(x['_' + cls]); x['_' + cls] = setTimeout(() => x.classList.remove(cls), ms); };
  const num = (sel, text, cls) => { const host = el(sel); const n = document.createElement('div'); n.className = 'dmg ' + (cls || ''); n.textContent = text; host.appendChild(n); setTimeout(() => n.remove(), 1100); };

  const draw = () => {
    const b = B; if (!b || b.over) return; // mbh-v44：已經離開或打完就不再抽牌
    b.hand = [];
    for (let i = 0; i < 3; i++) {
      if (!b.pile.length) b.pile = DK.shuffle(b.deck);
      b.hand.push(b.pile.pop());
    }
    const hand = el('.boss-hand');
    hand.innerHTML = b.hand.map((id, i) => {
      const c = DK.CARDS[id], pw = DK.cardPower(b.child, id);
      return `<button class="bcard ${c.battle.kind}" data-i="${i}" type="button"><span class="key">${i + 1}</span><img src="${DK.Art.url(DK.cardArt(b.child, id))}" alt=""><b>${DK.cardName(b.child, id)}</b><span class="eff">${c.battle.text}</span><span class="lv">Lv.${pw.level}</span></button>`;
    }).join('');
    hand.querySelectorAll('.bcard').forEach((btn) => btn.addEventListener('click', () => play(Number(btn.dataset.i))));
    b.busy = false;
  };

  const play = (i) => {
    const b = B; if (!b || b.busy || b.over) return;
    b.busy = true; DK.Sound.tap();
    const id = b.hand[i], card = DK.CARDS[id];
    el('.boss-hand').querySelectorAll('.bcard').forEach((x, k) => x.classList.toggle('picked', k === i));
    const q = b.quiz.next();
    DK.Ask.open(q, { title: `${DK.cardName(b.child, id)}：${card.battle.text}`, fastMs: 15000, onDone: (ok, ms) => {
      b.quiz.report(q, ok, ms); DK.Store.touch(b.child);
      if (ok) { b.res.correct++; act(id, ms < 15000); } else { b.res.wrong++; log(`<b>${DK.cardName(b.child, id)}</b> 沒有發動……沒關係，下一回合再試！`); }
      setTimeout(() => { if (B === b) bossTurn(); }, ok ? 900 : 700); // mbh-v44：中途離開（B 清掉）或換了一場，就不再出招
    } });
  };

  const act = (id, fast) => {
    const b = B, c = DK.CARDS[id], bt = c.battle, pw = DK.cardPower(b.child, id);
    const weak = c.element === b.weak || c.allWeak ? 1.5 : 1, bonus = (fast ? 1.2 : 1) * (bt.kind === 'support' ? 1 : 1 + (b.boost || 0)); // 輔助卡（mbh-v30）讓下一張卡更強
    if (bt.kind !== 'support') b.boost = 0;
    pose('.hero-fig', 'cast', 550); // 主角舉起魔法書施法
    if (bt.kind === 'all') { // mbh-v50 全能（只有隱藏卡）：攻擊、護盾、補血、讓下一張卡變強，一次做完
      const hits = bt.hits || 1; let total = 0;
      for (let h = 0; h < hits; h++) {
        let d = Math.round(bt.power * pw.mult * weak * bonus);
        if (b.bossShield > 0 && !bt.pierce) { const ab = Math.min(b.bossShield, d); b.bossShield -= ab; d -= ab; }
        b.bossHp -= d; total += d;
      }
      const s = Math.round((bt.shield || 0) * pw.mult * bonus); b.shield += s;
      const hl = Math.min(HERO_HP - b.hp, Math.round((bt.heal || 0) * pw.mult * bonus)); b.hp += hl;
      b.boost = bt.boost || 0;
      shake('.boss-fig'); num('.boss-fig', `-${total}`, weak > 1 ? 'weak' : '');
      if (s) num('.hero-fig', `+${s} 盾`, 'shield');
      if (hl) num('.hero-fig', `+${hl}`, 'heal');
      log(`<b>${DK.cardName(b.child, id)}</b> 使出全能魔法！打中${b.name} ${total} 點，護盾 ${s} 點，補回 ${hl} 點體力，下一張卡也變強了！${fast ? '（答得快 +20%）' : ''}`);
    } else if (bt.kind === 'attack') {
      const hits = bt.hits || 1; let total = 0;
      for (let h = 0; h < hits; h++) {
        let d = Math.round(bt.power * pw.mult * weak * bonus);
        if (b.bossShield > 0 && !bt.pierce) { const ab = Math.min(b.bossShield, d); b.bossShield -= ab; d -= ab; }
        b.bossHp -= d; total += d;
      }
      if (bt.shield) b.shield += Math.round(bt.shield * pw.mult);
      shake('.boss-fig'); num('.boss-fig', `-${total}`, weak > 1 ? 'weak' : '');
      log(`<b>${DK.cardName(b.child, id)}</b> 打中${b.name} ${total} 點！${weak > 1 ? '（弱點！）' : ''}${fast ? '（答得快 +20%）' : ''}`);
    } else if (bt.kind === 'shield') {
      const s = Math.round(bt.power * pw.mult * bonus); b.shield += s; num('.hero-fig', `+${s} 盾`, 'shield');
      log(`<b>${DK.cardName(b.child, id)}</b> 張開護盾 ${s} 點！`);
    } else if (bt.kind === 'heal') {
      const h = Math.min(HERO_HP - b.hp, Math.round(bt.power * pw.mult * bonus)); b.hp += h; num('.hero-fig', `+${h}`, 'heal');
      log(`<b>${DK.cardName(b.child, id)}</b> 補回 ${h} 點體力！`);
    } else if (bt.kind === 'support') {
      b.boost = bt.boost || 0.5; num('.hero-fig', `下一張 +${Math.round(b.boost * 100)}%`, 'heal');
      log(`<b>${DK.cardName(b.child, id)}</b> 撒下花瓣光環，下一張卡的效果變強了！`);
    }
    DK.Sound.pop(); render();
    if (b.bossHp <= 0) finish(true);
  };

  const bossTurn = () => {
    const b = B; if (!b || b.over) return;
    const mv = b.nextMove;
    const angry = b.bossHp <= b.bossMax / 2; // mbh-v42 平衡：血剩一半以下，攻擊加強
    let atk = Math.round((mv.atk || 0) * b.mode.bossAtk * (angry ? BOSS_ANGRY : 1));
    if (mv.shield) b.bossShield += mv.shield;
    if (atk) {
      const ab = Math.min(b.shield, atk); b.shield -= ab; const dmg = atk - ab; b.hp -= dmg;
      shake('.hero-fig'); num('.hero-fig', dmg ? `-${dmg}` : '擋住了！', dmg ? '' : 'shield'); DK.Sound.steal();
      el('.boss-fig').classList.add('lunge'); setTimeout(() => el('.boss-fig').classList.remove('lunge'), 400);
      log(`${b.name}使出<b>${mv.say}</b>！${ab ? `護盾擋下 ${ab} 點，` : ''}${b.heroName || '小狐狸'}受到 ${dmg} 點傷害。`);
    } else log(`${b.name}使出<b>${mv.say}</b>！`);
    b.turn++; b.nextMove = b.pattern[(b.turn - 1) % b.pattern.length];
    render();
    if (b.hp <= 0) return finish(false);
    setTimeout(() => { if (B === b && !b.over) draw(); }, 500); // mbh-v44：魔王出招時離開，不再抽牌
  };

  // mbh-v42 平衡：每種難度的 BOSS 血量都多一成半；血剩一半以下時攻擊加強一成半
  const BOSS_HP_UP = 1.15, BOSS_ANGRY = 1.15;
  const finish = (win) => {
    const b = B; if (b.over) return; b.over = true; DK.Ask.close();
    win ? DK.Sound.win() : DK.Sound.lose();
    if (win) { el('.boss-fig').classList.add('beaten'); el('.hero-fig').classList.add('cheer'); } // 頭目轉圈縮小冒煙、主角跳起來
    else el('.hero-fig').classList.add('droop'); // 主角垂頭
    const ratio = b.hp / HERO_HP;
    const stars = win ? (ratio >= 0.7 ? 3 : ratio >= 0.35 ? 2 : 1) : 0;
    setTimeout(() => { if (B === b) b.onEnd({ win, stars, ...b.res, turns: b.turn }); }, 1200); // mbh-v44：打完後馬上離開，不再跳結算
  };

  DK.Boss = {
    start(opts) {
      const st = opts.stage, mode = DK.MODES[opts.mode];
      const bossMax = Math.round(st.boss.hp * mode.bossHp * BOSS_HP_UP);
      B = { child: opts.child, mode, deck: opts.deck.slice(), pile: DK.shuffle(opts.deck), quiz: new DK.Quiz(opts.child, st.topics), weak: st.boss.weak,
        bossHp: bossMax, bossMax, bossShield: 0, hp: HERO_HP, shield: 0, turn: 1, pattern: st.boss.pattern || PATTERN, nextMove: (st.boss.pattern || PATTERN)[0], hand: [], res: { correct: 0, wrong: 0 }, onEnd: opts.onEnd, over: false, name: st.boss.name };
      el('.boss-name').textContent = st.boss.name;
      el('.boss-fig img').src = DK.Art.url(st.boss.art || 'boss'); el('.boss-fig img').alt = st.boss.name; // 每本書自己的魔王圖（沒有圖時 art.js 會換成暫代圖）
      // 頭目戰主角跟著小孩選的角色（圖、名字、戰鬥訊息）
      const hk = DK.Art.hero(opts.child), hn = (DK.HEROES.find((h) => h.key === hk) || { name: '小狐狸' }).name;
      B.heroName = hn;
      el('.hero-fig img').src = DK.Art.url(hk); el('.hero-fig img').alt = `${hn}魔法師`;
      const hl = el('.side.hero > b'); if (hl) hl.textContent = `${hn}魔法師`;
      el('.boss-fig').classList.remove('beaten'); el('.hero-fig').classList.remove('cheer', 'droop', 'cast');
      log(`${st.boss.name}想把${(DK.curMap && DK.curMap.book) || '數字之書'}的書頁全部吃掉！選一張卡，回答題目來發動魔法。`);
      render(); draw();
    },
    key(e) { if (!B || B.busy || B.over || DK.Ask.isOpen()) return; const n = Number(e.key); if (n >= 1 && n <= 3) play(n - 1); },
    stop() { if (B) B.over = true; B = null; },
  };
})(window.DK);
