// 簡單音效（用 WebAudio 現場合成，不需要音檔）與唸題目（瀏覽器內建語音）。
(function (DK) {
  let ctx = null;
  const on = () => { const c = DK.Store && DK.Store.child(); return !c || c.settings.sound !== false; };
  const tone = (freq, dur = 0.12, type = 'sine', vol = 0.12, delay = 0) => {
    if (!on()) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime + delay;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* 沒有音效也能玩 */ }
  };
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
    speak(text) {
      try {
        if (!('speechSynthesis' in window)) return false;
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text).replace(/□/g, '方格').replace(/×/g, '乘以').replace(/−/g, '減').replace(/\+/g, '加'));
        u.lang = 'zh-TW'; u.rate = 0.9;
        const v = speechSynthesis.getVoices().find((x) => /zh[-_]TW/i.test(x.lang));
        if (v) u.voice = v;
        speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    },
  };
})(window.DK);
