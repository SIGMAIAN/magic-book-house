// 題庫引擎：把校對檔（CSV）轉成的題目資料變成遊戲的題庫（二上以外的學期都用這個，mbh-v36 起正式版也用）。
// 每個題庫檔呼叫 DK.TESTBANK.add({ key, subject, grade, sem, prefix, units, rows })：
//   units：[[單元名稱, 課綱代碼], …]，第 i 個單元的主題代號是 `${prefix}_${i + 1}`
//   rows：[[單元序號, 題型, 難度, 題目, 圖示, [選項…], 答案, 解說, id], …]
// 題型：選擇、是非（選項 對/錯）、排順序（答案寫成「卡1 → 卡2 → …」）、填數字。
// 某一級沒有題目時，用最接近的一級。
(function (DK) {
  const E = DK.esc, S = DK.shuffle;
  const TB = (DK.TESTBANK = DK.TESTBANK || { banks: {} });
  const ZY = /^[ㄅ-ㄩ˙ˊˇˋ ]+$/;

  const visualOf = (subject, pic) => {
    if (!pic || pic === '-') return '';
    if (subject === 'english') {
      const m = pic.match(/^（聽力：唸出 (.+)）$/);
      if (m) return `<button type="button" class="btn en-say" data-say="${E(m[1])}">🔊 再聽一次</button>`;
      return `<div class="life-big">${E(pic)}</div>`;
    }
    if (subject === 'chinese') {
      const n = [...pic].length;
      if (n === 1) return `<div class="hz-big">${E(pic)}</div>`;
      if (n <= 8) return `<div class="word-big">${E(pic)}</div>`;
      return `<div class="passage">${E(pic)}</div>`;
    }
    return `<div class="life-big">${E(pic)}</div>`;
  };

  // 唸題目：注音題唸出來會洩漏答案，改成固定的話；空格唸成「空格」
  const speakOf = (subject, unit, prompt) => {
    if (subject === 'chinese' && /注音/.test(unit) && /注音是/.test(prompt)) return '看題目的字，選出正確的注音。';
    return prompt.replace(/（　）/g, '空格');
  };

  const bigOf = (subject, opts) => {
    if (subject !== 'chinese' || !opts.length) return undefined;
    if (opts.every((o) => ZY.test(o))) return 'zy';
    if (opts.every((o) => [...o].length <= 2)) return 'hz';
    return undefined;
  };

  const build = (subject, unit, r) => {
    const [, type, , prompt, pic, opts, answer, hint, id] = r;
    const base = { skill: type, prompt, speak: speakOf(subject, unit, prompt), visual: visualOf(subject, pic), hint: hint || `答案是「${answer}」。`, rowId: id };
    if (type === '排順序') {
      const seq = answer.split(/\s*→\s*/);
      let tiles = S(seq.slice());
      if (tiles.join('|') === seq.join('|')) tiles = seq.slice().reverse();
      return Object.assign(base, { type: 'order', answer: seq.join(''), tiles, hint: hint || `順序是：${seq.join('、')}。` });
    }
    if (type === '填數字') return Object.assign(base, { type: 'num', answer: Number(answer) });
    const list = type === '是非' ? ['對', '錯'] : S(opts.slice());
    return Object.assign(base, { type: 'choice', answer: String(answer), options: list, big: bigOf(subject, list) });
  };

  TB.add = (b) => {
    const T = {}, rowsBy = {};
    b.units.forEach(([name, code], i) => {
      const key = `${b.prefix}_${i + 1}`;
      rowsBy[key] = { 1: [], 2: [], 3: [] };
      T[key] = { name, code: code || '', subject: b.subject, unit: name };
    });
    b.rows.forEach((r) => {
      const key = `${b.prefix}_${r[0] + 1}`;
      if (!rowsBy[key] || !['選擇', '是非', '排順序', '填數字'].includes(r[1])) return;
      rowsBy[key][DK.clamp(Number(r[2]) || 1, 1, 3)].push(r);
    });
    Object.keys(T).forEach((key) => {
      const by = rowsBy[key];
      // 某一級沒有題目：先找低一級，再找高一級
      const order = { 1: [1, 2, 3], 2: [2, 1, 3], 3: [3, 2, 1] };
      T[key].size = (tier) => by[DK.clamp(tier, 1, 3)].length;
      T[key].count = by[1].length + by[2].length + by[3].length;
      T[key].pool = (tier) => { const t = order[DK.clamp(tier, 1, 3)].find((x) => by[x].length); return t ? by[t] : []; };
    });
    const make = (topic, tier) => {
      const t = T[topic], r = DK.pick(t.pool(tier));
      const q = build(b.subject, t.unit, r);
      q.topic = topic; q.tier = tier; q.element = b.subject; q.id = DK.uid();
      q.sig = `${topic}|${r[8] || q.prompt}|${q.answer}`;
      return q;
    };
    TB.banks[b.key] = { key: b.key, units: b.units, prefix: b.prefix, topics: T, rows: b.rows };
    DK.QB = DK.QB || {};
    DK.QB[b.key] = { topics: T, make, grade: b.grade, semester: b.sem, subject: b.subject, test: true };
  };
  TB.buildRow = (bankKey, r) => build(DK.QB[bankKey].subject, TB.banks[bankKey].units[r[0]][0], r); // 檢查用：把一列做成題目
  // 單元名稱 → 主題代號
  TB.topic = (bankKey, unitName) => {
    const b = TB.banks[bankKey];
    const i = b ? b.units.findIndex((u) => u[0] === unitName) : -1;
    if (i < 0) throw new Error(`題庫 ${bankKey} 沒有單元「${unitName}」`);
    return `${b.prefix}_${i + 1}`;
  };
})(window.DK);
