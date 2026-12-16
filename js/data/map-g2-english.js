// 二年級英語・星語之書房間（二年級上學期）
// 108 課綱英語文從三年級才開始；二年級照「新北市國小英語領域課程綱要暨補充規定」第一學習階段（一、二年級），不照任何一家出版社的課本。
// 墨水怪共用：每一關出的怪物（waves）直接沿用數字之書同一關，怪物難度和數學版完全一樣。
// 關卡代號用 en-s1～en-s8，跟數學、國語分開存，原本的進度不會被動到。
// 一開始就開放（跟國語一樣，不用先打完數學）。地圖背景是 map_bg_en（毛毛畫的星語書房，2026-12-16 換上）。
(function (DK) {
  const math = DK.MAPS['g2-math-1'];
  const W = (i) => JSON.parse(JSON.stringify(math.stages[i].waves));
  const ALL = { enLetter: 1, enCase: 1, enSound: 1, enWord: 1 };
  DK.MAPS['g2-en-1'] = {
    id: 'g2-en-1', grade: 2, subject: 'english', element: 'english', book: '星語之書', short: '英語', name: '星語之書房間', sub: '二年級英語・上學期', bg: 'map_bg_en', glyphs: ['A b C', 'Hi!'],
    // 關卡按鈕排在 map_bg_en 畫好的踏石路上：1～4 關和菁英怪在踏石上，第 6 關在路的盡頭，第 7 關在星星右邊，亂碼墨水王在星星門正中間
    // 第 1 關往上一點（2026-12-16），名字下面的星星才不會被底部說明列蓋住
    nodePos: [[407, 421], [481, 400], [581, 396], [669, 370], [742, 277], [838, 241], [885, 137], [783, 123]],
    // 狐狸在每一關各站一個空位，不擋按鈕、名字和星星：第 1、5 關和墨水王站左邊，第 6 關站右邊，其他關站在按鈕上方
    heroPos: [[326, 427], [463, 336], [563, 333], [645, 307], [661, 268], [883, 262], [867, 74], [693, 120]],
    stages: [
      { id: 'en-s1', name: '字母小徑', kind: 'td', topics: { enLetter: 1 }, waves: W(0) },
      { id: 'en-s2', name: '大小寫魔鏡', kind: 'td', topics: { enCase: 3, enLetter: 1 }, waves: W(1) },
      { id: 'en-s3', name: '開頭音泡泡池', kind: 'td', topics: { enSound: 3, enCase: 1 }, waves: W(2) },
      { id: 'en-s4', name: '單字花園', kind: 'td', topics: { enWord: 3, enSound: 1 }, waves: W(3) },
      { id: 'en-s5', name: '菁英怪來襲', kind: 'elite', firstReward: 'en_bee', topics: ALL, eliteCount: 3, waves: W(4) },
      { id: 'en-s6', name: '招呼廣場', kind: 'td', topics: { enTalk: 3, enWord: 1 }, waves: W(5) },
      { id: 'en-s7', name: '字母拼拼樂', kind: 'td', topics: { enSpell: 3, enSound: 1 }, waves: W(6) },
      { id: 'en-s8', name: '亂碼墨水王', kind: 'boss', firstReward: 'en_unicorn', topics: { enLetter: 1, enCase: 1, enSound: 2, enWord: 2, enTalk: 2, enSpell: 2 },
        boss: { name: '亂碼墨水王', hp: 70, weak: 'english', pattern: [{ atk: 7, say: '把字母弄亂' }, { atk: 8, say: '亂唱字母歌' }, { atk: 4, shield: 10, say: '躲進亂碼雲' }, { atk: 12, say: '亂碼大噴射', big: true }] } },
    ],
  };
  // 地圖上方分頁的順序（生活之書載入後會在 map-g2-life.js 再加上 g2-life-1）
  DK.MAP_ORDER = ['g2-math-1', 'g2-zh-1', 'g2-en-1'];
})(window.DK);
