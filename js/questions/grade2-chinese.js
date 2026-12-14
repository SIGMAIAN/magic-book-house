// 二年級上學期國語題庫（題目產生器）
// 對照 108 課綱第一學習階段國語文「學習內容」，不分出版社。資料在 grade2-chinese-data.js（DK.ZH）。
// 每個主題分三級：1 基礎、2 熟練、3 挑戰。回傳格式和數學題一樣，另外多了三種答題方式：
//   type:'order' 排句子（tiles 詞卡、answers 可以接受的整句、slot 句尾標點）
//   type:'build' 拖部首組字（base 原來的字、parts 部首、made 部首→組成的字）
//   choice 加上 big:'hz'|'zy' 大字選項（國字或注音）
// 「唸題目」(speak) 只唸題目要做什麼；注音題絕不唸出要考的字，免得聽到就知道答案。
(function (DK) {
  const Z = DK.ZH, P = DK.pick, S = DK.shuffle, E = DK.esc;
  const sp = (a) => a.split('|');
  const opts = (s) => s.split(' ');
  const blankSpeak = (s) => s.replace(/（　）/g, '空格');
  // 先唸句子再唸要做什麼：句尾標點拿掉，免得唸成「。，」
  const sentSpeak = (s, tail) => blankSpeak(s).replace(/[。！？]+$/, '') + '。' + tail;
  const hz = (c) => `<div class="hz-big">${E(c)}</div>`;
  const zy = (z) => `<div class="zy-big">${E(z)}</div>`;
  const big = (s) => `<div class="word-big">${E(s)}</div>`;
  const wordU = (w, i) => `<div class="word-big">${[...w].map((c, k) => (k === i ? `<u>${E(c)}</u>` : E(c))).join('')}</div>`;
  const choice = (o) => Object.assign({ type: 'choice' }, o, { options: S([String(o.answer)].concat(o.wrong)) }, { wrong: undefined });

  // ---------- 字表 ----------
  const readings = (c) => (Z.CH[c] ? Z.CH[c][0].split('/') : []);
  const radOf = (c) => Z.CH[c][1];
  const strokes = (c) => Z.CH[c][2];
  const LIST = [...Z.list];
  // 只有一種讀音、不是輕聲的字，才拿來考「這個字怎麼唸」（「一」「不」會變調，不考）
  const SINGLE = LIST.filter((c) => readings(c).length === 1 && !readings(c)[0].startsWith('˙') && c !== '一' && c !== '不');
  const TONES = ['ˊ', 'ˇ', 'ˋ'];
  const toneOf = (z) => (z.startsWith('˙') ? 0 : TONES.indexOf(z.slice(-1)) + 2 || 1);
  const bare = (z) => z.replace(/^˙/, '').replace(/[ˊˇˋ]$/, '');
  const withTone = (b, t) => (t === 1 ? b : b + TONES[t - 2]);
  const INIT = 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ';
  const initOf = (z) => (INIT.includes(bare(z)[0]) ? bare(z)[0] : '');
  const finalOf = (z) => bare(z).replace(initOf(z), '');
  const TONE_NAME = ['輕聲', '一聲', '二聲', '三聲', '四聲'];

  // 跟答案的注音很像、但不一樣的注音（換聲調、同聲母、同韻母）
  const nearZy = (ans, n) => {
    const out = new Set();
    const t = toneOf(ans);
    S([1, 2, 3, 4].filter((k) => k !== t)).slice(0, 1).forEach((k) => out.add(withTone(bare(ans), k)));
    const pool = S(SINGLE.map((c) => readings(c)[0]).filter((z) => z !== ans && (initOf(z) === initOf(ans) || finalOf(z) === finalOf(ans))));
    for (const z of pool) { if (out.size >= n) break; out.add(z); }
    for (const z of S(SINGLE.map((c) => readings(c)[0]))) { if (out.size >= n) break; if (z !== ans) out.add(z); }
    out.delete(ans);
    return [...out].slice(0, n);
  };
  // 讀音不同的字（任何一個讀音都不能跟答案一樣）
  const otherChars = (c, z, n) => {
    const like = S(LIST.filter((x) => x !== c && !readings(x).includes(z) && (initOf(readings(x)[0]) === initOf(z) || finalOf(readings(x)[0]) === finalOf(z) || radOf(x) === radOf(c))));
    const rest = S(LIST.filter((x) => x !== c && !readings(x).includes(z)));
    return [...new Set(like.concat(rest))].slice(0, n);
  };

  // ---------- 部首 ----------
  const RAD = Z.rad.map((s) => { const [c, shown] = sp(s); return { c, shown }; });
  const radLabel = (shown) => { const i = Z.radInfo[shown]; return i[0] === shown ? shown : `${shown}（${i[0]}）`; };
  const nearGroup = (shown) => new Set([shown].concat(...Z.radNear.filter((g) => g.includes(shown))));
  const radOk = (a, b) => !nearGroup(a).has(b) && Z.radInfo[a][0] !== Z.radInfo[b][0] && Z.radInfo[a][2] !== Z.radInfo[b][2];

  // ---------- 主題 ----------
  const T = {};

  T.zhZhuyin = {
    name: '注音', code: 'Aa-Ⅰ-1～5、Ab-Ⅰ-1',
    gen(tier) {
      if (tier === 1) {
        const c = P(SINGLE), z = readings(c)[0];
        if (Math.random() < 0.45) {
          const t = toneOf(z);
          return choice({ skill: 'tone', prompt: `「${c}」這個字是第幾聲？`, speak: '看大大的字，這個字是第幾聲？', answer: TONE_NAME[t], wrong: TONE_NAME.slice(1).filter((n) => n !== TONE_NAME[t]), visual: hz(c), hint: `「${c}」的注音是 ${z}。沒有標調號是一聲，ˊ是二聲，ˇ是三聲，ˋ是四聲。` });
        }
        return choice({ skill: 'charZy', prompt: `「${c}」的注音是哪一個？`, speak: '看大大的字，選出它的注音。', answer: z, wrong: nearZy(z, 3), big: 'zy', visual: hz(c), hint: `「${c}」唸 ${z}。先唸聲母，再唸韻母，最後注意聲調。` });
      }
      if (tier === 2) {
        if (Math.random() < 0.6) {
          const c = P(SINGLE.filter((x) => !'看注音選出正確的字'.includes(x))), z = readings(c)[0];
          return choice({ skill: 'zyChar', prompt: '看注音，選出正確的字。', speak: '看注音，選出正確的字。', answer: c, wrong: otherChars(c, z, 3), big: 'hz', visual: zy(z), hint: `${z} 是「${c}」。` });
        }
        const w = P(Z.words), z = Z.wordZy[w];
        const wrong = S(Z.words.filter((x) => x !== w && Z.wordZy[x] !== z)).slice(0, 3);
        return choice({ skill: 'zyWord', prompt: '看注音，選出正確的語詞。', speak: '看注音，選出正確的語詞。', answer: w, wrong, big: 'hz', visual: zy(z), hint: `${z} 是「${w}」。` });
      }
      const [w, iS, z] = sp(P(Z.poly)), i = +iS, c = w[i];
      const wrong = readings(c).filter((r) => r !== z);
      nearZy(z, 3).forEach((r) => { if (wrong.length < 3 && !wrong.includes(r) && r !== z) wrong.push(r); });
      return choice({ skill: 'poly', prompt: `「${w}」的「${c}」，注音是哪一個？`, speak: '這個語詞裡畫線的字，要怎麼唸？', answer: z, wrong: wrong.slice(0, 3), big: 'zy', visual: wordU(w, i), hint: `「${c}」有不只一種唸法，在「${w}」裡唸 ${z}。` });
    },
  };

  T.zhHanzi = {
    name: '認字', code: 'Ab-Ⅰ-1、Ab-Ⅰ-2',
    gen(tier) {
      if (tier === 1) {
        const [w, a, ds] = sp(P(Z.wordFill));
        return choice({ skill: 'wordFill', prompt: `選出正確的字，組成語詞：${w}`, speak: '選出正確的字，組成語詞。', answer: a, wrong: opts(ds), big: 'hz', visual: big(w), hint: `是「${w.replace('（　）', a)}」。這幾個字長得很像，看清楚旁邊的部首。` });
      }
      if (tier === 2) {
        const [s, a, ds] = sp(P(Z.sentFill));
        return choice({ skill: 'sentFill', prompt: `選出正確的字：${s}`, speak: sentSpeak(s, '選出正確的字。'), answer: a, wrong: opts(ds), big: 'hz', hint: `「${s.replace('（　）', a)}」想想句子的意思，再看字的部首。` });
      }
      const [s, w, c] = sp(P(Z.wrong));
      const others = S([...new Set([...s].filter((x) => /[㐀-鿿]/.test(x) && x !== w))]).slice(0, 3);
      return choice({ skill: 'wrongChar', prompt: '句子裡有一個字寫錯了，是哪一個？', speak: '句子裡有一個字寫錯了，是哪一個？', answer: w, wrong: others, big: 'hz', visual: big(s), hint: `「${w}」寫錯了，應該是「${c}」：${s.replace(w, c)}` });
    },
  };

  T.zhRadical = {
    name: '部首', code: 'Ab-Ⅰ-3、Ab-Ⅰ-4',
    gen(tier) {
      if (tier === 1) {
        const { c, shown } = P(RAD);
        const wrong = S(Object.keys(Z.radInfo).filter((k) => Z.radInfo[k][0] !== Z.radInfo[shown][0])).slice(0, 3).map(radLabel);
        return choice({ skill: 'radOf', prompt: `「${c}」的部首是哪一個？`, speak: '看大大的字，選出它的部首。', answer: radLabel(shown), wrong, big: 'hz', visual: hz(c), hint: `「${c}」的部首是「${Z.radInfo[shown][0]}」部${Z.radInfo[shown][0] === shown ? '' : `，寫在字裡變成「${shown}」`}（${Z.radInfo[shown][1]}）。` });
      }
      if (tier === 2) {
        const usable = RAD.filter((r) => !Z.radMeaningSkip.includes(r.c));
        if (Math.random() < 0.5) {
          const keys = [...new Set(usable.map((r) => r.shown))], k = P(keys), mean = Z.radInfo[k][2];
          const wrong = [...new Set(S(Object.keys(Z.radInfo).filter((o) => radOk(k, o))).map((o) => Z.radInfo[o][2]))].slice(0, 3);
          return choice({ skill: 'radMeaning', prompt: `部首是「${radLabel(k)}」的字，大多和什麼有關？`, speak: '這個部首的字，大多和什麼有關？', answer: mean, wrong, visual: hz(k), hint: `像「${usable.filter((r) => r.shown === k).map((r) => r.c).slice(0, 3).join('、')}」，部首是「${radLabel(k)}」，大多和${mean}有關。` });
        }
        const r = P(usable), mean = Z.radInfo[r.shown][2];
        const wrong = S(usable.filter((o) => radOk(r.shown, o.shown))).map((o) => o.c).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
        return choice({ skill: 'radPick', prompt: `哪一個字的部首和「${mean}」有關？`, speak: `哪一個字的部首，和${mean}有關？`, answer: r.c, wrong, big: 'hz', hint: `「${r.c}」的部首是「${radLabel(r.shown)}」，和${mean}有關。` });
      }
      const [base, partsS, sentsS] = P(Z.build);
      const pairs = opts(partsS).map((p) => p.split('=')), sents = sp(sentsS);
      const k = DK.rand(0, pairs.length - 1), [part, target] = pairs[k], s = sents[k];
      const made = {}; pairs.forEach(([p, m]) => { made[p] = m; });
      return { type: 'build', skill: 'build', prompt: `「${base}」要加上哪個部首，才能填進句子？`, speak: sentSpeak(s, `要幫「${base}」加上哪個部首？`), answer: target, base, parts: S(pairs.map((x) => x[0])), made, visual: big(s), hint: `「${base}」加上「${part}」變成「${target}」：${s.replace('（　）', target)}` };
    },
  };

  T.zhStroke = {
    name: '筆畫', code: 'Ab-Ⅰ-3',
    gen(tier) {
      if (tier === 1) {
        const c = P(LIST.filter((x) => strokes(x) >= 2 && strokes(x) <= 9));
        return { type: 'num', skill: 'count', prompt: `「${c}」這個字一共有幾畫？`, speak: '看大大的字，一共有幾畫？', answer: strokes(c), unit: '畫', visual: hz(c), hint: `「${c}」有 ${strokes(c)} 畫。拿手指照筆順寫寫看，一筆一筆數。` };
      }
      if (tier === 2) {
        if (Math.random() < 0.5) {
          const c = P(LIST.filter((x) => strokes(x) >= 10 && strokes(x) <= 15));
          return { type: 'num', skill: 'count', prompt: `「${c}」這個字一共有幾畫？`, speak: '看大大的字，一共有幾畫？', answer: strokes(c), unit: '畫', visual: hz(c), hint: `「${c}」有 ${strokes(c)} 畫。可以先數部首有幾畫，再數另一邊。` };
        }
        const picked = [], used = new Set();
        for (const c of S(LIST.filter((x) => !'哪一個字的筆畫最多'.includes(x)))) { if (picked.length >= 4) break; if (!used.has(strokes(c))) { used.add(strokes(c)); picked.push(c); } }
        const ans = picked.reduce((a, b) => (strokes(b) > strokes(a) ? b : a));
        return choice({ skill: 'most', prompt: '哪一個字的筆畫最多？', speak: '哪一個字的筆畫最多？', answer: ans, wrong: picked.filter((x) => x !== ans), big: 'hz', hint: picked.map((x) => `${x} ${strokes(x)} 畫`).join('、') + '。' });
      }
      const kind = P(Object.keys(Z.shape)), c = P(Z.shape[kind]);
      const label = { 左右: '左右結構', 上下: '上下結構', 包圍: '包圍結構' };
      const how = { 左右: '左邊一個部分、右邊一個部分', 上下: '上面一個部分、下面一個部分', 包圍: '外面的部分把裡面包起來' };
      return choice({ skill: 'shape', prompt: `「${c}」是怎麼組合起來的？`, speak: '看大大的字，它是怎麼組合起來的？', answer: label[kind], wrong: Object.keys(label).filter((x) => x !== kind).map((x) => label[x]), visual: hz(c), hint: `「${c}」是${how[kind]}，所以是${label[kind]}。` });
    },
  };

  const ANTI = Z.anti1.map((s) => { const [a, b] = sp(s); return [a, opts(b)]; });
  const antiOf = (ch) => { const set = new Set(); ANTI.forEach(([a, bs]) => { if (a === ch) bs.forEach((b) => set.add(b)); if (bs.includes(ch)) set.add(a); }); return set; };
  const ANTI_POOL = [...new Set(ANTI.flatMap(([a, bs]) => [a].concat(bs)))];

  T.zhWords = {
    name: '語詞', code: 'Ab-Ⅰ-5、Ab-Ⅰ-6',
    gen(tier) {
      if (tier === 1) {
        if (Math.random() < 0.55) {
          const [s, a, ds] = sp(P(Z.measure));
          return choice({ skill: 'measure', prompt: `（　）裡要填哪一個量詞？　${s}`, speak: sentSpeak(s, '要填哪一個量詞？'), answer: a, wrong: opts(ds), big: 'hz', visual: big(s), hint: `是「${s.replace('（　）', a)}」。` });
        }
        const q = P(ANTI_POOL), ok = antiOf(q), a = P([...ok]);
        const wrong = S(ANTI_POOL.filter((x) => x !== q && !ok.has(x))).slice(0, 3);
        return choice({ skill: 'anti1', prompt: `「${q}」的相反是哪一個字？`, speak: '這個字的相反，是哪一個字？', answer: a, wrong, big: 'hz', visual: hz(q), hint: `「${q}」和「${[...ok].join('」、「')}」意思相反。` });
      }
      if (tier === 2) {
        const [s, a, ds] = sp(P(Z.fill));
        return choice({ skill: 'fill', prompt: `選出最適合的語詞：${s}`, speak: sentSpeak(s, '選出最適合的語詞。'), answer: a, wrong: opts(ds), hint: `「${s.replace('（　）', a)}」讀讀看，意思最通順。` });
      }
      if (Math.random() < 0.55) {
        const [w, a, ds] = sp(P(Z.anti2));
        return choice({ skill: 'anti2', prompt: `「${w}」的相反詞是哪一個？`, speak: `${w}的相反詞是哪一個？`, answer: a, wrong: opts(ds), hint: `「${w}」和「${a}」意思相反。` });
      }
      const [w, a, ds] = sp(P(Z.syn));
      return choice({ skill: 'syn', prompt: `哪一個語詞和「${w}」的意思差不多？`, speak: `哪一個語詞，和${w}的意思差不多？`, answer: a, wrong: opts(ds), hint: `「${w}」和「${a}」意思差不多。` });
    },
  };

  T.zhSentence = {
    name: '句子', code: 'Ac-Ⅰ-1、Ac-Ⅰ-2、Ac-Ⅰ-3',
    gen(tier) {
      if (tier === 1) {
        if (Math.random() < 0.7) {
          const [s, a] = sp(P(Z.endMark));
          const why = { '？': '這句話在問問題，用問號「？」', '！': '這句話有很強的心情（驚訝、高興、著急），用驚嘆號「！」', '。': '這句話把一件事說完了，用句號「。」' };
          return choice({ skill: 'endMark', prompt: '句子最後要加上哪一個標點符號？', speak: s + '。句子最後要加上哪一個標點符號？', answer: a, wrong: ['。', '？', '！'].filter((x) => x !== a), big: 'hz', visual: big(s + '（　）'), hint: why[a] + '。' });
        }
        const [s, a] = sp(P(Z.midMark));
        const why = { '、': '把幾樣東西一個一個列出來，中間用頓號「、」', '，': '一句話還沒說完、要停一下，用逗號「，」' };
        return choice({ skill: 'midMark', prompt: '（　）裡要填哪一個標點符號？', speak: sentSpeak(s, '要填哪一個標點符號？'), answer: a, wrong: ['、', '，', '。'].filter((x) => x !== a), big: 'hz', visual: big(s), hint: why[a] + '。' });
      }
      if (tier === 2) {
        if (Math.random() < 0.7) {
          const [tilesS, ansS, slot] = sp(P(Z.order));
          const tiles = tilesS.split('/'), answers = ansS.split('/');
          let shown = S(tiles), guard = 0;
          while (answers.includes(shown.join('')) && guard++ < 20) shown = S(tiles);
          return { type: 'order', skill: 'order', prompt: '把詞卡排成通順的句子。', speak: '把詞卡排成通順的句子。', answer: answers[0], answers, tiles: shown, slot, hint: `可以排成「${answers.join('」或「')}${slot}」。先找「誰」，再找「做什麼」。` };
        }
        const [k, a, ...ws] = P(Z.kind);
        return choice({ skill: 'kind', prompt: k === '問' ? '哪一句是問句？' : '哪一句是感嘆句（有驚訝、高興這種很強的心情）？', speak: k === '問' ? '哪一句是問句？' : '哪一句是感嘆句？', answer: a, wrong: ws, hint: k === '問' ? '問句在問別人問題，最後用問號「？」。' : '感嘆句表示很強的心情，常有「哇、啊、好棒」，最後用驚嘆號「！」。' });
      }
      if (Math.random() < 0.65) {
        const [pat, a, ...ws] = P(Z.pattern);
        return choice({ skill: 'pattern', prompt: `哪一句的「${pat}」用對了？`, speak: `哪一句的${pat.replace(/……/g, '，')}用對了？`, answer: a, wrong: ws, hint: `「${a}」意思通順，前後也接得上。` });
      }
      const [s, a, ...ws] = P(Z.toQ);
      return choice({ skill: 'toQ', prompt: `把「${s}」改成問句，哪一個對？`, speak: `把${s}改成問句，哪一個對？`, answer: a, wrong: ws, hint: '在句子後面加上「嗎」，再把句號換成問號「？」。' });
    },
  };

  T.zhReading = {
    name: '短文閱讀', code: 'Ad-Ⅰ-1、Ad-Ⅰ-2、Ad-Ⅰ-3',
    gen(tier) {
      const pool = Z.read.filter((r) => r[0] === tier);
      const [, text, qs] = P(pool.length ? pool : Z.read);
      const [q, a, ...ws] = P(qs);
      return choice({ prompt: q, speak: q, answer: a, wrong: ws, visual: `<div class="passage">${E(text)}</div>`, hint: '回到短文裡，找一找和題目有關的那一句，再讀一次。' });
    },
  };

  // ---------- 對外介面 ----------
  const make = (topic, tier) => {
    const t = T[topic];
    const q = t.gen(DK.clamp(tier, 1, 3));
    delete q.wrong;
    q.topic = topic; q.tier = tier; q.element = 'chinese'; q.id = DK.uid();
    if (q.type === 'choice') q.answer = String(q.answer);
    // 國語很多題目的題目文字一樣、內容放在圖示區，所以題目代號也要算進圖示和唸的內容
    q.sig = `${topic}|${q.prompt}|${q.visual || ''}|${q.speak || ''}|${q.answer}`;
    q.skill = q.skill || 'main'; // 技能小類：錯題菁英怪換題時，出同一種題型的新題
    return q;
  };
  DK.QB = DK.QB || {};
  DK.QB.chinese = { topics: T, make, grade: 2, subject: 'chinese' };
})(window.DK);
