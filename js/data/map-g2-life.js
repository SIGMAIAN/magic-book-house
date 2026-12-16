// 二年級生活・生活之書房間（二年級上學期）
// 照國家教育研究院《生活課程課程綱要》第一學習階段（一、二年級）的學習內容，不照任何一家出版社的課本。
// 墨水怪共用：每一關出的怪物（waves）直接沿用數字之書同一關，怪物難度和數學版完全一樣。
// 關卡代號用 lf-s1～lf-s8，跟其他科目分開存，原本的進度不會被動到。
// 一開始就開放（跟國語、英語一樣）。地圖背景 map_bg_life 是毛毛畫的（2026-12-16 換上），關卡按鈕放在圖上畫好的 8 個踏點；小狐狸站在每一關按鈕左邊（魔王關站右邊）。
(function (DK) {
  const math = DK.MAPS['g2-math-1'];
  const W = (i) => JSON.parse(JSON.stringify(math.stages[i].waves));
  DK.MAPS['g2-life-1'] = {
    id: 'g2-life-1', grade: 2, subject: 'life', element: 'life', book: '生活之書', short: '生活', name: '生活之書房間', sub: '二年級生活・上學期', bg: 'map_bg_life', glyphs: ['花 草', '光 音'],
    nodePos: [[237, 407], [338, 338], [441, 379], [543, 296], [581, 412], [706, 352], [634, 240], [739, 204]],
    heroPos: [[164, 414], [265, 344], [368, 386], [470, 302], [508, 418], [633, 358], [561, 246], [793, 209]],
    stages: [
      { id: 'lf-s1', name: '健康小屋', kind: 'td', topics: { lfHealth: 1 }, waves: W(0) },
      { id: 'lf-s2', name: '安全路口', kind: 'td', topics: { lfSafe: 3, lfHealth: 1 }, waves: W(1) },
      { id: 'lf-s3', name: '四季窗台', kind: 'td', topics: { lfSeason: 3, lfSafe: 1 }, waves: W(2) },
      { id: 'lf-s4', name: '小小花園', kind: 'td', topics: { lfGarden: 3, lfSeason: 1 }, waves: W(3) },
      { id: 'lf-s5', name: '菁英怪來襲', kind: 'elite', firstReward: 'lf_ladybug', topics: { lfHealth: 1, lfSafe: 1, lfSeason: 1, lfGarden: 1 }, eliteCount: 3, waves: W(4) },
      { id: 'lf-s6', name: '光影音樂室', kind: 'td', topics: { lfLight: 3, lfGarden: 1 }, waves: W(5) },
      { id: 'lf-s7', name: '社區小鎮', kind: 'td', topics: { lfTown: 3, lfLight: 1 }, waves: W(6) },
      { id: 'lf-s8', name: '邋遢墨水王', kind: 'boss', firstReward: 'lf_deer', topics: { lfHealth: 1, lfSafe: 1, lfSeason: 2, lfGarden: 2, lfLight: 2, lfTown: 2 },
        boss: { name: '邋遢墨水王', art: 'boss_life', hp: 70, weak: 'life', pattern: [{ atk: 7, say: '亂丟垃圾' }, { atk: 8, say: '用髒手抓書頁' }, { atk: 4, shield: 10, say: '躲進泥巴坑' }, { atk: 12, say: '泥巴墨水大噴射', big: true }] } },
    ],
  };
  // 地圖上方分頁的順序（2026-12-16 加上生活之書）
  DK.MAP_ORDER = ['g2-math-1', 'g2-zh-1', 'g2-en-1', 'g2-life-1'];
})(window.DK);
