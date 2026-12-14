// 學習引擎：題目難度自動調整、錯題複習（錯題變菁英怪）、關卡出題順序、避免題目重複。
(function (DK) {
  // ---- 難度：每個主題三級，連對 3 題升一級，連錯 2 題降一級 ----
  const UP_STREAK = 3, DOWN_STREAK = 2;
  const Adaptive = {
    state(child, topic) {
      return child.adaptive[topic] || (child.adaptive[topic] = { tier: 1, streak: 0, wrongStreak: 0 });
    },
    tier(child, topic) { return this.state(child, topic).tier; },
    record(child, topic, correct) {
      const s = this.state(child, topic);
      let change = 0;
      if (correct) {
        s.streak++; s.wrongStreak = 0;
        if (s.streak >= UP_STREAK && s.tier < 3) { s.tier++; s.streak = 0; change = 1; }
      } else {
        s.wrongStreak++; s.streak = 0;
        if (s.wrongStreak >= DOWN_STREAK && s.tier > 1) { s.tier--; s.wrongStreak = 0; change = -1; }
      }
      return change;
    },
  };

  // ---- 不重複：記住這次打開遊戲後出過的題目 ----
  // 同一主題、同一級，先避開最近出過的題；整輪都出過了才重新開始一輪。
  // 這份清單只放在記憶體，不存進存檔（雲端存檔大小和規則都不受影響）。
  const SEEN_MAX = 60, TRIES = 200;
  const seen = {};
  const Fresh = {
    // skill：只出這一種題型（錯題換題用）；avoid：這幾題一定不要出（例如剛剛答錯的那題）
    make(topic, tier, skill, avoid) {
      const key = topic + '|' + tier, list = seen[key] || (seen[key] = []);
      const skip = (q) => avoid && avoid.includes(q.sig);
      const lastSig = avoid && avoid.length ? avoid[avoid.length - 1] : null;
      let pick = null, backup = null, again = null, any = null;
      for (let i = 0; i < TRIES; i++) {
        const q = DK.Q.make(topic, tier);
        if (!any && !skip(q)) any = q;
        if (skill && q.skill !== skill) continue;
        if (skip(q)) { if (!again && q.sig !== lastSig) again = q; continue; }
        if (!list.includes(q.sig)) { pick = q; break; }
        if (!backup) backup = q;
      }
      // 找不到沒出過的：①出過、但不是剛剛那幾題的同題型題目 ②同題型裡較早出過的（不是剛答錯的那一題）
      // ③同題型只有一題時，才換成同主題同級的別種題目
      pick = pick || backup || again || any || DK.Q.make(topic, tier);
      if (list.includes(pick.sig)) list.length = 0; // 這一輪的題目都出過了，重新開始一輪
      list.push(pick.sig);
      while (list.length > SEEN_MAX) list.shift();
      return pick;
    },
    reset() { Object.keys(seen).forEach((k) => delete seen[k]); },
  };

  // ---- 錯題：答錯的題目幾天後變成發光菁英怪回來 ----
  const Review = {
    add(child, q) {
      const ex = child.review.find((r) => r.q.sig === q.sig);
      const delay = (child.settings.reviewDelayDays ?? 1) * DK.DAY;
      if (ex) { ex.misses++; ex.dueAt = DK.now() + delay; return; }
      const keep = { prompt: q.prompt, speak: q.speak, type: q.type, answer: q.answer, options: q.options, unit: q.unit, visual: q.visual, hint: q.hint, topic: q.topic, tier: q.tier, element: q.element, sig: q.sig,
        tiles: q.tiles, answers: q.answers, base: q.base, parts: q.parts, made: q.made, big: q.big, slot: q.slot, skill: q.skill };
      Object.keys(keep).forEach((k) => keep[k] === undefined && delete keep[k]); // 沒用到的欄位不存，存檔小一點
      child.review.push({ q: keep, dueAt: DK.now() + delay, misses: 1, addedAt: DK.now() });
      while (child.review.length > 30) child.review.shift(); // 最多留 30 題，太多會超過雲端單筆存檔上限，先拿掉最舊的
    },
    due(child, limit = 3) {
      const t = DK.now();
      return child.review.filter((r) => r.dueAt <= t).sort((a, b) => a.dueAt - b.dueAt).slice(0, limit);
    },
    countDue(child) { const t = DK.now(); return child.review.filter((r) => r.dueAt <= t).length; },
    done(child, sig) { child.review = child.review.filter((r) => r.q.sig !== sig); },
    // 錯題菁英怪答錯後：換一題同主題、同難度、同題型的新題（舊存檔的錯題沒有題型，就同主題同難度）
    fresh(rq, avoid) {
      if (!DK.Q.topics[rq.topic]) return rq;
      return Fresh.make(rq.topic, rq.tier || 1, rq.skill || null, [rq.sig].concat(avoid || []));
    },
  };

  // ---- 一場關卡的出題器 ----
  // topics: { topicId: weight }。答錯的主題會很快再出現一次（換數字）。
  class Quiz {
    constructor(child, topics) {
      this.child = child; this.topics = topics; this.redo = []; this.last = null;
      this.bag = [];
    }
    pickTopic() {
      if (this.redo.length && Math.random() < 0.7) return this.redo.shift();
      if (!this.bag.length) {
        Object.entries(this.topics).forEach(([t, w]) => { for (let i = 0; i < w; i++) this.bag.push(t); });
        this.bag = DK.shuffle(this.bag);
      }
      return this.bag.pop();
    }
    next() {
      const topic = this.pickTopic();
      const tier = Adaptive.tier(this.child, topic);
      const q = Fresh.make(topic, tier, null, this.last ? [this.last] : null);
      this.last = q.sig;
      return q;
    }
    // 回報答題結果；回傳 { tierChange }
    report(q, correct, ms) {
      const child = this.child;
      const change = Adaptive.record(child, q.topic, correct);
      const st = child.stats;
      st.byTopic[q.topic] = st.byTopic[q.topic] || { correct: 0, wrong: 0 };
      if (correct) {
        st.correct++; st.byElement[q.element] = (st.byElement[q.element] || 0) + 1; st.byTopic[q.topic].correct++;
        // 第三階段：答對一題，蛋和等著進化的卡都會往前一步
        if (DK.Growth) {
          const g = DK.Growth.onCorrect(child), ss = DK.Growth.session;
          g.hatched.forEach((k) => ss.hatched.includes(k) || ss.hatched.push(k));
          g.ready.forEach((k) => ss.ready.includes(k) || ss.ready.push(k));
        }
      } else {
        st.wrong++; st.byTopic[q.topic].wrong++;
        if (!q.isReview) Review.add(child, q);
        this.redo.push(q.topic);
      }
      return { tierChange: change };
    }
  }

  DK.Adaptive = Adaptive; DK.Review = Review; DK.Quiz = Quiz; DK.Fresh = Fresh;
  DK.TIER_NAME = { 1: '基礎', 2: '熟練', 3: '挑戰' };
})(window.DK);
