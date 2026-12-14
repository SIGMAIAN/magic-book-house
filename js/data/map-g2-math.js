// 二年級數學・第一張地圖：魔法書屋二樓的數字之書房間（二年級上學期）
// 關卡順序對照 108 課綱二年級學習內容，由簡到難。
(function (DK) {
  // waves：依序出怪。type: bug 墨水滴、fast 書蟲（跑得快）、fat 胖墨水團（血多）、elite 錯題菁英怪；n 隻數；gap 間隔秒；wait 先等幾秒
  // 第二階段新墨水怪（第 3 關起慢慢出現）：plane 紙飛機怪、cover 書皮盾牌怪、bubble 墨水泡泡怪、ghost 隱形墨怪、abacus 算盤蟲；glutton 第 4 關小頭目大胃書蟲
  // （種類代號沿用第一版，圖的對照在 js/art.js 的 Art.monster）
  DK.MAPS = DK.MAPS || {};
  DK.MAPS['g2-math-1'] = {
    id: 'g2-math-1', grade: 2, subject: 'math', element: 'math', book: '數字之書', short: '數學', name: '數字之書房間', sub: '二年級數學・上學期', bg: 'map_bg', glyphs: ['1 2 3', '+ − ×'],
    stages: [
      { id: 's1', name: '數數書架', kind: 'td', topics: { num200: 1 }, waves: [{ type: 'bug', n: 8, gap: 3.4 }, { wait: 5 }, { type: 'bug', n: 6, gap: 2.8 }] },
      { id: 's2', name: '直式加減梯', kind: 'td', topics: { addsub2: 3, num200: 1 }, waves: [{ type: 'bug', n: 7, gap: 3.2 }, { wait: 4 }, { type: 'fast', n: 4, gap: 2.6 }, { wait: 4 }, { type: 'bug', n: 6, gap: 2.4 }] },
      { id: 's3', name: '量尺魔法走廊', kind: 'td', topics: { length: 3, addsub2: 1 }, waves: [{ type: 'bug', n: 6, gap: 3 }, { wait: 4 }, { type: 'fat', n: 3, gap: 4 }, { wait: 4 }, { type: 'fast', n: 3, gap: 2.2 }, { wait: 3 }, { type: 'plane', n: 3, gap: 2.8 }] },
      { id: 's4', name: '神秘數字抽屜', kind: 'td', topics: { addsubWord: 3, addsub2: 1 }, waves: [{ type: 'bug', n: 7, gap: 2.8 }, { wait: 4 }, { type: 'cover', n: 3, gap: 3.5 }, { type: 'fat', n: 2, gap: 3.5 }, { wait: 4 }, { type: 'fast', n: 5, gap: 2 }, { wait: 5 }, { type: 'glutton', n: 1 }] },
      { id: 's5', name: '菁英怪來襲', kind: 'elite', firstReward: 'lollipop', topics: { area: 3, num200: 1, addsub2: 1, length: 1, addsubWord: 1 }, eliteCount: 3, waves: [{ type: 'bug', n: 6, gap: 2.8 }, { type: 'elite', n: 1 }, { wait: 3 }, { type: 'bubble', n: 2, gap: 3.8 }, { type: 'elite', n: 1 }, { wait: 3 }, { type: 'fast', n: 5, gap: 2.4 }, { type: 'elite', n: 1 }] },
      { id: 's6', name: '乘法咒語桌', kind: 'td', topics: { mult2548: 4 }, waves: [{ type: 'bug', n: 8, gap: 2.6 }, { wait: 4 }, { type: 'ghost', n: 3, gap: 2.6 }, { type: 'fast', n: 3, gap: 2 }, { wait: 4 }, { type: 'fat', n: 3, gap: 3 }, { type: 'plane', n: 2, gap: 2.6 }] },
      { id: 's7', name: '時鐘塔樓', kind: 'td', topics: { mult3697: 3, clock: 2 }, waves: [{ type: 'bug', n: 6, gap: 2.4 }, { type: 'abacus', n: 3, gap: 3 }, { wait: 4 }, { type: 'fat', n: 2, gap: 3 }, { type: 'cover', n: 2, gap: 3 }, { wait: 3 }, { type: 'fast', n: 5, gap: 1.8 }, { type: 'ghost', n: 2, gap: 2 }, { type: 'plane', n: 2, gap: 2 }] },
      { id: 's8', name: '算盤蟲王', kind: 'boss', firstReward: 'choco', topics: { num200: 1, addsub2: 2, length: 1, addsubWord: 2, area: 1, mult2548: 2, mult3697: 2, clock: 1 }, boss: { name: '算盤蟲王', hp: 90, weak: 'math', pattern: [{ atk: 7, say: '啃書頁' }, { atk: 8, say: '甩算盤珠' }, { atk: 4, shield: 10, say: '躲進算盤框' }, { atk: 12, say: '墨水大噴射', big: true }] } },
    ],
  };
  // 遊戲難度：玩家自己選
  DK.MODES = {
    easy: { name: '輕鬆', speed: 0.75, count: 0.8, hp: 0.8, reward: 1, pauseWhileAnswer: 0, bossHp: 0.75, bossAtk: 0.75 },
    normal: { name: '普通', speed: 1, count: 1, hp: 1, reward: 2, pauseWhileAnswer: 0.3, bossHp: 1, bossAtk: 1 },
    hero: { name: '勇者', speed: 1.2, count: 1.25, hp: 1.3, reward: 3, pauseWhileAnswer: 0.5, bossHp: 1.25, bossAtk: 1.25 },
  };
})(window.DK);
