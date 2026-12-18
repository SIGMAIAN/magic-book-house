// 二年級上學期英語題庫資料（星語之書）
// 108 課綱英語文從三年級開始；二年級照「新北市國小英語領域課程綱要暨補充規定」第一學習階段（一、二年級）：
//   Aa-I-1 字母名稱、Aa-I-2 印刷體大小寫、Ab-I-1 字母對應的發音、Ac-I-1 簡易教室用語、Ac-I-2 所學字詞、
//   C-I-1 國內外招呼方式、C-I-2 國內外主要節慶的英語名稱、B-I-1 字詞及用語的生活溝通。
// 字母代表字（a ant … z zebra）和 10 句教室用語照新北課綱附錄六；其他字詞取自同一份課綱建議的主題（動物、顏色、數字、家人…）。
// 單字圖：毛毛畫的 3D 圖放成 art/w_<代號>.png 就會自動換上；還沒放之前用 emoji，emoji 不適合的用程式畫。
(function (DK) {
  const E = DK.esc;
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // 單獨一個字母交給語音唸時用的文字：大寫字母，大部分語音都會唸字母名稱；Z 用美式唸法 zee
  const LETTER_SAY = {};
  [...LETTERS].forEach((c) => (LETTER_SAY[c] = c));
  LETTER_SAY.Z = 'zee';

  // 單字：代號|英文|中文|emoji|類別|旗標
  //   類別：animal 動物、food 食物、color 顏色、number 數字、family 家人、body 身體、toy 玩具、thing 東西、nature 自然、person 人物、place 方向
  //   旗標：k 字母代表字（新北附錄六）、s 可以考開頭音、p 可以考拼字（短、照字母唸得出來）、m 請毛毛畫圖
  const RAW = `ant|ant|螞蟻|🐜|animal|ksp m
bird|bird|小鳥|🐦|animal|ksp m
cup|cup|杯子|☕|thing|ksp m
dog|dog|狗|🐶|animal|ksp m
egg|egg|蛋|🥚|food|ksp m
fish|fish|魚|🐟|animal|ksp m
goat|goat|山羊|🐐|animal|ksp m
hat|hat|帽子|👒|thing|ksp m
ink|ink|墨水|*|thing|ksp m
jet|jet|噴射機|✈️|thing|ksp m
kite|kite|風箏|🪁|toy|ksp m
lion|lion|獅子|🦁|animal|ksp m
monkey|monkey|猴子|🐵|animal|ks m
nose|nose|鼻子|👃|body|ksp m
ox|ox|公牛|🐂|animal|ksp m
pig|pig|豬|🐷|animal|ksp m
queen|queen|女王|👑|person|ks m
rabbit|rabbit|兔子|🐰|animal|ks m
sun|sun|太陽|☀️|nature|ksp m
toy|toy|玩具|🧸|toy|ksp m
up|up|向上|⬆️|place|ksp m
vest|vest|背心|🦺|thing|ksp m
watch|watch|手錶|⌚|thing|ks m
fox|fox|狐狸|🦊|animal|kp m
yoyo|yo-yo|溜溜球|🪀|toy|ks m
zebra|zebra|斑馬|🦓|animal|ks m
cat|cat|貓|🐱|animal|sp m
duck|duck|鴨子|🦆|animal|sp m
frog|frog|青蛙|🐸|animal|sp m
bear|bear|熊|🐻|animal|sp m
cow|cow|乳牛|🐮|animal|sp m
bee|bee|蜜蜂|🐝|animal|sp m
apple|apple|蘋果|🍎|food|sp m
banana|banana|香蕉|🍌|food|s m
cake|cake|蛋糕|🍰|food|sp m
milk|milk|牛奶|🥛|food|sp m
candy|candy|糖果|🍬|food|s m
dad|dad|爸爸|👨|family|sp m
mom|mom|媽媽|👩|family|sp m
brother|brother|哥哥、弟弟|👦|family|s m
sister|sister|姊姊、妹妹|👧|family|s m
grandpa|grandpa|爺爺、外公|👴|family|s m
grandma|grandma|奶奶、外婆|👵|family|s m
baby|baby|嬰兒|👶|family|sp m
eye|eye|眼睛|👁️|body|p m
ear|ear|耳朵|👂|body|p m
mouth|mouth|嘴巴|👄|body|s m
hand|hand|手|✋|body|sp m
red|red|紅色|*|color|sp
blue|blue|藍色|*|color|sp
yellow|yellow|黃色|*|color|s
green|green|綠色|*|color|s
pink|pink|粉紅色|*|color|sp
purple|purple|紫色|*|color|s
orange|orange|橘色|*|color|s
black|black|黑色|*|color|s
white|white|白色|*|color|s
brown|brown|咖啡色|*|color|s
one|one|一|*|number|p
two|two|二|*|number|sp
three|three|三|*|number|
four|four|四|*|number|s
five|five|五|*|number|s
six|six|六|*|number|sp
seven|seven|七|*|number|s
eight|eight|八|*|number|
nine|nine|九|*|number|s
ten|ten|十|*|number|sp`;
  const WORDS = RAW.split('\n').map((line) => {
    const [k, en, zh, emo, cat, flag] = line.split('|');
    const f = flag || '';
    return { k, en, zh, emo, cat, key: f.includes('k'), snd: f.includes('s'), spell: f.includes('p'), muse: f.includes('m') };
  });
  const W = {}; WORDS.forEach((w) => (W[w.k] = w));
  // 拼字題用的字（不含連字號的 yo-yo）
  WORDS.forEach((w) => { w.letters = w.en.replace(/[^a-z]/g, ''); });

  const COLOR_HEX = { red: '#e63946', blue: '#3a86ff', yellow: '#ffd60a', green: '#38b000', pink: '#ff8fab', purple: '#9d4edd', orange: '#fb8500', black: '#222222', white: '#ffffff', brown: '#8b5a2b' };
  const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

  // 教室用語、打招呼、節日。代號|英文|中文意思|圖（只有動作和節日有）|種類
  //   種類：class 教室用語（新北附錄六）、act 有動作圖的教室指令、greet 打招呼、fest 節日名稱、wish 節日祝福
  const PRAW = `standup|Stand up.|站起來。|🧍|act
sitdown|Sit down.|坐下。|🪑|act
listen|Listen!|仔細聽！|👂|act
look|Look!|看這裡！|👀|act
bequiet|Be quiet, please.|請安靜。|🤫|act
comehere|Come here, please.|請過來。|👋|act
goodjob|Good job!|做得好！|👍|act
ok|OK.|好的。||class
hello|Hello!|哈囉！（打招呼）||greet
hi|Hi!|嗨！（打招呼）||greet
goodmorning|Good morning.|早安。||greet
goodafternoon|Good afternoon.|午安。||greet
goodbye|Goodbye.|再見。||greet
bye|Bye!|拜拜！||greet
seeyou|See you.|再見，下次見。||greet
thankyou|Thank you.|謝謝你。||greet
welcome|You're welcome.|不客氣。||greet
howareyou|How are you?|你好嗎？||greet
fine|I'm fine, thank you.|我很好，謝謝。||greet
yourname|What's your name?|你叫什麼名字？||greet
imamy|I'm Amy.|我是 Amy。||greet
nicetomeet|Nice to meet you.|很高興認識你。||greet
nicetoo|Nice to meet you, too.|我也很高興認識你。||greet
sorry|Sorry.|對不起。||greet
thatsok|That's OK.|沒關係。||greet
moonfest|Moon Festival|中秋節|🥮|fest
halloween|Halloween|萬聖節|🎃|fest
christmas|Christmas|聖誕節|🎄|fest
newyear|Chinese New Year|農曆新年|🧧|fest
teachersday|Teacher's Day|教師節|👩‍🏫|fest
birthday|Happy birthday!|生日快樂！|🎂|wish
merry|Merry Christmas!|聖誕快樂！|🎄|wish
happynew|Happy New Year!|新年快樂！|🎆|wish
trick|Trick or treat!|不給糖就搗蛋！|🎃|wish`;
  const PHRASES = PRAW.split('\n').map((line) => { const [k, en, zh, emo, kind] = line.split('|'); return { k, en, zh, emo, kind }; });
  const P = {}; PHRASES.forEach((p) => (P[p.k] = p));
  // 一問一答：別人說… → 你回答…（回答在 PHRASES 裡）
  const REPLIES = [['hello', 'hi'], ['goodmorning', 'goodmorning'], ['thankyou', 'welcome'], ['howareyou', 'fine'], ['yourname', 'imamy'],
    ['nicetomeet', 'nicetoo'], ['sorry', 'thatsok'], ['goodbye', 'bye'], ['birthday', 'thankyou'], ['merry', 'merry'], ['happynew', 'happynew']];
  // 什麼時候說：情境 → 用語
  const SITUATIONS = [
    ['早上到學校，看到老師', 'goodmorning'], ['下午在走廊遇到校長', 'goodafternoon'], ['放學了，跟同學說再見', 'goodbye'], ['放學和好朋友揮手', 'bye'],
    ['同學借你一枝鉛筆', 'thankyou'], ['同學跟你說謝謝', 'welcome'], ['想知道新同學叫什麼名字', 'yourname'], ['第一次見到新朋友', 'nicetomeet'],
    ['不小心踩到別人的腳', 'sorry'], ['朋友跟你說對不起', 'thatsok'], ['想問好朋友今天好不好', 'howareyou'], ['今天是媽媽的生日', 'birthday'],
    ['12 月 25 日看到聖誕樹', 'merry'], ['過年時見到爺爺奶奶', 'happynew'], ['萬聖節穿著南瓜裝去要糖果', 'trick'], ['老師說話時，要小朋友安靜', 'bequiet'],
    ['老師要小朋友站起來', 'standup'], ['老師稱讚你答對了', 'goodjob'], ['在路上看到朋友，想打招呼', 'hello'], ['老師要你到前面來', 'comehere'],
  ];

  // ---------- 圖 ----------
  // 墨水瓶（沒有適合的 emoji）、顏色顏料、數字點點都用程式畫
  const svgInk = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="38" y="10" width="24" height="16" rx="3" fill="#3d2c5e"/><path d="M28 34 Q28 26 36 26 H64 Q72 26 72 34 V82 Q72 90 64 90 H36 Q28 90 28 82 Z" fill="#cfe7ff" stroke="#3d2c5e" stroke-width="4"/><path d="M31 54 H69 V82 Q69 87 64 87 H36 Q31 87 31 82 Z" fill="#2b2d6e"/><ellipse cx="42" cy="44" rx="4" ry="8" fill="#fff" opacity=".7"/></svg>';
  const svgColor = (hex) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 12 C72 12 90 28 88 50 C86 66 72 62 66 70 C60 78 70 90 52 90 C28 90 12 72 12 50 C12 28 28 12 50 12 Z" fill="${hex}" stroke="#3d2c5e" stroke-width="4"/><circle cx="36" cy="36" r="7" fill="#fff" opacity="${hex === '#ffffff' ? 0 : 0.35}"/></svg>`;
  const svgNum = (n) => {
    const dots = []; const per = n > 5 ? 5 : n, rows = Math.ceil(n / 5);
    for (let i = 0; i < n; i++) { const r = Math.floor(i / 5), c = i % 5, inRow = r === rows - 1 ? n - r * 5 : per; dots.push(`<circle cx="${50 + (c - (inRow - 1) / 2) * 17}" cy="${rows === 1 ? 74 : 64 + r * 18}" r="7" fill="#ffb703" stroke="#3d2c5e" stroke-width="2.5"/>`); }
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="${rows === 1 ? 52 : 46}" text-anchor="middle" font-size="44" font-weight="800" fill="#3d2c5e" font-family="sans-serif">${n}</text>${dots.join('')}</svg>`;
  };
  const inner = (k) => {
    const w = W[k], p = P[k];
    if (w && w.cat === 'color') return svgColor(COLOR_HEX[k]);
    if (w && w.cat === 'number') return svgNum(NUM[k]);
    if (k === 'ink') return svgInk;
    const emo = (w && w.emo) || (p && p.emo) || '❓';
    return `<span class="emo">${E(emo)}</span>`;
  };
  // 有毛毛的圖就用圖（art/w_<代號>.png，讀得到才換掉 emoji），讀不到就留著 emoji
  const MUSE = new Set(WORDS.filter((w) => w.muse).map((w) => w.k).concat(PHRASES.filter((p) => p.emo && p.kind !== 'wish').map((p) => p.k)));
  // 讀不到的圖記下來，這次開著遊戲時不再去讀（省得每題都多問一次伺服器）
  const miss = new Set();
  const pic = (k, cls) => {
    const img = MUSE.has(k) && !DK.SINGLE_FILE && !miss.has(k) ? `<img alt="" src="art/w_${E(k)}.png" onload="this.parentNode.classList.add('ok')" onerror="window.DK.EN.miss.add('${E(k)}');this.remove()">` : '';
    return `<span class="enpic ${cls || ''}">${inner(k)}${img}</span>`;
  };
  const picAnswer = (k) => `${pic(k, 'small')} ${E((W[k] && W[k].en) || (P[k] && P[k].en) || k)}`;

  DK.EN = { LETTERS, LETTER_SAY, WORDS, W, PHRASES, P, REPLIES, SITUATIONS, COLOR_HEX, NUM, MUSE, miss, pic, picAnswer };
})(window.DK);
