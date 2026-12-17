// 測試版專用：各年級各學期的地圖，和「現在選的是哪個學期」。正式版不載入這個檔案。
// 新學期的地圖借用同一科二上地圖的背景、關卡位置、墨水怪和魔王（4A：社會、自然以後借生活之書的地圖）。
// 關卡代號都加上學期（例如 g2b-ma-s1），進度和二上分開存。第一次過菁英關、魔王關不送卡（卡片只在正式版送）。
(function (DK) {
  const TB = DK.TESTBANK;
  const copy = (o) => JSON.parse(JSON.stringify(o));

  // base：借用的二上地圖；plan：8 關的名稱和題目主題（主題用單元名稱寫，[名稱, 權重]）
  const makeMap = (id, base, short, sub, bank, stagePrefix, plan) => {
    const b = DK.MAPS[base];
    const topicKey = (u) => (bank === 'math_2b' ? u : TB.topic(bank, u));
    const m = Object.assign(copy({ ...b, stages: [] }), { id, short, sub, semester: sub });
    m.stages = b.stages.map((s, i) => {
      const p = plan[i], st = copy(s);
      delete st.firstReward;
      st.id = `${stagePrefix}-s${i + 1}`;
      st.name = p[0];
      st.topics = {};
      p[1].forEach(([u, w]) => (st.topics[topicKey(u)] = w));
      return st;
    });
    DK.MAPS[id] = m;
    return id;
  };

  const zhAll = [['注音', 1], ['部首', 1], ['筆畫', 1], ['語詞', 2], ['相反詞', 1], ['相似詞', 1], ['量詞', 1], ['標點符號', 1], ['句型', 1], ['閱讀', 1]];
  const enAll = [['單字', 2], ['聽力', 2], ['拼字', 2], ['句子', 2], ['教室用語', 1], ['數數', 1], ['節慶', 1]];
  const lfNames = ['種子和植物長大', '動物的一生和照顧', '水和夏天', '好玩的玩具和力量', '色彩、聲音和創作', '家人和感恩', '社區的商店和服務', '春天和夏天的節日', '愛護地球', '心情和好朋友'];
  const maAll = [['num1000', 1], ['addsub3', 2], ['multiply', 2], ['share', 1], ['fraction', 1], ['meter', 1], ['calendar', 1], ['capweight', 1], ['shapes', 1], ['stats', 1]];

  const g2b = [
    makeMap('g2b-math', 'g2-math-1', '數學', '二年級數學・下學期', 'math_2b', 'g2b-ma', [
      ['千以內的數', [['num1000', 1]]],
      ['三位數加減', [['addsub3', 3], ['num1000', 1]]],
      ['乘法魔法桌', [['multiply', 3], ['addsub3', 1]]],
      ['平分和分數', [['share', 2], ['fraction', 2]]],
      ['菁英怪來襲', [['num1000', 1], ['addsub3', 1], ['multiply', 1], ['share', 1], ['fraction', 1]]],
      ['公尺和日曆', [['meter', 2], ['calendar', 2]]],
      ['容量重量和圖形', [['capweight', 2], ['shapes', 1], ['stats', 1]]],
      ['算盤蟲王', maAll],
    ]),
    makeMap('g2b-zh', 'g2-zh-1', '國語', '二年級國語・下學期', 'chinese_2b', 'g2b-zh', [
      ['注音小徑', [['注音', 1]]],
      ['部首魔法陣', [['部首', 3], ['注音', 1]]],
      ['筆畫階梯', [['筆畫', 3], ['部首', 1]]],
      ['語詞花園', [['語詞', 3], ['筆畫', 1]]],
      ['菁英怪來襲', [['注音', 1], ['部首', 1], ['筆畫', 1], ['語詞', 1]]],
      ['詞語魔法屋', [['相反詞', 1], ['相似詞', 1], ['量詞', 1], ['語詞', 1]]],
      ['句子工坊', [['標點符號', 1], ['句型', 1], ['造句', 1], ['閱讀', 2]]],
      ['錯字墨水王', zhAll],
    ]),
    makeMap('g2b-en', 'g2-en-1', '英語', '二年級英語・下學期', 'english_2b', 'g2b-en', [
      ['單字小徑', [['單字', 1]]],
      ['聽力泡泡池', [['聽力', 3], ['單字', 1]]],
      ['拼字魔鏡', [['拼字', 3], ['單字', 1]]],
      ['數數和節慶', [['數數', 1], ['節慶', 1], ['單字', 2]]],
      ['菁英怪來襲', [['單字', 1], ['聽力', 1], ['拼字', 1], ['數數', 1], ['節慶', 1]]],
      ['招呼廣場', [['句子', 3], ['聽力', 1]]],
      ['教室小劇場', [['教室用語', 2], ['句子', 1], ['拼字', 1]]],
      ['亂碼墨水王', enAll],
    ]),
    makeMap('g2b-life', 'g2-life-1', '生活', '二年級生活・下學期', 'life_2b', 'g2b-lf', [
      ['種子小花圃', [[lfNames[0], 1]]],
      ['動物小屋', [[lfNames[1], 3], [lfNames[0], 1]]],
      ['夏天水池', [[lfNames[2], 3], [lfNames[1], 1]]],
      ['玩具和創作', [[lfNames[3], 2], [lfNames[4], 2]]],
      ['菁英怪來襲', lfNames.slice(0, 5).map((u) => [u, 1])],
      ['家人和社區', [[lfNames[5], 2], [lfNames[6], 2]]],
      ['節日和地球', [[lfNames[7], 1], [lfNames[8], 1], [lfNames[9], 1]]],
      ['邋遢墨水王', lfNames.map((u) => [u, 1])],
    ]),
  ];

  // 年級學期清單：maps 是空的表示還在準備
  DK.TEST_SEMS = [
    { id: '1a', name: '一年級上學期', maps: [] },
    { id: '1b', name: '一年級下學期', maps: [] },
    { id: '2a', name: '二年級上學期', maps: ['g2-math-1', 'g2-zh-1', 'g2-en-1', 'g2-life-1'], note: '和正式版同一套題目' },
    { id: '2b', name: '二年級下學期', maps: g2b },
    { id: '3a', name: '三年級上學期', maps: [] },
    { id: '3b', name: '三年級下學期', maps: [] },
    { id: '4a', name: '四年級上學期', maps: [] },
    { id: '4b', name: '四年級下學期', maps: [] },
    { id: '5a', name: '五年級上學期', maps: [] },
    { id: '5b', name: '五年級下學期', maps: [] },
    { id: '6a', name: '六年級上學期', maps: [] },
    { id: '6b', name: '六年級下學期', maps: [] },
  ];

  // 網址 play.html?s=2b 選學期；沒寫或還沒準備好就用二上
  const want = new URLSearchParams(location.search).get('s');
  const sem = DK.TEST_SEMS.find((s) => s.id === want && s.maps.length) || DK.TEST_SEMS.find((s) => s.id === '2a');
  DK.TEST_SEM = sem;
  DK.MAP_ORDER = sem.maps.slice();
})(window.DK);
