// 二年級國語・文字之書房間（二年級上學期）
// 關卡內容對照 108 課綱國語文第一學習階段「學習內容」，不照任何一家出版社的課本。
// 墨水怪共用：每一關出的怪物（waves）直接沿用數字之書同一關，怪物難度和數學版完全一樣。
// 關卡代號用 zh-s1～zh-s8，跟數學的 s1～s8 分開存，數學進度不會被動到。
(function (DK) {
  const math = DK.MAPS['g2-math-1'];
  const W = (i) => JSON.parse(JSON.stringify(math.stages[i].waves));
  DK.MAPS['g2-zh-1'] = {
    id: 'g2-zh-1', grade: 2, subject: 'chinese', element: 'chinese', book: '文字之書', short: '國語', name: '文字之書房間', sub: '二年級國語・上學期', bg: 'map_bg_zh', glyphs: ['ㄅㄆㄇ', '字 詞'],
    // 關卡按鈕排在 map_bg_zh 畫好的紅地毯上：1～6 關沿地毯，第 7 關在門旁，錯字墨水王在發光的門裡
    nodePos: [[185, 369], [300, 336], [410, 296], [525, 316], [610, 256], [690, 192], [860, 184], [770, 72]],
    stages: [
      { id: 'zh-s1', name: '注音小徑', kind: 'td', topics: { zhZhuyin: 1 }, waves: W(0) },
      { id: 'zh-s2', name: '生字書架', kind: 'td', topics: { zhHanzi: 3, zhZhuyin: 1 }, waves: W(1) },
      { id: 'zh-s3', name: '部首魔法陣', kind: 'td', topics: { zhRadical: 3, zhHanzi: 1 }, waves: W(2) },
      { id: 'zh-s4', name: '筆畫階梯', kind: 'td', topics: { zhStroke: 3, zhRadical: 1 }, waves: W(3) },
      { id: 'zh-s5', name: '菁英怪來襲', kind: 'elite', firstReward: 'zh_crane', topics: { zhZhuyin: 1, zhHanzi: 1, zhRadical: 1, zhStroke: 1 }, eliteCount: 3, waves: W(4) },
      { id: 'zh-s6', name: '語詞花園', kind: 'td', topics: { zhWords: 4 }, waves: W(5) },
      { id: 'zh-s7', name: '句子工坊', kind: 'td', topics: { zhSentence: 3, zhWords: 2 }, waves: W(6) },
      { id: 'zh-s8', name: '錯字墨水王', kind: 'boss', firstReward: 'zh_qilin', topics: { zhZhuyin: 1, zhHanzi: 2, zhRadical: 1, zhStroke: 1, zhWords: 2, zhSentence: 2, zhReading: 3 },
        boss: { name: '錯字墨水王', art: 'boss_zh', hp: 70, weak: 'chinese', pattern: [{ atk: 7, say: '啃書頁' }, { atk: 8, say: '亂寫錯別字' }, { atk: 4, shield: 10, say: '躲進墨水池' }, { atk: 12, say: '墨水大噴射', big: true }] } },
    ],
  };
  // 地圖上方分頁的順序
  DK.MAP_ORDER = ['g2-math-1', 'g2-zh-1'];
})(window.DK);
