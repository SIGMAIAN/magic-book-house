// 簡單音效、背景音樂（用 WebAudio 現場合成，不需要音檔）與唸題目（瀏覽器內建語音）。
(function (DK) {
  let ctx = null;
  const on = () => { const c = DK.Store && DK.Store.child(); return !c || c.settings.sound !== false; };
  const getCtx = () => (ctx = ctx || new (window.AudioContext || window.webkitAudioContext)());
  const tone = (freq, dur = 0.12, type = 'sine', vol = 0.12, delay = 0) => {
    if (!on()) return;
    try {
      getCtx();
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime + delay;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* 沒有音效也能玩 */ }
  };
  // ---------- 背景音樂：現場合成的音樂盒＋柔和和弦（不需要音檔） ----------
  // 第一次按「開始冒險」之後才會開始；設定記在小孩的 settings.music（開關）和 settings.musicVol（0～100，預設 20）。
  // 答題或唸題目時降到一半，暫停時更小聲，切到別的 App 或關掉螢幕時停下來。
  const MOODS = {
    // 地圖：明亮的 C 大調五聲音階
    map: { bpm: 68, root: 60, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], rest: 0.45 },
    // 守塔：稍微輕快一點
    td: { bpm: 74, root: 60, scale: [0, 2, 4, 7, 9], chords: [[5, 9, 12], [7, 11, 14], [4, 7, 11], [9, 12, 16]], rest: 0.35 },
    // 魔王：A 小調五聲音階，比較神秘但不嚇人
    boss: { bpm: 70, root: 57, scale: [0, 3, 5, 7, 10], chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]], rest: 0.4 },
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const Music = {
    started: false, bus: null, timer: null, mood: 'map', next: 0, step: 0, phrase: null, loops: 0,
    settings() {
      const c = DK.Store && DK.Store.child(), s = (c && c.settings) || {};
      const v = Number(s.musicVol);
      return { on: s.music !== false, vol: Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 20 };
    },
    // 一段 4 小節（32 個八分音符）的旋律；每輪重複時隨機改幾個音，聽起來不會一直一樣
    makePhrase(md) {
      const n = md.scale.length, out = [];
      let idx = n + 1; // 從中間音域開始
      for (let i = 0; i < 32; i++) {
        const beat = i % 8, strong = beat === 0 || beat === 4;
        if (!strong && Math.random() < md.rest + (beat % 2 ? 0.2 : 0)) { out.push(null); continue; }
        idx = Math.max(0, Math.min(n * 2 - 1, idx + pick([-2, -1, -1, 0, 1, 1, 2])));
        if (beat === 0) { // 每小節第一拍貼近和弦音
          const ch = md.chords[Math.floor(i / 8)].map((x) => ((x % 12) + 12) % 12);
          for (let d = 0; d < n; d++) {
            const up = Math.min(n * 2 - 1, idx + d), dn = Math.max(0, idx - d);
            if (ch.includes(md.scale[up % n])) { idx = up; break; }
            if (ch.includes(md.scale[dn % n])) { idx = dn; break; }
          }
        }
        out.push(idx);
      }
      return out;
    },
    vary(md, ph) {
      const n = md.scale.length;
      return ph.map((v, i) => (v === null || i % 8 === 0 || Math.random() > 0.2 ? v : Math.max(0, Math.min(n * 2 - 1, v + pick([-1, 1])))));
    },
    bell(m, t, vel) { // 音樂盒：基音＋兩個泛音，很快衰減
      const c = ctx, g = c.createGain(), f = hz(m);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      g.connect(this.bus);
      [[1, 1], [2, 0.22], [3, 0.06]].forEach(([k, a]) => {
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f * k, t); og.gain.setValueAtTime(a, t);
        o.connect(og).connect(g); o.start(t); o.stop(t + 1.7);
      });
    },
    pad(notes, t, dur) { // 柔和和弦：慢慢浮出來、慢慢消失
      const c = ctx, lp = c.createBiquadFilter(), g = c.createGain();
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.6);
      g.gain.setValueAtTime(0.05, t + dur - 0.2); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.6);
      lp.connect(g).connect(this.bus);
      notes.forEach((m) => { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(hz(m), t); o.connect(lp); o.start(t); o.stop(t + dur + 0.7); });
    },
    bass(m, t) {
      const c = ctx, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(hz(m), t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(g).connect(this.bus); o.start(t); o.stop(t + 1.5);
    },
    playStep(t) {
      const md = MOODS[this.mood], i = this.step % 32, bar = Math.floor(i / 8), beat = i % 8, ch = md.chords[bar];
      if (beat === 0) {
        const barLen = (60 / md.bpm) * 4;
        this.pad(ch.map((x) => md.root - 12 + x), t, barLen);
        this.bass(md.root - 24 + ch[0], t);
      }
      if (beat === 4) this.bass(md.root - 24 + ch[0] + (ch[2] - ch[0] === 7 ? 7 : 0), t);
      const v = this.phrase[i];
      if (v !== null) {
        const n = md.scale.length, m = md.root + 12 * Math.floor(v / n) + md.scale[v % n];
        this.bell(m, t, beat === 0 ? 0.22 : 0.16);
      }
    },
    // 每 0.1 秒看一次：決定音量（開關、音量、答題時降低、暫停時更小聲），再把接下來 0.35 秒的音排好
    tick() {
      if (!this.started || !ctx || document.hidden) return;
      const st = this.settings(), now = ctx.currentTime;
      const ask = DK.Ask && DK.Ask.isOpen && DK.Ask.isOpen();
      const talk = !!(window.speechSynthesis && window.speechSynthesis.speaking);
      const pm = document.getElementById('pauseMenu'), paused = DK.UI && DK.UI.cur === 'td' && pm && !pm.classList.contains('hidden');
      const target = st.on ? (st.vol / 100) * 0.55 * (ask || talk ? 0.5 : 1) * (paused ? 0.4 : 1) : 0;
      this.bus.gain.setTargetAtTime(target, now, 0.15);
      if (!st.on || target === 0) { this.next = 0; return; } // 關掉或音量 0：完全不排音
      if (this.next < now) { this.next = now + 0.08; this.step = 0; }
      const want = DK.UI && DK.UI.cur === 'td' ? 'td' : DK.UI && DK.UI.cur === 'boss' ? 'boss' : 'map';
      while (this.next < now + 0.35) {
        if (this.step % 8 === 0) { // 只在小節開頭換曲風或換一輪旋律
          if (want !== this.mood || !this.phrase) { this.mood = want; this.step = 0; this.base = this.makePhrase(MOODS[want]); this.phrase = this.base; this.loops = 0; }
          else if (this.step % 32 === 0 && this.step > 0) { this.loops++; this.phrase = this.loops % 4 === 0 ? (this.base = this.makePhrase(MOODS[this.mood])) : this.vary(MOODS[this.mood], this.base); }
        }
        try { this.playStep(this.next); } catch (e) { /* 沒有音樂也能玩 */ }
        this.next += 60 / MOODS[this.mood].bpm / 2; this.step++;
      }
    },
    // 只能在使用者按下按鈕時呼叫（瀏覽器規定要先有點擊才能出聲）
    start() {
      if (this.started) { this.wake(); return; }
      try {
        getCtx(); if (ctx.state === 'suspended') ctx.resume();
        this.bus = ctx.createGain(); this.bus.gain.setValueAtTime(0, ctx.currentTime); this.bus.connect(ctx.destination);
        this.started = true; this.next = 0;
        this.timer = setInterval(() => { try { this.tick(); } catch (e) { /* 沒有音樂也能玩 */ } }, 100);
        document.addEventListener('visibilitychange', () => (document.hidden ? this.sleep() : this.wake()));
        document.addEventListener('pointerdown', () => this.wake(), true); // iPhone 有時會自己暫停聲音，下一次點畫面時接回來
        this.tick();
      } catch (e) { this.started = false; }
    },
    sleep() { // 切走時停下來
      if (!this.started || !ctx) return;
      try { this.bus.gain.cancelScheduledValues(ctx.currentTime); this.bus.gain.setValueAtTime(0, ctx.currentTime); ctx.suspend(); } catch (e) { /* 忽略 */ }
      this.next = 0;
    },
    wake() {
      if (!this.started || !ctx || document.hidden) return;
      try { if (ctx.state === 'suspended') ctx.resume(); } catch (e) { /* 忽略 */ }
    },
    toggle() {
      const c = DK.Store && DK.Store.child(); if (!c) return;
      c.settings.music = c.settings.music === false; DK.Store.touch(c);
      if (c.settings.music) this.start();
      this.sync();
    },
    // 更新畫面上所有音樂按鈕的字
    sync() {
      const on = this.settings().on;
      document.querySelectorAll('.mus-btn').forEach((b) => {
        b.textContent = b.dataset.long ? `背景音樂：${on ? '開' : '關'}` : `♪ ${on ? '開' : '關'}`;
        b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (this.started) this.tick();
    },
  };
  DK.Music = Music;
  // ---------- 英文聲音（星語之書） ----------
  // 用瀏覽器內建的英文聲音，優先美式英文（en-US），沒有就用其他英文聲音。
  // 這台裝置確定沒有任何英文聲音時，DK.EN_AUDIO 設成 false，英語題目就不出「聽」的題型，改出看字的題型。
  const EnVoice = {
    voice: null, checked: false,
    pick() {
      if (!('speechSynthesis' in window)) { this.checked = true; this.voice = null; DK.EN_AUDIO = false; return null; }
      const vs = speechSynthesis.getVoices() || [];
      if (!vs.length) return null; // 聲音清單還沒載好（有些瀏覽器要等一下）
      const en = vs.filter((v) => /^en([-_]|$)/i.test(v.lang));
      this.voice = en.find((v) => /^en[-_]US$/i.test(v.lang) && v.localService) || en.find((v) => /^en[-_]US$/i.test(v.lang)) || en[0] || null;
      this.checked = true;
      DK.EN_AUDIO = !!this.voice;
      return this.voice;
    },
    // 有沒有英文聲音：true 有、false 確定沒有、null 還不知道（聲音清單還沒載好）
    has() { if (!this.voice) this.pick(); return this.voice ? true : this.checked ? false : null; },
    name() { return this.voice ? `${this.voice.name}（${this.voice.lang}）` : ''; },
    say(text, queue) {
      if (!this.voice) this.pick();
      if (this.checked && !this.voice) return false;
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = (this.voice && this.voice.lang) || 'en-US'; u.rate = 0.8;
      if (this.voice) u.voice = this.voice;
      speechSynthesis.speak(u);
      return true;
    },
  };
  try {
    if (!('speechSynthesis' in window)) DK.EN_AUDIO = false;
    else { EnVoice.pick(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => EnVoice.pick()); }
  } catch (e) { /* 沒有聲音也能玩 */ }
  DK.Sound = {
    tap: () => tone(660, 0.06, 'triangle', 0.08),
    right: () => { tone(784, 0.1, 'triangle'); tone(1047, 0.16, 'triangle', 0.12, 0.09); },
    wrong: () => { tone(330, 0.14, 'sine', 0.1); tone(262, 0.2, 'sine', 0.1, 0.12); },
    shoot: () => tone(900 + Math.random() * 200, 0.04, 'square', 0.02),
    pop: () => tone(520, 0.08, 'triangle', 0.07),
    steal: () => { tone(300, 0.1, 'sawtooth', 0.05); tone(220, 0.15, 'sawtooth', 0.05, 0.08); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.12, i * 0.12)),
    lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.22, 'sine', 0.1, i * 0.16)),
    combo: (n) => tone(700 + n * 80, 0.08, 'triangle', 0.08),
    // 唸題目：text 可以是一句中文，或一串段落 [{ zh: '中文' }, { en: 'English' }]，中文用台灣中文聲音、英文用美式英文聲音依序唸
    speak(text) {
      try {
        if (!('speechSynthesis' in window)) return false;
        speechSynthesis.cancel();
        const parts = Array.isArray(text) ? text : [{ zh: String(text) }];
        let any = false;
        parts.forEach((p) => {
          if (p.en) { if (EnVoice.say(p.en, true)) any = true; return; }
          const u = new SpeechSynthesisUtterance(String(p.zh || '').replace(/□/g, '方格').replace(/×/g, '乘以').replace(/−/g, '減').replace(/\+/g, '加'));
          u.lang = 'zh-TW'; u.rate = 0.9;
          const v = speechSynthesis.getVoices().find((x) => /zh[-_]TW/i.test(x.lang));
          if (v) u.voice = v;
          speechSynthesis.speak(u); any = true;
        });
        return any;
      } catch (e) { return false; }
    },
    // 只唸英文（聽力題自動播放、「🔊 再聽一次」）
    sayEn(text) {
      try { if (!('speechSynthesis' in window)) return false; speechSynthesis.cancel(); return EnVoice.say(text, false); } catch (e) { return false; }
    },
    en: () => EnVoice,
  };
})(window.DK);
