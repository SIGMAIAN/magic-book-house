// 各年級各學期的地圖，和「現在玩的是哪個學期」（mbh-v36 從測試版搬上正式版）。
// 新學期的地圖借用同一科二上地圖的背景、關卡位置、墨水怪和魔王（社會、自然借生活之書的地圖）。
// 關卡代號都加上學期（例如 g2b-ma-s1），進度和二上分開存。二上以外的學期，第一次過菁英關、魔王關不送卡
// （二下的 4 隻墨水王例外，第一次打倒送傳說卡，寫在 js/g2b.js）。
// 現在的學期：js/semester-load.js 看網址 ?s= 決定（DK.SEM_ID），題庫只載入那個學期的。
(function (DK) {
  const TB = DK.TESTBANK;
  const copy = (o) => JSON.parse(JSON.stringify(o));

  // base：借用的二上地圖；plan：8 關的名稱和題目主題（主題用單元名稱寫，[名稱, 權重]）
  // more：要另外改的地圖欄位（社會、自然借生活之書的地圖時，改成自己的屬性和書名）
  const makeMap = (id, base, short, sub, bank, stagePrefix, plan, more) => {
    const b = DK.MAPS[base];
    const topicKey = (u) => (TB.banks[bank] ? TB.topic(bank, u) : u); // 數學是程式組題，直接寫主題代號
    const m = Object.assign(copy({ ...b, stages: [] }), { id, short, sub, semester: sub }, more || {});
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

  // ===== 一年級（一上、一下）：數學、國語、生活（一年級沒有英語） =====
  // 地圖借二上的數學、國語、生活之書；一年級的題目打開時會自動唸一次（test-boot.js）
  const ma1aAll = [['g1a-num10', 1], ['g1a-compare', 1], ['g1a-split', 1], ['g1a-position', 1], ['g1a-add10', 2], ['g1a-sub10', 2], ['g1a-shapes', 1], ['g1a-num30', 1]];
  const ma1bAll = [['g1b-num100', 1], ['g1b-add20', 2], ['g1b-sub20', 2], ['g1b-addsub2d', 1], ['g1b-length', 1], ['g1b-clock', 1], ['g1b-money', 1], ['g1b-sortcount', 1]];
  const zh1aAll = [['看詞選注音', 2], ['注音', 1], ['筆畫', 1], ['語詞', 1], ['量詞', 1], ['相反詞', 1], ['標點符號', 1], ['句型', 1], ['閱讀', 1]];
  const zh1bAll = [['看詞選注音', 2], ['注音', 1], ['部首', 1], ['筆畫', 1], ['語詞', 1], ['量詞', 1], ['相反詞', 1], ['相似詞', 1], ['標點符號', 1], ['句型', 1], ['閱讀', 1]];
  const lf1a = ['新學校新朋友', '我的身體和健康', '上學安全', '我的家人', '秋天和天氣', '好玩的玩具', '聲音和顏色', '冬天和過新年'];
  const lf1b = ['春天來了', '小小動物', '我的家附近', '好玩的水', '影子和光', '感謝家人', '我的心情', '夏天和端午節'];
  const g1a = [
    makeMap('g1a-math', 'g2-math-1', '數學', '一年級數學・上學期', 'math_1a', 'g1a-ma', [
      ['數數小路', [['g1a-num10', 1]]],
      ['比多比少', [['g1a-compare', 3], ['g1a-num10', 1]]],
      ['合成分解', [['g1a-split', 3], ['g1a-compare', 1]]],
      ['排隊找位置', [['g1a-position', 2], ['g1a-split', 1]]],
      ['菁英怪來襲', [['g1a-num10', 1], ['g1a-compare', 1], ['g1a-split', 1], ['g1a-position', 1]]],
      ['加減魔法', [['g1a-add10', 2], ['g1a-sub10', 2]]],
      ['形狀和 30 以內', [['g1a-shapes', 2], ['g1a-num30', 2]]],
      ['算盤蟲王', ma1aAll],
    ]),
    makeMap('g1a-zh', 'g2-zh-1', '國語', '一年級國語・上學期', 'chinese_1a', 'g1a-zh', [
      ['注音小徑', [['注音', 1]]],
      ['看詞選注音', [['看詞選注音', 3], ['注音', 1]]],
      ['筆畫階梯', [['筆畫', 3], ['注音', 1]]],
      ['語詞花園', [['語詞', 3], ['看詞選注音', 1]]],
      ['菁英怪來襲', [['注音', 1], ['看詞選注音', 1], ['筆畫', 1], ['語詞', 1]]],
      ['詞語魔法屋', [['量詞', 1], ['相反詞', 1], ['語詞', 1]]],
      ['句子工坊', [['標點符號', 1], ['句型', 1], ['閱讀', 1]]],
      ['錯字墨水王', zh1aAll],
    ]),
    makeMap('g1a-life', 'g2-life-1', '生活', '一年級生活・上學期', 'life_1a', 'g1a-lf', [
      ['新學校操場', [[lf1a[0], 1]]],
      ['健康小屋', [[lf1a[1], 3], [lf1a[0], 1]]],
      ['安全上學路', [[lf1a[2], 3], [lf1a[1], 1]]],
      ['溫暖的家', [[lf1a[3], 3], [lf1a[2], 1]]],
      ['菁英怪來襲', lf1a.slice(0, 4).map((u) => [u, 1])],
      ['秋天和玩具', [[lf1a[4], 2], [lf1a[5], 2]]],
      ['聲音和新年', [[lf1a[6], 2], [lf1a[7], 2]]],
      ['邋遢墨水王', lf1a.map((u) => [u, 1])],
    ]),
  ];
  const g1b = [
    makeMap('g1b-math', 'g2-math-1', '數學', '一年級數學・下學期', 'math_1b', 'g1b-ma', [
      ['百以內的數', [['g1b-num100', 1]]],
      ['湊十加法', [['g1b-add20', 3], ['g1b-num100', 1]]],
      ['退位減法', [['g1b-sub20', 3], ['g1b-add20', 1]]],
      ['二位數加減', [['g1b-addsub2d', 3], ['g1b-sub20', 1]]],
      ['菁英怪來襲', [['g1b-num100', 1], ['g1b-add20', 1], ['g1b-sub20', 1], ['g1b-addsub2d', 1]]],
      ['長短和時鐘', [['g1b-length', 2], ['g1b-clock', 2]]],
      ['錢幣和分類', [['g1b-money', 2], ['g1b-sortcount', 2]]],
      ['算盤蟲王', ma1bAll],
    ]),
    makeMap('g1b-zh', 'g2-zh-1', '國語', '一年級國語・下學期', 'chinese_1b', 'g1b-zh', [
      ['注音小徑', [['注音', 1]]],
      ['看詞選注音', [['看詞選注音', 3], ['注音', 1]]],
      ['部首和筆畫', [['部首', 2], ['筆畫', 2]]],
      ['語詞花園', [['語詞', 3], ['看詞選注音', 1]]],
      ['菁英怪來襲', [['注音', 1], ['看詞選注音', 1], ['部首', 1], ['筆畫', 1], ['語詞', 1]]],
      ['詞語魔法屋', [['量詞', 1], ['相反詞', 1], ['相似詞', 1], ['語詞', 1]]],
      ['句子工坊', [['標點符號', 1], ['句型', 1], ['閱讀', 1]]],
      ['錯字墨水王', zh1bAll],
    ]),
    makeMap('g1b-life', 'g2-life-1', '生活', '一年級生活・下學期', 'life_1b', 'g1b-lf', [
      ['春天花園', [[lf1b[0], 1]]],
      ['動物小屋', [[lf1b[1], 3], [lf1b[0], 1]]],
      ['家附近散步', [[lf1b[2], 3], [lf1b[1], 1]]],
      ['玩水池', [[lf1b[3], 3], [lf1b[2], 1]]],
      ['菁英怪來襲', lf1b.slice(0, 4).map((u) => [u, 1])],
      ['光和影子', [[lf1b[4], 3], [lf1b[3], 1]]],
      ['家人和心情', [[lf1b[5], 1], [lf1b[6], 1], [lf1b[7], 1]]],
      ['邋遢墨水王', lf1b.map((u) => [u, 1])],
    ]),
  ];

  // ===== 三年級（三上、三下）：國語、數學、英語、社會、自然 =====
  // 社會、自然三年級才分開，這兩個屬性從 mbh-v36 起打開（測試版先打開過）
  DK.ELEMENTS.social.active = true;
  DK.ELEMENTS.science.active = true;
  const SOCIAL = { element: 'social', subject: 'social', book: '世界之書', name: '世界之書房間' };
  const SCIENCE = { element: 'science', subject: 'science', book: '森林之書', name: '森林之書房間' };
  const unitsOf = (bank) => TB.banks[bank].units.map((u) => u[0]);
  const w1 = (list) => list.map((u) => [u, 1]);

  const zh3 = (l, semName) => makeMap(`g3${l}-zh`, 'g2-zh-1', '國語', `三年級國語・${semName}`, `chinese_3${l}`, `g3${l}-zh`, [
    ['注音小徑', [['注音', 1]]],
    ['部首魔法陣', [['部首', 3], ['注音', 1]]],
    ['筆畫階梯', [['筆畫', 3], ['部首', 1]]],
    ['語詞花園', [['語詞', 3], ['筆畫', 1]]],
    ['菁英怪來襲', w1(['注音', '部首', '筆畫', '語詞'])],
    ['詞語魔法屋', w1(['相反詞', '相似詞', '量詞', '成語', '語詞'])],
    ['句子工坊', [['標點符號', 1], ['句型', 1], ['閱讀', 2], ['句子排序', 1], ['句子判斷', 1]]],
    ['錯字墨水王', w1(unitsOf(`chinese_3${l}`))],
  ]);
  const ma3 = (l, semName, plan) => makeMap(`g3${l}-math`, 'g2-math-1', '數學', `三年級數學・${semName}`, `math_3${l}`, `g3${l}-ma`,
    plan.map(([n, t]) => [n, t.map(([k, w]) => [`g3${l}-${k}`, w])]));
  const maAll3a = w1(['num10000', 'addsub4', 'multiply', 'divide', 'length', 'time', 'shapes']);
  const maAll3b = w1(['multiply', 'divide', 'fraction', 'decimal', 'circle', 'capweight', 'stats']);
  const plan10 = (U, names, boss) => [
    [names[0], [[U[0], 1]]],
    [names[1], [[U[1], 3], [U[0], 1]]],
    [names[2], [[U[2], 3], [U[1], 1]]],
    [names[3], [[U[3], 2], [U[4], 2]]],
    ['菁英怪來襲', w1(U.slice(0, 5))],
    [names[4], [[U[5], 2], [U[6], 2]]],
    [names[5], U.slice(7).map((u) => [u, U.length === 10 ? 1 : 2])],
    [boss, w1(U)],
  ];

  const g3a = [
    ma3('a', '上學期', [
      ['一萬以內的數', [['num10000', 1]]],
      ['四位數加減', [['addsub4', 3], ['num10000', 1]]],
      ['乘法魔法桌', [['multiply', 3], ['addsub4', 1]]],
      ['除法分糖果', [['divide', 3], ['multiply', 1]]],
      ['菁英怪來襲', w1(['num10000', 'addsub4', 'multiply', 'divide'])],
      ['公分毫米和時間', [['length', 2], ['time', 2]]],
      ['角與四邊形', [['shapes', 3], ['length', 1]]],
      ['算盤蟲王', maAll3a],
    ]),
    zh3('a', '上學期'),
    makeMap('g3a-en', 'g2-en-1', '英語', '三年級英語・上學期', 'english_3a', 'g3a-en', [
      ['單字小徑', [['單字', 1]]],
      ['聽力泡泡池', [['聽力', 3], ['單字', 1]]],
      ['拼字魔鏡', [['拼字', 3], ['單字', 1]]],
      ['字母和發音', [['字母', 1], ['自然發音', 2], ['單字', 1]]],
      ['菁英怪來襲', w1(['單字', '聽力', '拼字', '自然發音'])],
      ['招呼廣場', [['句子', 3], ['句子判斷', 1]]],
      ['教室小劇場', [['教室用語', 2], ['句子排序', 1], ['句子', 1]]],
      ['亂碼墨水王', w1(unitsOf('english_3a'))],
    ]),
    makeMap('g3a-so', 'g2-life-1', '社會', '三年級社會・上學期', 'social_3a', 'g3a-so',
      plan10(unitsOf('social_3a'), ['我的家庭', '家庭分工', '我們的學校', '班級和安全', '朋友和作息', '學校附近和規範'], '邋遢墨水王'), SOCIAL),
    makeMap('g3a-sc', 'g2-life-1', '自然', '三年級自然・上學期', 'science_3a', 'g3a-sc', (() => { const U = unitsOf('science_3a'); return [
      ['植物的身體', [[U[0], 1]]],
      ['植物的生長', [[U[1], 3], [U[0], 1]]],
      ['溫度計', [[U[2], 3], [U[1], 1]]],
      ['水的三態', [[U[3], 3], [U[2], 1]]],
      ['菁英怪來襲', w1(U.slice(0, 4))],
      ['磁鐵和測量', [[U[4], 2], [U[5], 2]]],
      ['物品與材料', [[U[6], 3], [U[4], 1]]],
      ['邋遢墨水王', w1(U)],
    ]; })(), SCIENCE),
  ];
  const g3b = [
    ma3('b', '下學期', [
      ['乘法練習場', [['multiply', 1]]],
      ['除法魔法桌', [['divide', 3], ['multiply', 1]]],
      ['分數披薩', [['fraction', 3], ['divide', 1]]],
      ['一位小數', [['decimal', 3], ['fraction', 1]]],
      ['菁英怪來襲', w1(['multiply', 'divide', 'fraction', 'decimal'])],
      ['圓和容量重量', [['circle', 2], ['capweight', 2]]],
      ['統計表', [['stats', 3], ['capweight', 1]]],
      ['算盤蟲王', maAll3b],
    ]),
    zh3('b', '下學期'),
    makeMap('g3b-en', 'g2-en-1', '英語', '三年級英語・下學期', 'english_3b', 'g3b-en', [
      ['單字小徑', [['單字', 1]]],
      ['聽力泡泡池', [['聽力', 3], ['單字', 1]]],
      ['拼字魔鏡', [['拼字', 3], ['單字', 1]]],
      ['星期和發音', [['星期', 2], ['自然發音', 1], ['單字', 1]]],
      ['菁英怪來襲', w1(['單字', '聽力', '拼字', '星期', '自然發音'])],
      ['城市廣場', [['句子', 2], ['地點與交通', 2]]],
      ['教室小劇場', w1(['教室用語', '句子排序', '句子判斷', '句子'])],
      ['亂碼墨水王', w1(unitsOf('english_3b'))],
    ]),
    makeMap('g3b-so', 'g2-life-1', '社會', '三年級社會・下學期', 'social_3b', 'g3b-so',
      plan10(unitsOf('social_3b'), ['家鄉和地名', '地圖與方位', '生活與產業', '節慶和古蹟', '機構和自然環境', '交通和族群'], '邋遢墨水王'), SOCIAL),
    makeMap('g3b-sc', 'g2-life-1', '自然', '三年級自然・下學期', 'science_3b', 'g3b-sc', (() => { const U = unitsOf('science_3b'); return [
      ['動物的身體', [[U[0], 1]]],
      ['動物的生活', [[U[1], 3], [U[0], 1]]],
      ['天氣的變化', [[U[2], 3], [U[1], 1]]],
      ['空氣', [[U[3], 2], [U[2], 1]]],
      ['菁英怪來襲', w1(U.slice(0, 4))],
      ['光與影子', [[U[4], 3], [U[3], 1]]],
      ['聲音', [[U[5], 3], [U[4], 1]]],
      ['邋遢墨水王', w1(U)],
    ]; })(), SCIENCE),
  ];

  // ===== 四年級（四上、四下）：國語、數學、英語、社會、自然 =====
  const zh4 = (l, semName) => makeMap(`g4${l}-zh`, 'g2-zh-1', '國語', `四年級國語・${semName}`, `chinese_4${l}`, `g4${l}-zh`, [
    ['注音小徑', [['注音', 1]]],
    ['部首魔法陣', [['部首', 3], ['注音', 1]]],
    ['筆畫階梯', [['筆畫', 3], ['部首', 1]]],
    ['語詞花園', [['語詞', 3], ['多音字', 1]]],
    ['菁英怪來襲', w1(['注音', '部首', '筆畫', '語詞'])],
    ['詞語魔法屋', w1(['相反詞', '相似詞', '量詞', '成語', '錯字'])],
    ['句子工坊', w1(['標點', '句型', '修辭', '閱讀理解', '多音字'])],
    ['錯字墨水王', w1(unitsOf(`chinese_4${l}`))],
  ]);
  const ma4 = (l, semName, plan) => makeMap(`g4${l}-math`, 'g2-math-1', '數學', `四年級數學・${semName}`, `math_4${l}`, `g4${l}-ma`,
    plan.map(([n, t]) => [n, t.map(([k, w]) => [`g4${l}-${k}`, w])]));
  const en4 = (l, semName, extra, extraName) => makeMap(`g4${l}-en`, 'g2-en-1', '英語', `四年級英語・${semName}`, `english_4${l}`, `g4${l}-en`, [
    ['單字小徑', [['單字', 1]]],
    ['聽力泡泡池', [['聽力', 3], ['單字', 1]]],
    ['拼字魔鏡', [['拼字', 3], ['單字', 1]]],
    [extraName, [[extra, 2], ['自然發音', 1], ['單字', 1]]],
    ['菁英怪來襲', w1(['單字', '聽力', '拼字', extra, '自然發音'])],
    ['招呼廣場', [['句子', 3], ['句子判斷', 1]]],
    ['教室小劇場', [['教室用語', 2], ['句子排序', 1], ['句子', 1]]],
    ['亂碼墨水王', w1(unitsOf(`english_4${l}`))],
  ]);
  // 社會 7 個單元、自然 5 個單元
  const plan7 = (U, names) => [
    [names[0], [[U[0], 1]]],
    [names[1], [[U[1], 3], [U[0], 1]]],
    [names[2], [[U[2], 3], [U[1], 1]]],
    [names[3], [[U[3], 3], [U[2], 1]]],
    ['菁英怪來襲', w1(U.slice(0, 4))],
    [names[4], [[U[4], 2], [U[5], 2]]],
    [names[5], [[U[6], 3], [U[5], 1]]],
    ['邋遢墨水王', w1(U)],
  ];
  const plan5 = (U, names) => [
    [names[0], [[U[0], 1]]],
    [names[1], [[U[1], 3], [U[0], 1]]],
    [names[2], [[U[2], 3], [U[1], 1]]],
    [names[3], [[U[3], 3], [U[2], 1]]],
    ['菁英怪來襲', w1(U.slice(0, 4))],
    [names[4], [[U[4], 3], [U[3], 1]]],
    [names[5], [[U[4], 2], [U[0], 1], [U[2], 1]]],
    ['邋遢墨水王', w1(U)],
  ];
  const g4a = [
    ma4('a', '上學期', [
      ['一億以內的數', [['bignum', 1]]],
      ['多位數乘法', [['multiply', 3], ['bignum', 1]]],
      ['多位數除法', [['divide', 3], ['multiply', 1]]],
      ['角度量角器', [['angle', 3], ['divide', 1]]],
      ['菁英怪來襲', w1(['bignum', 'multiply', 'divide', 'angle'])],
      ['三角形和概數', [['triangle', 2], ['approx', 2]]],
      ['帶分數小屋', [['fraction', 3], ['approx', 1]]],
      ['算盤蟲王', w1(['bignum', 'multiply', 'divide', 'angle', 'triangle', 'approx', 'fraction'])],
    ]),
    zh4('a', '上學期'),
    en4('a', '上學期', '數字', '數字和發音'),
    makeMap('g4a-so', 'g2-life-1', '社會', '四年級社會・上學期', 'social_4a', 'g4a-so',
      plan7(unitsOf('social_4a'), ['地圖的要素', '臺灣的地形', '災害與防災', '家鄉的產業', '政府和消費', '家鄉的歷史']), SOCIAL),
    makeMap('g4a-sc', 'g2-life-1', '自然', '四年級自然・上學期', 'science_4a', 'g4a-sc',
      plan5(unitsOf('science_4a'), ['月亮', '水中生物', '力與運動', '簡單電路', '岩石與土壤', '大自然複習']), SCIENCE),
  ];
  const g4b = [
    ma4('b', '下學期', [
      ['二位小數', [['decimal', 1]]],
      ['分數加減', [['fracAdd', 3], ['decimal', 1]]],
      ['周長與面積', [['area', 3], ['fracAdd', 1]]],
      ['時間的計算', [['time', 3], ['area', 1]]],
      ['菁英怪來襲', w1(['decimal', 'fracAdd', 'area', 'time'])],
      ['四邊形和四則', [['quad', 2], ['order', 2]]],
      ['折線圖', [['lineChart', 3], ['order', 1]]],
      ['算盤蟲王', w1(['decimal', 'fracAdd', 'area', 'time', 'quad', 'order', 'lineChart'])],
    ]),
    zh4('b', '下學期'),
    en4('b', '下學期', '月份', '月份和發音'),
    makeMap('g4b-so', 'g2-life-1', '社會', '四年級社會・下學期', 'social_4b', 'g4b-so',
      plan7(unitsOf('social_4b'), ['從產地到餐桌', '通訊與交通', '資源與環保', '權利與義務', '多元文化和城鄉', '媒體與資訊']), SOCIAL),
    makeMap('g4b-sc', 'g2-life-1', '自然', '四年級自然・下學期', 'science_4b', 'g4b-sc',
      plan5(unitsOf('science_4b'), ['時間的測量', '昆蟲', '水的移動', '生物與環境', '水中的溶解', '森林複習']), SCIENCE),
  ];

  // ===== 五年級（五上、五下）：國語、數學、英語、社會、自然 =====
  const zh5 = (l, semName) => makeMap(`g5${l}-zh`, 'g2-zh-1', '國語', `五年級國語・${semName}`, `chinese_5${l}`, `g5${l}-zh`, [
    ['注音小徑', [['注音', 1]]],
    ['部首魔法陣', [['部首', 3], ['注音', 1]]],
    ['筆畫階梯', [['筆畫', 3], ['部首', 1]]],
    ['語詞花園', [['語詞', 3], ['多音字', 1]]],
    ['菁英怪來襲', w1(['注音', '部首', '筆畫', '語詞'])],
    ['詞語魔法屋', w1(['相反詞', '相似詞', '量詞', '成語', '錯字'])],
    ['句子工坊', w1(['標點', '句型', '修辭', '閱讀理解', '多音字'])],
    ['錯字墨水王', w1(unitsOf(`chinese_5${l}`))],
  ]);
  const ma5 = (l, semName, plan) => makeMap(`g5${l}-math`, 'g2-math-1', '數學', `五年級數學・${semName}`, `math_5${l}`, `g5${l}-ma`,
    plan.map(([n, t]) => [n, t.map(([k, w]) => [`g5${l}-${k}`, w])]));
  const en5 = (l, semName, extra, extraName) => makeMap(`g5${l}-en`, 'g2-en-1', '英語', `五年級英語・${semName}`, `english_5${l}`, `g5${l}-en`, [
    ['單字小徑', [['單字', 1]]],
    ['聽力泡泡池', [['聽力', 3], ['單字', 1]]],
    ['拼字魔鏡', [['拼字', 3], ['單字', 1]]],
    [extraName, [[extra, 2], ['自然發音', 1], ['單字', 1]]],
    ['菁英怪來襲', w1(['單字', '聽力', '拼字', extra, '自然發音'])],
    ['招呼廣場', [['句子', 3], ['句子判斷', 1]]],
    ['教室小劇場', [['教室用語', 2], ['句子排序', 1], ['句子', 1]]],
    ['亂碼墨水王', w1(unitsOf(`english_5${l}`))],
  ]);
  const g5a = [
    ma5('a', '上學期', [
      ['因數與倍數', [['factor', 1]]],
      ['多邊形與扇形', [['polygon', 3], ['factor', 1]]],
      ['擴分和約分', [['fracEq', 3], ['polygon', 1]]],
      ['異分母加減', [['fracAdd', 3], ['fracEq', 1]]],
      ['菁英怪來襲', w1(['factor', 'polygon', 'fracEq', 'fracAdd'])],
      ['分數乘除和面積', [['fracMul', 2], ['area', 2]]],
      ['線對稱圖形', [['symmetry', 3], ['area', 1]]],
      ['算盤蟲王', w1(['factor', 'polygon', 'fracEq', 'fracAdd', 'fracMul', 'area', 'symmetry'])],
    ]),
    zh5('a', '上學期'),
    en5('a', '上學期', '序數', '序數和發音'),
    makeMap('g5a-so', 'g2-life-1', '社會', '五年級社會・上學期', 'social_5a', 'g5a-so',
      plan7(unitsOf('social_5a'), ['臺灣的位置', '地形與海岸', '氣候與水資源', '人口與聚落', '史前到大航海', '鄭氏與清朝']), SOCIAL),
    makeMap('g5a-sc', 'g2-life-1', '自然', '五年級自然・上學期', 'science_5a', 'g5a-sc',
      plan5(unitsOf('science_5a'), ['觀測太陽', '植物的構造', '光的性質', '水溶液', '聲音與樂器', '大自然複習']), SCIENCE),
  ];
  const g5b = [
    ma5('b', '下學期', [
      ['小數的乘法', [['decimalMul', 1]]],
      ['小數的除法', [['decimalDiv', 3], ['decimalMul', 1]]],
      ['體積與容積', [['volume', 3], ['decimalDiv', 1]]],
      ['百分率', [['percent', 3], ['volume', 1]]],
      ['菁英怪來襲', w1(['decimalMul', 'decimalDiv', 'volume', 'percent'])],
      ['大單位和長方體', [['unitConv', 2], ['solid', 2]]],
      ['四則運算', [['order', 3], ['solid', 1]]],
      ['算盤蟲王', w1(['decimalMul', 'decimalDiv', 'volume', 'percent', 'unitConv', 'solid', 'order'])],
    ]),
    zh5('b', '下學期'),
    en5('b', '下學期', '價錢', '價錢和發音'),
    makeMap('g5b-so', 'g2-life-1', '社會', '五年級社會・下學期', 'social_5b', 'g5b-so',
      plan7(unitsOf('social_5b'), ['清末開港', '日治的統治', '日治的生活', '戰後的政治', '經濟和社會變遷', '多元文化']), SOCIAL),
    makeMap('g5b-sc', 'g2-life-1', '自然', '五年級自然・下學期', 'science_5b', 'g5b-sc',
      plan5(unitsOf('science_5b'), ['空氣與燃燒', '動物的繁殖', '熱的影響', '力與運動', '微生物', '森林複習']), SCIENCE),
  ];

  // ===== 六年級（六上、六下）：國語、數學、英語、社會、自然 =====
  const zh6 = (l, semName) => makeMap(`g6${l}-zh`, 'g2-zh-1', '國語', `六年級國語・${semName}`, `chinese_6${l}`, `g6${l}-zh`, [
    ['注音小徑', [['注音', 1]]],
    ['部首魔法陣', [['部首', 3], ['注音', 1]]],
    ['筆畫階梯', [['筆畫', 3], ['部首', 1]]],
    ['語詞花園', [['語詞', 3], ['多音字', 1]]],
    ['菁英怪來襲', w1(['注音', '部首', '筆畫', '語詞'])],
    ['詞語魔法屋', w1(['相反詞', '相似詞', '量詞', '成語', '錯字'])],
    ['古詩和句子', w1(['古詩', '標點', '句型', '修辭', '閱讀理解', '多音字'])],
    ['錯字墨水王', w1(unitsOf(`chinese_6${l}`))],
  ]);
  const ma6 = (l, semName, plan) => makeMap(`g6${l}-math`, 'g2-math-1', '數學', `六年級數學・${semName}`, `math_6${l}`, `g6${l}-ma`,
    plan.map(([n, t]) => [n, t.map(([k, w]) => [`g6${l}-${k}`, w])]));
  const en6 = (l, semName, extra, extraName) => makeMap(`g6${l}-en`, 'g2-en-1', '英語', `六年級英語・${semName}`, `english_6${l}`, `g6${l}-en`, [
    ['單字小徑', [['單字', 1]]],
    ['聽力泡泡池', [['聽力', 3], ['單字', 1]]],
    ['拼字魔鏡', [['拼字', 3], ['單字', 1]]],
    [extraName, [[extra, 2], ['自然發音', 1], ['單字', 1]]],
    ['菁英怪來襲', w1(['單字', '聽力', '拼字', extra, '自然發音'])],
    ['招呼廣場', [['句子', 3], ['句子判斷', 1]]],
    ['教室小劇場', [['教室用語', 2], ['句子排序', 1], ['句子', 1]]],
    ['亂碼墨水王', w1(unitsOf(`english_6${l}`))],
  ]);
  const g6a = [
    ma6('a', '上學期', [
      ['質數與質因數', [['primeFact', 1]]],
      ['公因數和公倍數', [['gcdLcm', 3], ['primeFact', 1]]],
      ['分數的除法', [['fracDiv', 3], ['gcdLcm', 1]]],
      ['小數的除法', [['decDiv', 3], ['fracDiv', 1]]],
      ['菁英怪來襲', w1(['primeFact', 'gcdLcm', 'fracDiv', 'decDiv'])],
      ['比和圓周長', [['ratio', 2], ['circle', 2]]],
      ['扇形的面積', [['sector', 3], ['circle', 1]]],
      ['算盤蟲王', w1(['primeFact', 'gcdLcm', 'fracDiv', 'decDiv', 'ratio', 'circle', 'sector'])],
    ]),
    zh6('a', '上學期'),
    en6('a', '上學期', '比較級', '比較級和發音'),
    makeMap('g6a-so', 'g2-life-1', '社會', '六年級社會・上學期', 'social_6a', 'g6a-so',
      plan7(unitsOf('social_6a'), ['人權與憲法', '政府的組織', '選舉與參與', '法律與生活', '經濟和科技', '人口與變遷']), SOCIAL),
    makeMap('g6a-sc', 'g2-life-1', '自然', '六年級自然・上學期', 'science_6a', 'g6a-sc',
      plan5(unitsOf('science_6a'), ['天氣的變化', '大地的奧祕', '地震與火山', '生物與環境', '電與磁', '大自然複習']), SCIENCE),
  ];
  const g6b = [
    ma6('b', '下學期', [
      ['速率', [['speed', 1]]],
      ['基準量與比較量', [['baseQty', 3], ['speed', 1]]],
      ['正比', [['proportion', 3], ['baseQty', 1]]],
      ['比例尺', [['scale', 3], ['proportion', 1]]],
      ['菁英怪來襲', w1(['speed', 'baseQty', 'proportion', 'scale'])],
      ['柱體和圓形圖', [['prism', 2], ['pieChart', 2]]],
      ['列式解題', [['algebra', 3], ['pieChart', 1]]],
      ['算盤蟲王', w1(['speed', 'baseQty', 'proportion', 'scale', 'prism', 'pieChart', 'algebra'])],
    ]),
    zh6('b', '下學期'),
    en6('b', '下學期', '過去式', '過去式和發音'),
    makeMap('g6b-so', 'g2-life-1', '社會', '六年級社會・下學期', 'social_6b', 'g6b-so',
      plan7(unitsOf('social_6b'), ['世界的地理', '世界的文化', '國際組織', '全球貿易', '環境和世界公民', '臺灣與世界']), SOCIAL),
    makeMap('g6b-sc', 'g2-life-1', '自然', '六年級自然・下學期', 'science_6b', 'g6b-sc',
      plan5(unitsOf('science_6b'), ['簡單機械', '能源與能量', '生態保育', '永續與減碳', '科學與科技', '森林複習']), SCIENCE),
  ];

  // 年級學期清單：maps 是空的表示還在準備
  DK.SEMS = [
    { id: '1a', name: '一年級上學期', maps: g1a },
    { id: '1b', name: '一年級下學期', maps: g1b },
    { id: '2a', name: '二年級上學期', maps: ['g2-math-1', 'g2-zh-1', 'g2-en-1', 'g2-life-1'] },
    { id: '2b', name: '二年級下學期', maps: g2b },
    { id: '3a', name: '三年級上學期', maps: g3a },
    { id: '3b', name: '三年級下學期', maps: g3b },
    { id: '4a', name: '四年級上學期', maps: g4a },
    { id: '4b', name: '四年級下學期', maps: g4b },
    { id: '5a', name: '五年級上學期', maps: g5a },
    { id: '5b', name: '五年級下學期', maps: g5b },
    { id: '6a', name: '六年級上學期', maps: g6a },
    { id: '6b', name: '六年級下學期', maps: g6b },
  ];

  // 現在的學期：js/semester-load.js 看網址 ?s=2b 決定；沒寫或還沒準備好就用二上
  const want = DK.SEM_ID;
  const sem = DK.SEMS.find((s) => s.id === want && s.maps.length) || DK.SEMS.find((s) => s.id === '2a');
  DK.SEM = sem;
  DK.TEST_SEMS = DK.SEMS; DK.TEST_SEM = DK.SEM; // 舊名字（測試版的檔案和檢查程式用）
  DK.MAP_ORDER = sem.maps.slice();
})(window.DK);
