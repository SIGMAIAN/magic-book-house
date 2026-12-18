// 二年級上學期英語題庫（題目產生器，星語之書）。資料在 grade2-english-data.js（DK.EN）。
// 對照新北市國小英語課綱第一學習階段（一、二年級），不分出版社。每個主題分三級：1 基礎、2 熟練、3 挑戰。
// 回傳格式和國語一樣，另外：
//   choice 加 big:'en' 英文字放大、big:'pic' 選項是單字圖（選項的值是單字代號）
//   聽力題：圖示區放「🔊 再聽一次」按鈕（.en-say，data-say 是要唸的英文），題目打開時自動唸一次；畫面上不會先寫出答案
//   speak：「唸題目」用的段落 [{ zh }, { en }]，先用中文唸要做什麼，再用英文唸
// 這台裝置沒有英文聲音時（DK.EN_AUDIO === false），聽力題換成看字的題型。
(function (DK) {
  const N = DK.EN, P = DK.pick, S = DK.shuffle, E = DK.esc;
  const L = N.LETTERS, low = (c) => c.toLowerCase();
  const audio = () => DK.EN_AUDIO !== false;
  const sayBtn = (text, label) => `<button type="button" class="btn en-say" data-say="${E(text)}">🔊 ${label || '再聽一次'}</button>`;
  const bigEn = (s) => `<div class="en-big">${E(s)}</div>`;
  const picBig = (k) => `<div class="en-visual">${N.pic(k, 'big')}</div>`;
  const zh = (t) => ({ zh: t }), en = (t) => ({ en: t });
  const choice = (o) => Object.assign({ type: 'choice' }, o, { options: S([String(o.answer)].concat(o.wrong.map(String))) }, { wrong: undefined });
  // 從 pool 挑 n 個不是 ans、也不在 ban 裡的
  const others = (pool, ans, n, ban) => S(pool.filter((x) => x !== ans && !(ban && ban.includes(x)))).slice(0, n);
  const letterSay = (c) => N.LETTER_SAY[c.toUpperCase()];
  const words = (f) => N.WORDS.filter(f);
  const keyWords = words((w) => w.key);
  const sndWords = words((w) => w.snd);
  const first = (w) => w.letters[0];
  // c 和 k 唸起來一樣，不放在同一題的開頭字母選項裡
  const ckBan = (a) => (a === 'c' ? ['k'] : a === 'k' ? ['c'] : []);
  // 長得很像、容易搞混的字母
  const CONFUSE = [['b', 'd', 'p', 'q'], ['m', 'n', 'u', 'w'], ['i', 'l', 'j', 't'], ['h', 'n', 'r'], ['f', 't'], ['c', 'e', 'o', 'a'], ['g', 'q', 'y', 'p'], ['v', 'w', 'y'], ['s', 'z']];
  const nearOf = (c) => { const g = new Set(); CONFUSE.forEach((x) => x.includes(c) && x.forEach((y) => y !== c && g.add(y))); return [...g]; };
  const lowerOpts = (c, n = 3) => { const near = S(nearOf(c)); return near.concat(others([...L].map(low), c, n, near)).slice(0, n); };

  const T = {};

  // ---------- 1. 字母名稱 ----------
  T.enLetter = {
    name: '字母名稱', code: 'Aa-I-1、1-I-1、3-I-1',
    gen(tier) {
      const i0 = (a, b) => DK.rand(a, b);
      if (tier === 1) {
        const r = Math.random();
        if (r < 0.4 && audio()) {
          const c = P([...L]);
          return choice({ skill: 'listenUpper', big: 'en', prompt: '聽聽看，是哪一個大寫字母？', speak: [zh('聽聽看，是哪一個大寫字母？'), en(letterSay(c))], answer: c, wrong: others([...L], c, 3), visual: sayBtn(letterSay(c)), sigKey: c, hint: `聽到的是 ${c}。可以跟著 ABC 字母歌唱一次，找到 ${c} 在哪裡。` });
        }
        if (r < 0.55 || (r < 0.4 && !audio())) {
          const i = i0(2, 25), c = L[i];
          return choice({ skill: 'nextUpper', big: 'en', prompt: '下一個大寫字母是哪一個？', speak: '下一個大寫字母是哪一個？', answer: c, wrong: others([...L], c, 3, [L[i - 1]]), visual: bigEn(`${L[i - 2]} ${L[i - 1]} ？`), sigKey: c, hint: `照 ABC 的順序，${L[i - 1]} 的下一個是 ${c}。` });
        }
        if (r < 0.75) {
          const c = P([...L]), near = S(nearOf(low(c))).map((x) => x.toUpperCase());
          return choice({ skill: 'sameUpper', big: 'en', prompt: `找一找，哪一個是大寫字母 ${c}？`, speak: [zh('找一找，哪一個是這個大寫字母？'), en(letterSay(c))], answer: c, wrong: near.concat(others([...L], c, 3, near)).slice(0, 3), visual: bigEn(c), sigKey: c, hint: `仔細看字母的樣子，${c} 就是 ${c}。` });
        }
        const i = i0(0, 23), c = L[i];
        return choice({ skill: 'prevUpper', big: 'en', prompt: '前面少了哪一個大寫字母？', speak: '前面少了哪一個大寫字母？', answer: c, wrong: others([...L], c, 3, [L[i + 1]]), visual: bigEn(`？ ${L[i + 1]} ${L[i + 2]}`), sigKey: c, hint: `照 ABC 的順序，${L[i + 1]} 的前一個是 ${c}。` });
      }
      if (tier === 2) {
        const r = Math.random();
        if (r < 0.4 && audio()) {
          const c = P([...L]), lc = low(c);
          return choice({ skill: 'listenLower', big: 'en', prompt: '聽聽看，是哪一個小寫字母？', speak: [zh('聽聽看，是哪一個小寫字母？'), en(letterSay(c))], answer: lc, wrong: others([...L].map(low), lc, 3), visual: sayBtn(letterSay(c)), sigKey: c, hint: `聽到的是 ${c}，小寫寫成 ${lc}。` });
        }
        if (r < 0.7) {
          const i = i0(1, 24), c = low(L[i]);
          return choice({ skill: 'midLower', big: 'en', prompt: '中間少了哪一個小寫字母？', speak: '中間少了哪一個小寫字母？', answer: c, wrong: others([...L].map(low), c, 3, [low(L[i - 1]), low(L[i + 1])]), visual: bigEn(`${low(L[i - 1])} ？ ${low(L[i + 1])}`), sigKey: c, hint: `${low(L[i - 1])} 和 ${low(L[i + 1])} 中間是 ${c}。` });
        }
        if (r < 0.85) {
          const i = i0(0, 24), c = low(L[i]);
          return choice({ skill: 'prevLower', big: 'en', prompt: '前面少了哪一個小寫字母？', speak: '前面少了哪一個小寫字母？', answer: c, wrong: others([...L].map(low), c, 3, [low(L[i + 1])]), visual: bigEn(`？ ${low(L[i + 1])}${i < 24 ? ' ' + low(L[i + 2]) : ''}`), sigKey: c, hint: `照 abc 的順序，${low(L[i + 1])} 的前一個是 ${c}。` });
        }
        const i = i0(1, 25), c = low(L[i]);
        return choice({ skill: 'nextLower', big: 'en', prompt: '下一個小寫字母是哪一個？', speak: '下一個小寫字母是哪一個？', answer: c, wrong: others([...L].map(low), c, 3, [low(L[i - 1])]), visual: bigEn(`${i > 1 ? low(L[i - 2]) + ' ' : ''}${low(L[i - 1])} ？`), sigKey: c, hint: `照 abc 的順序，${low(L[i - 1])} 的下一個是 ${c}。` });
      }
      // 挑戰
      const r = Math.random();
      if (r < 0.4) {
        const up = Math.random() < 0.5, idx = S([...Array(26).keys()]).slice(0, 4).sort((a, b) => a - b);
        const ls = idx.map((i) => (up ? L[i] : low(L[i]))), tiles = S(ls);
        if (tiles.join('') === ls.join('')) tiles.reverse();
        return { type: 'order', skill: 'orderABC', prompt: `把字母卡照 ${up ? 'ABC' : 'abc'} 的順序排好。`, speak: `把字母卡照字母歌的順序排好。`, answer: ls.join(''), tiles, sigKey: ls.join(''), hint: `照字母歌的順序：${ls.join(' ')}。` };
      }
      if (r < 0.7 || !audio()) {
        const up = Math.random() < 0.5, s = i0(0, 22), hole = i0(1, 2), seq = [0, 1, 2, 3].map((k) => (up ? L[s + k] : low(L[s + k]))), c = seq[hole];
        const shown = seq.map((x, k) => (k === hole ? '？' : x)).join(' ');
        return choice({ skill: 'missing4', big: 'en', prompt: '少了哪一個字母？', speak: '少了哪一個字母？', answer: c, wrong: others([...L].map((x) => (up ? x : low(x))), c, 3, seq), visual: bigEn(shown), sigKey: shown, hint: `照字母歌的順序是 ${seq.join(' ')}，少的是 ${c}。` });
      }
      const pair = S([...L]).slice(0, 2), ans = pair.join(' ');
      const near = (c) => { const n = nearOf(low(c)).map((x) => x.toUpperCase()); return n.length ? P(n) : P([...L].filter((x) => x !== c)); };
      const wrong = new Set();
      wrong.add(`${pair[1]} ${pair[0]}`); wrong.add(`${near(pair[0])} ${pair[1]}`); wrong.add(`${pair[0]} ${near(pair[1])}`);
      let g = 0; while (wrong.size < 3 && g++ < 30) wrong.add(`${P([...L])} ${P([...L])}`);
      wrong.delete(ans);
      while (wrong.size < 3) wrong.add(`${P([...L])} ${pair[1]}`), wrong.delete(ans);
      return choice({ skill: 'listenPair', big: 'en', prompt: '聽聽看，依序聽到哪兩個字母？', speak: [zh('聽聽看，依序聽到哪兩個字母？'), en(`${letterSay(pair[0])}, ${letterSay(pair[1])}`)], answer: ans, wrong: [...wrong].slice(0, 3), visual: sayBtn(`${letterSay(pair[0])}, ${letterSay(pair[1])}`), sigKey: ans, hint: `先聽到 ${pair[0]}，再聽到 ${pair[1]}。` });
    },
  };

  // ---------- 2. 大小寫 ----------
  T.enCase = {
    name: '大小寫', code: 'Aa-I-2、3-I-1',
    gen(tier) {
      if (tier === 1) {
        const c = P([...L]), lc = low(c), r = Math.random();
        if (r < 0.34) return choice({ skill: 'upToLow', big: 'en', prompt: '這個大寫字母的小寫是哪一個？', speak: [zh('這個大寫字母的小寫是哪一個？'), en(letterSay(c))], answer: lc, wrong: lowerOpts(lc), visual: bigEn(c), sigKey: c, hint: `大寫 ${c} 的小寫是 ${lc}。` });
        if (r < 0.67) return choice({ skill: 'lowToUp', big: 'en', prompt: '這個小寫字母的大寫是哪一個？', speak: [zh('這個小寫字母的大寫是哪一個？'), en(letterSay(c))], answer: c, wrong: lowerOpts(lc).map((x) => x.toUpperCase()), visual: bigEn(lc), sigKey: lc, hint: `小寫 ${lc} 的大寫是 ${c}。` });
        const wr = lowerOpts(lc).map((x) => c + x);
        return choice({ skill: 'samePair', big: 'en', prompt: '哪一組是同一個字母的大寫和小寫？', speak: '哪一組是同一個字母的大寫和小寫？', answer: c + lc, wrong: wr, sigKey: c, hint: `${c} 和 ${lc} 是同一個字母。` });
      }
      if (tier === 2) {
        const r = Math.random();
        const conf = [...new Set(CONFUSE.flat())];
        if (r < 0.34) {
          const lc = P(conf), c = lc.toUpperCase(), near = S(nearOf(lc)).slice(0, 3);
          return choice({ skill: 'confLow', big: 'en', prompt: '這個大寫字母的小寫是哪一個？小心長得很像的字母！', speak: '這個大寫字母的小寫是哪一個？小心長得很像的字母！', answer: lc, wrong: near.concat(others(conf, lc, 3, near)).slice(0, 3), visual: bigEn(c), sigKey: c, hint: `大寫 ${c} 的小寫是 ${lc}。${'bdpq'.includes(lc) ? 'b、d、p、q 要看圓圈在左邊還是右邊、棒子往上還是往下。' : ''}` });
        }
        if (r < 0.67 && audio()) {
          const lc = P(conf), c = lc.toUpperCase(), near = S(nearOf(lc)).slice(0, 3);
          return choice({ skill: 'listenConf', big: 'en', prompt: '聽聽看，是哪一個小寫字母？', speak: [zh('聽聽看，是哪一個小寫字母？'), en(letterSay(c))], answer: lc, wrong: near.concat(others(conf, lc, 3, near)).slice(0, 3), visual: sayBtn(letterSay(c)), sigKey: c, hint: `聽到的是 ${c}，小寫寫成 ${lc}。` });
        }
        // 哪一組寫錯了：大寫配上長得很像的小寫
        const lc = P(conf.filter((x) => nearOf(x).length)), c = lc.toUpperCase(), bad = c + P(nearOf(lc));
        const good = S([...L].filter((x) => x !== c)).slice(0, 3).map((x) => x + low(x));
        return choice({ skill: 'wrongPair', big: 'en', prompt: '哪一組的大寫和小寫配錯了？', speak: '哪一組的大寫和小寫配錯了？', answer: bad, wrong: good, sigKey: bad, hint: `${bad[0]} 的小寫是 ${lc}，不是 ${bad[1]}。` });
      }
      // 挑戰：整個單字換大小寫
      const w = P(words((x) => x.letters.length >= 3 && x.letters.length <= 6 && x.letters === x.en)), lw = w.letters, uw = lw.toUpperCase();
      const swap = (s) => { const i = DK.rand(0, s.length - 1), n = nearOf(s[i]); return n.length ? s.slice(0, i) + P(n) + s.slice(i + 1) : null; };
      const mix = (s) => { const a = S([...s]).join(''); return a === s ? null : a; };
      const wr = new Set(); let g = 0;
      while (wr.size < 3 && g++ < 60) { const x = Math.random() < 0.6 ? swap(lw) : mix(lw); if (x && x !== lw && !N.W[x]) wr.add(x); }
      while (wr.size < 3) wr.add(lw.slice(0, -1) + P([...'xzqv'].filter((z) => z !== lw.slice(-1))));
      const toUp = Math.random() < 0.5;
      if (toUp) return choice({ skill: 'wordToUp', big: 'en', prompt: '這個字全部寫成大寫，是哪一個？', speak: [zh('這個字全部寫成大寫，是哪一個？'), en(w.en)], answer: uw, wrong: [...wr].slice(0, 3).map((x) => x.toUpperCase()), visual: bigEn(lw), sigKey: lw, hint: `${lw} 每個字母換成大寫是 ${uw}。` });
      return choice({ skill: 'wordToLow', big: 'en', prompt: '這個字全部寫成小寫，是哪一個？', speak: [zh('這個字全部寫成小寫，是哪一個？'), en(w.en)], answer: lw, wrong: [...wr].slice(0, 3), visual: bigEn(uw), sigKey: uw, hint: `${uw} 每個字母換成小寫是 ${lw}。` });
    },
  };

  // ---------- 3. 開頭音（字母對應的發音） ----------
  // 語音唸不出單獨的「音」，所以一律唸整個字，請小朋友聽開頭的音
  const firstOpts = (a) => others([...L].map(low).filter((x) => x !== 'x'), a, 3, ckBan(a));
  T.enSound = {
    name: '字母的發音', code: 'Ab-I-1、1-I-2、2-I-2',
    gen(tier) {
      if (tier === 1) {
        const r = Math.random(), w = P(keyWords.filter((x) => x.snd)), a = first(w);
        if (r < 0.34 && audio()) return choice({ skill: 'listenFirst', big: 'en', prompt: '聽單字，它開頭的字母是哪一個？', speak: [zh('聽單字，它開頭的字母是哪一個？'), en(w.en)], answer: a, wrong: firstOpts(a), visual: `<div class="en-visual">${N.pic(w.k, 'big')}${sayBtn(w.en)}</div>`, sigKey: w.k, hint: `${w.en}（${w.zh}）開頭是 ${a}，${a} 的代表字就是 ${w.en}。` });
        if (r < 0.5 || (r < 0.67 && audio())) return choice({ skill: 'picFirst', big: 'en', prompt: '看圖想一想，這個英文字開頭的字母是哪一個？', speak: [zh('看圖想一想，這個英文字開頭的字母是哪一個？')], answer: a, wrong: firstOpts(a), visual: picBig(w.k), sigKey: w.k, hint: `這是 ${w.en}（${w.zh}），開頭是 ${a}。` });
        const wr = others(keyWords.filter((x) => x.snd && first(x) !== a && !ckBan(a).includes(first(x))), w, 3).map((x) => x.k);
        if (r < 0.67) return choice({ skill: 'letterWord', big: 'en', prompt: `哪一個字是 ${a} 開頭？`, speak: [zh('哪一個字是這個字母開頭？'), en(letterSay(a))], answer: w.en, wrong: wr.map((k) => N.W[k].en), visual: bigEn(`${a.toUpperCase()} ${a}`), sigKey: a, hint: `${a} 的代表字是 ${w.en}（${w.zh}）。` });
        return choice({ skill: 'letterPic', big: 'pic', prompt: `哪一張圖的英文是 ${a} 開頭？`, speak: [zh('哪一張圖的英文是這個字母開頭？'), en(letterSay(a))], answer: w.k, wrong: wr, visual: bigEn(`${a.toUpperCase()} ${a}`), sigKey: a, hint: `${a} 的代表字是 ${w.en}（${w.zh}）。` });
      }
      if (tier === 2) {
        const w = P(sndWords), a = first(w);
        const r = Math.random();
        if (r < 0.35 || (r < 0.65 && !audio())) return choice({ skill: 'picFirst2', big: 'en', prompt: '看圖想一想，這個英文字開頭的字母是哪一個？', speak: '看圖想一想，這個英文字開頭的字母是哪一個？', answer: a, wrong: firstOpts(a), visual: picBig(w.k), sigKey: w.k, hint: `這是 ${w.en}（${w.zh}），開頭是 ${a}。` });
        if (r < 0.65) return choice({ skill: 'listenFirst2', big: 'en', prompt: '聽單字，它開頭的字母是哪一個？', speak: [zh('聽單字，它開頭的字母是哪一個？'), en(w.en)], answer: a, wrong: firstOpts(a), visual: sayBtn(w.en), sigKey: w.k, hint: `${w.en}（${w.zh}）開頭是 ${a}。` });
        // 開頭音一樣
        const same = sndWords.filter((x) => first(x) === a && x !== w);
        if (!same.length) return this.gen(2);
        const ans = P(same), wr = others(sndWords.filter((x) => first(x) !== a && !ckBan(a).includes(first(x))), null, 3);
        return choice({ skill: 'sameStart', big: 'pic', prompt: `哪一個字開頭的音和 ${w.en} 一樣？`, speak: [zh('哪一個字開頭的音，和這個字一樣？'), en(w.en)], answer: ans.k, wrong: wr.map((x) => x.k), visual: `<div class="en-visual">${N.pic(w.k, 'big')}${bigEn(w.en)}</div>`, sigKey: w.k, hint: `${w.en} 和 ${ans.en} 都是 ${a} 開頭。` });
      }
      // 挑戰
      if (Math.random() < 0.6) {
        const groups = {}; sndWords.forEach((x) => (groups[first(x)] = groups[first(x)] || []).push(x));
        const a = P(Object.keys(groups).filter((k) => groups[k].length >= 3)), three = S(groups[a]).slice(0, 3);
        const odd = P(sndWords.filter((x) => first(x) !== a && !ckBan(a).includes(first(x))));
        return choice({ skill: 'oddStart', big: 'pic', prompt: '哪一個字開頭的音和別人不一樣？', speak: [zh('哪一個字開頭的音和別人不一樣？')].concat(S(three.concat(odd)).map((x) => en(x.en))), answer: odd.k, wrong: three.map((x) => x.k), sigKey: three.map((x) => x.k).sort().join(','), hint: `${three.map((x) => x.en).join('、')} 都是 ${a} 開頭，${odd.en} 是 ${first(odd)} 開頭。` });
      }
      const w1 = P(sndWords), sameIt = Math.random() < 0.5;
      const pool = sndWords.filter((x) => x !== w1 && (sameIt ? first(x) === first(w1) : first(x) !== first(w1) && !ckBan(first(w1)).includes(first(x))));
      if (!pool.length) return this.gen(3);
      const w2 = P(pool), ans = sameIt ? '一樣' : '不一樣';
      if (!audio()) return choice({ skill: 'twoPics', prompt: '這兩個英文字，開頭的音一樣嗎？', speak: '這兩個英文字，開頭的音一樣嗎？', answer: ans, wrong: [sameIt ? '不一樣' : '一樣'], visual: `<div class="en-visual">${N.pic(w1.k)}${bigEn(w1.en)}${N.pic(w2.k)}${bigEn(w2.en)}</div>`, sigKey: `${w1.k},${w2.k}`, hint: `${w1.en} 是 ${first(w1)} 開頭，${w2.en} 是 ${first(w2)} 開頭。` });
      return choice({ skill: 'listenTwo', prompt: '聽兩個字，它們開頭的音一樣嗎？', speak: [zh('聽兩個字，它們開頭的音一樣嗎？'), en(`${w1.en}, ${w2.en}`)], answer: ans, wrong: [sameIt ? '不一樣' : '一樣'], visual: sayBtn(`${w1.en}, ${w2.en}`), sigKey: `${w1.k},${w2.k}`, hint: `${w1.en} 是 ${first(w1)} 開頭，${w2.en} 是 ${first(w2)} 開頭。` });
    },
  };

  // ---------- 4. 字詞 ----------
  const vocab = words(() => true);
  // 圖長得很像、小朋友可能叫成另一個字的，不放在同一題
  const CLASH = [['toy', 'bear'], ['cup', 'milk'], ['dad', 'grandpa'], ['mom', 'grandma'], ['brother', 'baby'], ['eye', 'look']];
  const clashOf = (w) => CLASH.filter((c) => c.includes(w.k)).flat().filter((k) => k !== w.k).map((k) => N.W[k]).filter(Boolean);
  const vOthers = (pool, w, n) => others(pool, w, n, clashOf(w));
  const picOpts = (w, n = 3) => vOthers(vocab.filter((x) => x.cat !== 'color' || w.cat === 'color'), w, n).map((x) => x.k);
  const CAT_NAME = { animal: '動物', food: '食物', color: '顏色', number: '數字', family: '家人', body: '身體的部位' };
  T.enWord = {
    name: '單字', code: 'Ac-I-2、1-I-3、3-I-2',
    gen(tier) {
      const w = P(vocab);
      if (tier === 1) {
        const r = Math.random();
        if (r < 0.45) return choice({ skill: 'picToWord', big: 'en', prompt: '看圖，選出它的英文。', speak: [zh('看圖，選出它的英文。')], answer: w.en, wrong: vOthers(vocab, w, 3).map((x) => x.en), visual: picBig(w.k), sigKey: w.k, hint: `這是${w.zh}，英文是 ${w.en}。` });
        if (r < 0.7 || !audio()) return choice({ skill: 'readPic', big: 'pic', prompt: '讀一讀，選出對的圖。', speak: [zh('讀一讀，選出對的圖。'), en(w.en)], answer: w.k, wrong: picOpts(w), visual: bigEn(w.en), sigKey: w.k, hint: `${w.en} 是${w.zh}。` });
        return choice({ skill: 'listenPic', big: 'pic', prompt: '聽英文，選出對的圖。', speak: [zh('聽英文，選出對的圖。'), en(w.en)], answer: w.k, wrong: picOpts(w), visual: sayBtn(w.en), sigKey: w.k, hint: `${w.en} 是${w.zh}。` });
      }
      if (tier === 2) {
        const r = Math.random();
        if (r < 0.34) return choice({ skill: 'wordToPic', big: 'pic', prompt: '讀一讀，選出對的圖。', speak: [zh('讀一讀，選出對的圖。'), en(w.en)], answer: w.k, wrong: picOpts(w), visual: bigEn(w.en), sigKey: w.k, hint: `${w.en} 是${w.zh}。` });
        if (r < 0.67) return choice({ skill: 'wordToZh', prompt: '這個英文是什麼意思？', speak: [zh('這個英文是什麼意思？'), en(w.en)], answer: w.zh, wrong: vOthers(vocab, w, 3).map((x) => x.zh), visual: bigEn(w.en), sigKey: w.k, hint: `${w.en} 是${w.zh}。` });
        return choice({ skill: 'zhToWord', big: 'en', prompt: `「${w.zh}」的英文是哪一個？`, speak: `${w.zh}的英文是哪一個？`, answer: w.en, wrong: vOthers(vocab, w, 3).map((x) => x.en), sigKey: w.k, hint: `${w.zh}的英文是 ${w.en}。` });
      }
      // 挑戰
      const r = Math.random();
      if (r < 0.34) {
        const nums = words((x) => x.cat === 'number'), n = P(nums), thing = P(words((x) => ['animal', 'food', 'toy'].includes(x.cat) && x.muse));
        return choice({ skill: 'count', big: 'en', prompt: '數一數，有幾個？選出英文。', speak: '數一數，有幾個？選出英文。', answer: n.en, wrong: others(nums, n, 3).map((x) => x.en), visual: `<div class="en-count">${Array(N.NUM[n.k]).fill(N.pic(thing.k, 'small')).join('')}</div>`, sigKey: `${n.k}|${thing.k}`, hint: `有 ${N.NUM[n.k]} 個，英文是 ${n.en}。` });
      }
      if (r < 0.5) {
        const cs = words((x) => x.cat === 'color'), c = P(cs);
        return choice({ skill: 'color', big: 'en', prompt: '這是什麼顏色？', speak: '這是什麼顏色？', answer: c.en, wrong: others(cs, c, 3).map((x) => x.en), visual: picBig(c.k), sigKey: c.k, hint: `這是${c.zh}，英文是 ${c.en}。` });
      }
      const cat = P(Object.keys(CAT_NAME)), inC = S(words((x) => x.cat === cat)).slice(0, 3);
      const odd = P(words((x) => x.cat !== cat && CAT_NAME[x.cat]));
      return choice({ skill: 'oddWord', big: 'en', prompt: `哪一個不是${CAT_NAME[cat]}？`, speak: `哪一個不是${CAT_NAME[cat]}？`, answer: odd.en, wrong: inC.map((x) => x.en), sigKey: inC.map((x) => x.k).sort().join(','), hint: `${inC.map((x) => `${x.en}（${x.zh}）`).join('、')}都是${CAT_NAME[cat]}，${odd.en} 是${odd.zh}。` });
    },
  };

  // ---------- 5. 招呼與教室用語、節日 ----------
  const PH = N.PHRASES, say = PH.filter((p) => p.kind !== 'fest');
  const ACT = PH.filter((p) => p.kind === 'act'), FEST = PH.filter((p) => p.kind === 'fest');
  // 意思相近、在同一個情境也說得通的句子，不當成錯的選項
  // 麻糬校對加上：hello／goodmorning／nicetomeet 不配 How are you?，merry 不配 Hi!／Hello!，OK. 和 That's OK. 互相不當錯的選項，thankyou 不配「老師稱讚你答對了」
  const ALSO = { hello: ['hi', 'goodmorning', 'goodafternoon', 'howareyou'], hi: ['hello', 'goodmorning', 'goodafternoon'], goodmorning: ['hello', 'hi', 'howareyou'], goodafternoon: ['hello', 'hi'],
    goodbye: ['bye', 'seeyou'], bye: ['goodbye', 'seeyou'], seeyou: ['goodbye', 'bye'], nicetomeet: ['hello', 'hi', 'nicetoo', 'howareyou'], nicetoo: ['nicetomeet'],
    bequiet: ['listen'], listen: ['bequiet', 'look'], look: ['listen'], welcome: ['thatsok'], thatsok: ['welcome', 'ok'], fine: ['ok'], ok: ['fine', 'goodjob', 'thatsok'], goodjob: ['ok'],
    merry: ['hi', 'hello'], thankyou: ['goodjob'] };
  const alsoP = (k) => (ALSO[k] || []).map((x) => N.P[x]);
  T.enTalk = {
    name: '招呼與教室用語', code: 'Ac-I-1、1-I-4、1-I-5、C-I-1、C-I-2',
    gen(tier) {
      if (tier === 1) {
        const r = Math.random();
        if (r < 0.45) {
          const p = P(say);
          if (audio()) return choice({ skill: 'listenMean', prompt: '聽一聽，這句話是什麼意思？', speak: [zh('聽一聽，這句話是什麼意思？'), en(p.en)], answer: p.zh, wrong: others(say, p, 3, alsoP(p.k)).map((x) => x.zh), visual: sayBtn(p.en), sigKey: p.k, hint: `${p.en} 是「${p.zh}」。` });
          return choice({ skill: 'readMean', prompt: '這句話是什麼意思？', speak: [zh('這句話是什麼意思？'), en(p.en)], answer: p.zh, wrong: others(say, p, 3, alsoP(p.k)).map((x) => x.zh), visual: bigEn(p.en), sigKey: p.k, hint: `${p.en} 是「${p.zh}」。` });
        }
        if (r < 0.65) {
          const p = P(ACT);
          return choice({ skill: 'actPic', big: 'pic', prompt: audio() ? '聽老師說，要做哪一個動作？' : '老師這樣說，要做哪一個動作？', speak: [zh('老師這樣說，要做哪一個動作？'), en(p.en)], answer: p.k, wrong: others(ACT, p, 3).map((x) => x.k), visual: audio() ? sayBtn(p.en) : bigEn(p.en), sigKey: p.k, hint: `${p.en} 是「${p.zh}」。` });
        }
        if (r < 0.8) {
          const p = P(FEST);
          return choice({ skill: 'festPic', big: 'en', prompt: '看圖，這是什麼節日？', speak: '看圖，這是什麼節日？', answer: p.en, wrong: others(FEST, p, 3).map((x) => x.en), visual: picBig(p.k), sigKey: p.k, hint: `這是${p.zh}，英文是 ${p.en}。` });
        }
        const [sit, k] = P(N.SITUATIONS.filter(([, x]) => N.P[x].kind === 'greet' && ['goodmorning', 'goodafternoon', 'goodbye', 'bye', 'hello'].includes(x)));
        const p = N.P[k], pool = ['goodmorning', 'goodafternoon', 'goodbye', 'hello', 'thankyou', 'sorry'].map((x) => N.P[x]);
        return choice({ skill: 'greetTime', big: 'en', prompt: `${sit}，要說哪一句？`, speak: `${sit}，要說哪一句？`, answer: p.en, wrong: others(pool, p, 3, alsoP(k)).map((x) => x.en), sigKey: sit, hint: `${sit}，可以說 ${p.en}（${p.zh}）` });
      }
      if (tier === 2) {
        const r = Math.random();
        if (r < 0.3) {
          const [a, b] = P(N.REPLIES), pa = N.P[a], pb = N.P[b];
          const ban = N.REPLIES.filter(([x]) => x === a).map(([, y]) => N.P[y]).concat([pa], alsoP(a), alsoP(b));
          return choice({ skill: 'reply', big: 'en', prompt: `別人說「${pa.en}」，你要怎麼回答？`, speak: [zh('別人這樣說，你要怎麼回答？'), en(pa.en)], answer: pb.en, wrong: others(say.filter((x) => x.kind === 'greet' || x.kind === 'wish'), pb, 3, ban).map((x) => x.en), sigKey: a, hint: `別人說 ${pa.en}（${pa.zh}），可以回答 ${pb.en}（${pb.zh}）` });
        }
        if (r < 0.55) {
          const p = P(say);
          return choice({ skill: 'zhToPhrase', big: 'en', prompt: `「${p.zh.replace(/（.*）/, '')}」英文怎麼說？`, speak: `${p.zh.replace(/（.*）/, '')}，英文怎麼說？`, answer: p.en, wrong: others(say, p, 3, alsoP(p.k)).map((x) => x.en), sigKey: p.k, hint: `「${p.zh}」英文是 ${p.en}` });
        }
        if (r < 0.75) {
          const p = P(say);
          return choice({ skill: 'phraseToZh', prompt: '讀一讀，這句話是什麼意思？', speak: [zh('讀一讀，這句話是什麼意思？'), en(p.en)], answer: p.zh, wrong: others(say, p, 3, alsoP(p.k)).map((x) => x.zh), visual: bigEn(p.en), sigKey: p.k, hint: `${p.en} 是「${p.zh}」。` });
        }
        const [sit, k] = P(N.SITUATIONS), p = N.P[k], ask = p.kind === 'act' ? '老師會說哪一句' : '要說哪一句'; // 老師說的話要寫明是老師說（麻糬校對）
        return choice({ skill: 'situation', big: 'en', prompt: `${sit}，${ask}？`, speak: `${sit}，${ask}？`, answer: p.en, wrong: others(say, p, 3, alsoP(k)).map((x) => x.en), sigKey: sit, hint: `${sit}，可以說 ${p.en}（${p.zh}）` });
      }
      // 挑戰
      const r = Math.random();
      if (r < 0.3) {
        const [a, b] = P(N.REPLIES), pa = N.P[a], pb = N.P[b];
        const ban = N.REPLIES.filter(([x]) => x === a).map(([, y]) => N.P[y]).concat([pa], alsoP(a), alsoP(b));
        const wrong = others(say.filter((x) => x.kind === 'greet' || x.kind === 'wish'), pb, 3, ban).map((x) => x.en);
        if (!audio()) return choice({ skill: 'readReply', big: 'en', prompt: '讀一讀別人說的話，你要怎麼回答？', speak: [zh('讀一讀別人說的話，你要怎麼回答？'), en(pa.en)], answer: pb.en, wrong, visual: bigEn(pa.en), sigKey: a, hint: `別人說 ${pa.en}（${pa.zh}），可以回答 ${pb.en}` });
        return choice({ skill: 'listenReply', big: 'en', prompt: '聽別人說的話，你要怎麼回答？', speak: [zh('聽別人說的話，你要怎麼回答？'), en(pa.en)], answer: pb.en, wrong, visual: sayBtn(pa.en), sigKey: a, hint: `聽到 ${pa.en}（${pa.zh}），可以回答 ${pb.en}` });
      }
      if (r < 0.5) {
        const wish = PH.filter((p) => p.kind === 'wish'), p = P(wish);
        const scene = { birthday: '生日蛋糕上點好蠟燭了', merry: '聖誕節到了', happynew: '新年到了，大家放煙火', trick: '萬聖節晚上去敲門要糖果' }[p.k];
        return choice({ skill: 'festWish', big: 'en', prompt: `${scene}，要說哪一句？`, speak: `${scene}，要說哪一句？`, answer: p.en, wrong: others(wish, p, 3).map((x) => x.en), visual: picBig(p.k), sigKey: p.k, hint: `${scene}，要說 ${p.en}（${p.zh}）` });
      }
      if (r < 0.75) {
        const [sit, k] = P(N.SITUATIONS), p = N.P[k];
        const wr = others(N.SITUATIONS.filter(([, x]) => x !== k && !(ALSO[k] || []).includes(x)), null, 3).map(([s]) => s);
        if (!audio()) return choice({ skill: 'readWhen', prompt: '讀一讀，什麼時候會說這句話？', speak: [zh('讀一讀，什麼時候會說這句話？'), en(p.en)], answer: sit, wrong: wr, visual: bigEn(p.en), sigKey: sit, hint: `${p.en} 是「${p.zh}」，${sit}的時候說。` });
        return choice({ skill: 'whenSay', prompt: '聽一聽，什麼時候會說這句話？', speak: [zh('聽一聽，什麼時候會說這句話？'), en(p.en)], answer: sit, wrong: wr, visual: sayBtn(p.en), sigKey: sit, hint: `${p.en} 是「${p.zh}」，${sit}的時候說。` });
      }
      const p = P(PH.filter((x) => x.kind !== 'fest' && x.en.split(' ').length >= 2));
      // 選出寫對的句子：拿掉標點、字母寫錯、少一個字
      const bad = new Set(); const ws = p.en.split(' '); let g = 0;
      while (bad.size < 3 && g++ < 40) {
        const t = Math.random();
        let x;
        if (t < 0.4) { const i = DK.rand(0, ws.length - 1), wd = ws[i], j = DK.rand(0, wd.length - 1), ch = wd[j].toLowerCase(), n = nearOf(ch); if (!n.length) continue; x = ws.map((y, k) => (k === i ? wd.slice(0, j) + P(n) + wd.slice(j + 1) : y)).join(' '); }
        else if (t < 0.7) x = S(ws).join(' ');
        else { const drop = DK.rand(0, ws.length - 1); x = ws.filter((_, k) => k !== drop).join(' '); }
        if (x !== p.en && !PH.some((q) => q.en === x)) bad.add(x); // 拿掉一個字後剛好是另一句對的話（例如 OK.），不能當錯的選項
      }
      if (bad.size < 3) return this.gen(3);
      return choice({ skill: 'rightSentence', big: 'en', prompt: `「${p.zh.replace(/（.*）/, '')}」哪一句寫對了？`, speak: `${p.zh.replace(/（.*）/, '')}，哪一句寫對了？`, answer: p.en, wrong: [...bad], sigKey: p.k, hint: `正確的是 ${p.en}` });
    },
  };

  // ---------- 6. 字母拼拼樂 ----------
  // 課綱一、二年級還不要求拼字，這裡只當挑戰：先補一個字母，最後才排字母卡拼 3～5 個字母的字。
  const SP = words((w) => w.spell);
  const blank = (s, i) => s.slice(0, i) + '_' + s.slice(i + 1);
  T.enSpell = {
    name: '字母拼拼樂', code: 'Aa-I-2、4-I-1、5-I-1',
    gen(tier) {
      // 第一級只用開頭字母照著唸的字（one、eye 這種開頭聽起來不像字母的不考補第一個字母）
      const w = tier === 1 ? P(SP.filter((x) => x.snd)) : P(SP), s = w.letters;
      if (tier === 1) {
        const a = s[0];
        if (Math.random() < 0.45) {
          const wr = new Set(); let g = 0;
          while (wr.size < 3 && g++ < 60) { const b = P([...'bcdfghjlmnprstvwy']); if (b !== a && !ckBan(a).includes(b)) wr.add(b + s.slice(1)); }
          return choice({ skill: 'firstSwap', big: 'en', prompt: '看圖、聽一聽，哪一個拼對了？', speak: [zh('看圖、聽一聽，哪一個拼對了？'), en(w.en)], answer: s, wrong: [...wr], visual: `<div class="en-visual">${N.pic(w.k, 'big')}${audio() ? sayBtn(w.en) : ''}</div>`, sigKey: w.k, hint: `${w.en}（${w.zh}）開頭是 ${a}，拼成 ${s}。` });
        }
        return choice({ skill: 'fillFirst', big: 'en', prompt: '看圖、聽一聽，補上第一個字母。', speak: [zh('看圖、聽一聽，補上第一個字母。'), en(w.en)], answer: a, wrong: others([...'abcdefghijklmnoprstuvwyz'], a, 3, ckBan(a)), visual: `<div class="en-visual">${N.pic(w.k, 'big')}${bigEn(blank(s, 0))}${audio() ? sayBtn(w.en) : ''}</div>`, sigKey: w.k, hint: `${w.en}（${w.zh}）開頭是 ${a}。` });
      }
      if (tier === 2) {
        const last = Math.random() < 0.4, i = last ? s.length - 1 : DK.rand(1, s.length - 2), a = s[i], near = nearOf(a);
        const okW = (x) => x !== a && !N.W[blank(s, i).replace('_', x)];
        const wr = [...new Set(S(near).concat(S([...'abcdefghijklmnopqrstuvwxyz'])))].filter(okW).slice(0, 3);
        return choice({ skill: last ? 'fillLast' : 'fillMid', big: 'en', prompt: last ? '看圖，最後一個字母是哪一個？' : '看圖，空格裡是哪一個字母？', speak: [zh('看圖，空格裡是哪一個字母？'), en(w.en)], answer: a, wrong: wr, visual: `<div class="en-visual">${N.pic(w.k, 'big')}${bigEn(blank(s, i))}${audio() ? sayBtn(w.en) : ''}</div>`, sigKey: `${w.k}|${i}`, hint: `${w.en}（${w.zh}）拼成 ${s.split('').join(' ')}。` });
      }
      if (Math.random() < 0.55) {
        const ws = SP.filter((x) => x.letters.length >= 3 && x.letters.length <= 5), x = P(ws), t = x.letters;
        let tiles = S([...t]); let g = 0; while (tiles.join('') === t && g++ < 10) tiles = S([...t]);
        return { type: 'order', skill: 'spellTiles', prompt: '看圖，把字母卡排成這個英文字。', speak: [zh('看圖，把字母卡排成這個英文字。'), en(x.en)], answer: t, tiles, visual: `<div class="en-visual">${N.pic(x.k, 'big')}${audio() ? sayBtn(x.en) : ''}</div>`, sigKey: x.k, hint: `${x.en}（${x.zh}）拼成 ${t.split('').join(' ')}。` };
      }
      const ws = words((x) => x.letters.length >= 3 && x.letters === x.en && x.cat !== 'number'), x = P(ws), t = x.letters;
      const bad = new Set(); let g = 0;
      while (bad.size < 3 && g++ < 60) {
        const k = Math.random(); let y;
        if (k < 0.45) { const i = DK.rand(0, t.length - 2); y = t.slice(0, i) + t[i + 1] + t[i] + t.slice(i + 2); }
        else if (k < 0.8) { const i = DK.rand(0, t.length - 1), n = nearOf(t[i]); y = t.slice(0, i) + (n.length ? P(n) : P([...'aeiou'])) + t.slice(i + 1); }
        else { const i = DK.rand(0, t.length - 1); y = t.slice(0, i) + t.slice(i + 1); }
        if (y !== t && !N.W[y]) bad.add(y);
      }
      return choice({ skill: 'rightSpell', big: 'en', prompt: '看圖，哪一個拼對了？', speak: [zh('看圖，哪一個拼對了？'), en(x.en)], answer: t, wrong: [...bad].slice(0, 3), visual: picBig(x.k), sigKey: x.k, hint: `${x.zh}的英文拼成 ${t}。` });
    },
  };

  // ---------- 對外介面 ----------
  const make = (topic, tier) => {
    const q = T[topic].gen(DK.clamp(tier, 1, 3));
    delete q.wrong;
    q.topic = topic; q.tier = tier; q.element = 'english'; q.id = DK.uid();
    if (q.type === 'choice') q.answer = String(q.answer);
    q.sig = `${topic}|${q.skill}|${q.sigKey}|${q.answer}`;
    delete q.sigKey;
    q.skill = q.skill || 'main';
    return q;
  };
  DK.QB = DK.QB || {};
  DK.QB.english = { topics: T, make, grade: 2, subject: 'english' };
})(window.DK);
