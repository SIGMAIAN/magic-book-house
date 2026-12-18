// 美術：樣品階段用程式畫的 Q 版 SVG（魔法書屋世界觀）。
// 換圖方式：把 PNG 放進 art/ 資料夾，檔名用下面的 key（例如 art/fox.png；背景是 art/field_bg.jpg 這類 JPG），重新整理就會自動換上，程式不用改。
// 正式網站的 art/ 已經放了 3D 版的主角、怪物、頭目、小圖示和背景；這裡的 SVG 是備用（私人試玩頁也用這些）。
// 完整清單和每張圖的提示詞見 ART_PROMPTS.md。
(function (DK) {
  const O = '#3d2c5e'; // 外框：墨水紫
  const svg = (inner, vb = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${inner}</svg>`;
  const shadow = (cx = 50, cy = 93, rx = 26) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="4.5" fill="#000" opacity=".13"/>`;
  const eyes = (lx, rx, y, r = 3.6) => `<ellipse cx="${lx}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="#2a1f40"/><ellipse cx="${rx}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="#2a1f40"/><circle cx="${lx + 1.2}" cy="${y - 1.5}" r="${r * 0.38}" fill="#fff"/><circle cx="${rx + 1.2}" cy="${y - 1.5}" r="${r * 0.38}" fill="#fff"/>`;
  // 深色身體用的大白眼
  const wEyes = (lx, rx, y, r = 5) => `<circle cx="${lx}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${rx}" cy="${y}" r="${r}" fill="#fff"/>${eyes(lx + 0.6, rx + 0.6, y + 0.6, r * 0.6)}`;
  const sparkle = (x, y, s = 1, c = '#ffe27a') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="${c}" stroke="#e0a800" stroke-width="1"/>`;
  const starPath = (x, y, s = 1, fill = '#ffd166') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 L2.9 -3.6 L9.5 -3.1 L4.6 1.4 L6 8 L0 4.6 L-6 8 L-4.6 1.4 L-9.5 -3.1 L-2.9 -3.6 Z" fill="${fill}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
  // 幻想生物腳下的魔法陣
  const circle = (main = '#efe8ff', ring = '#a88bff') => `<ellipse cx="50" cy="86" rx="34" ry="8.5" fill="${main}" stroke="${O}" stroke-width="2.5"/><ellipse cx="50" cy="86" rx="25" ry="5.2" fill="none" stroke="${ring}" stroke-width="2" stroke-dasharray="4 3"/>`;
  const crown = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 6 L-14 -8 L-7 -1 L0 -12 L7 -1 L14 -8 L14 6 Z" fill="#ffd166" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="0" cy="-1" r="2.6" fill="#ef476f"/></g>`;

  const S = {};
  // 主角：小狐狸魔法師
  S.fox = svg(`${shadow(50, 95, 24)}
    <path d="M66 84 Q92 80 88 58 Q86 48 78 52 Q80 70 62 74 Z" fill="#ff9a3c" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M88 58 Q86 48 78 52 Q79 58 77 62 Q85 64 88 58 Z" fill="#fff"/>
    <path d="M35 70 Q50 64 65 70 L71 92 Q50 97 29 92 Z" fill="#7b5cff" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M30 89 Q50 94 70 89" fill="none" stroke="#ffd166" stroke-width="3"/>
    ${starPath(42, 82, 0.45, '#ffd166')}${starPath(59, 78, 0.35, '#ffd166')}
    <g stroke="${O}" stroke-width="2.3" stroke-linejoin="round">
      <path d="M26 48 L22 22 L42 36 Z" fill="#ff9a3c"/><path d="M74 48 L78 22 L58 36 Z" fill="#ff9a3c"/>
    </g>
    <path d="M27 42 L25 28 L36 36 Z M73 42 L75 28 L64 36 Z" fill="#ffd9b8"/>
    <ellipse cx="50" cy="54" rx="24" ry="20" fill="#ff9a3c" stroke="${O}" stroke-width="2.5"/>
    <path d="M30 60 Q38 74 50 72 Q62 74 70 60 Q62 64 56 60 Q50 66 44 60 Q38 64 30 60 Z" fill="#fff"/>
    ${eyes(41, 59, 53, 3.6)}
    <ellipse cx="33" cy="60" rx="4" ry="2.4" fill="#ffb199"/><ellipse cx="67" cy="60" rx="4" ry="2.4" fill="#ffb199"/>
    <ellipse cx="50" cy="61" rx="3.4" ry="2.4" fill="#2a1f40"/>
    <path d="M46 65 Q50 68.5 54 65" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M32 38 Q44 30 60 6 Q66 2 68 10 L68 38 Z" fill="#5b3fd1" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <ellipse cx="50" cy="38" rx="25" ry="5.5" fill="#7b5cff" stroke="${O}" stroke-width="2.4"/>
    ${starPath(54, 24, 0.6, '#ffd166')}${sparkle(40, 30, 0.45)}
    <g transform="rotate(-38 74 80)"><rect x="72" y="58" width="4" height="26" rx="2" fill="#a8743d" stroke="${O}" stroke-width="1.8"/></g>
    ${starPath(86, 62, 0.65, '#ffe27a')}${sparkle(94, 52, 0.5)}`, '0 0 104 100');

  // 怪物：墨水滴（一般）
  const inkDrop = (body, shine, extra = '') => `${shadow(50, 93, 26)}
    <g stroke="${O}" stroke-width="2.4" stroke-linecap="round"><line x1="38" y1="84" x2="36" y2="91"/><line x1="62" y1="84" x2="64" y2="91"/></g>
    <path d="M50 10 Q36 34 28 52 Q18 76 36 85 Q50 92 64 85 Q82 76 72 52 Q64 34 50 10 Z" fill="${body}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M40 34 Q34 46 33 56" fill="none" stroke="${shine}" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    ${wEyes(42, 60, 58, 6)}
    <ellipse cx="34" cy="68" rx="4" ry="2.4" fill="#ff9eb5" opacity=".85"/><ellipse cx="68" cy="68" rx="4" ry="2.4" fill="#ff9eb5" opacity=".85"/>
    <path d="M45 70 Q51 76 57 70" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
    ${extra}`;
  S.ink = svg(inkDrop('#4b4fc9', '#9fa6ff'));

  // 怪物：書蟲（跑得快）
  S.bookworm = svg(`${shadow(52, 92, 32)}
    <g stroke="${O}" stroke-width="2.4"><circle cx="22" cy="72" r="12" fill="#8ad65b"/><circle cx="37" cy="68" r="14" fill="#8ad65b"/></g>
    <g stroke="${O}" stroke-width="2.4" stroke-linecap="round"><line x1="20" y1="83" x2="20" y2="89"/><line x1="34" y1="81" x2="34" y2="89"/><line x1="50" y1="81" x2="50" y2="89"/><line x1="66" y1="81" x2="66" y2="89"/></g>
    <g transform="translate(29 50) rotate(-12)"><rect x="-13" y="-9" width="26" height="16" rx="2" fill="#ef476f" stroke="${O}" stroke-width="2"/><path d="M0 -9 V7" stroke="${O}" stroke-width="2"/><path d="M-10 -5 h7 M3 -5 h7 M-10 0 h7 M3 0 h7" stroke="#ffe0e8" stroke-width="1.6"/></g>
    <circle cx="62" cy="57" r="22" fill="#8ad65b" stroke="${O}" stroke-width="2.5"/>
    <path d="M56 36 Q52 22 45 20" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><circle cx="44" cy="20" r="3.6" fill="#ffd166" stroke="${O}" stroke-width="1.8"/>
    <path d="M70 36 Q75 22 83 21" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><circle cx="84" cy="21" r="3.6" fill="#ffd166" stroke="${O}" stroke-width="1.8"/>
    ${eyes(55, 70, 55, 3.4)}
    <g fill="none" stroke="${O}" stroke-width="2"><circle cx="55" cy="55" r="7"/><circle cx="70" cy="55" r="7"/><path d="M62 55 h1"/></g>
    <ellipse cx="50" cy="65" rx="3.6" ry="2.2" fill="#ff9eb5"/><ellipse cx="77" cy="65" rx="3.6" ry="2.2" fill="#ff9eb5"/>
    <path d="M58 66 Q63 72 68 66" fill="#fff" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M6 60 h8 M4 68 h8 M8 76 h6" stroke="#9fd8ff" stroke-width="2.6" stroke-linecap="round"/>`);

  // 怪物：胖墨水團（血多）
  S.inkblob = svg(`${shadow(50, 93, 36)}
    <path d="M18 70 Q10 40 34 26 Q50 16 66 26 Q90 40 82 70 Q86 84 76 86 Q72 78 68 86 Q58 92 50 86 Q42 92 34 86 Q28 78 24 86 Q14 84 18 70 Z" fill="#6a4fd6" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="30" cy="46" r="5" fill="#8a72ea"/><circle cx="70" cy="74" r="6" fill="#5a40c2"/><circle cx="32" cy="74" r="4" fill="#5a40c2"/>
    <path d="M36 32 Q30 40 30 48" fill="none" stroke="#b8a8ff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    ${wEyes(40, 60, 52, 6.4)}
    <ellipse cx="31" cy="63" rx="5" ry="3" fill="#ff9eb5" opacity=".85"/><ellipse cx="69" cy="63" rx="5" ry="3" fill="#ff9eb5" opacity=".85"/>
    <path d="M42 66 Q50 74 58 66" fill="#fff" stroke="#fff" stroke-width="1.6"/>
    <circle cx="86" cy="40" r="4" fill="#6a4fd6" stroke="${O}" stroke-width="1.8"/><circle cx="12" cy="52" r="3" fill="#6a4fd6" stroke="${O}" stroke-width="1.6"/>`);

  // 怪物：錯題菁英怪（發光、戴王冠）
  S.elite = svg(inkDrop('#ffc93c', '#fff3b0', '') + crown(50, 16, 0.85) + sparkle(14, 40, 0.8) + sparkle(88, 70, 0.7) + sparkle(84, 26, 0.55));

  // 第二階段新墨水怪
  // 紙飛機怪：用作業紙摺成的紙飛機，直線飛
  S.paperplane = svg(`<ellipse cx="46" cy="92" rx="22" ry="3.6" fill="#000" opacity=".1"/>
    <path d="M6 52 L94 30 L40 62 Z" fill="#fffaf0" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M40 62 L94 30 L52 80 Z" fill="#dfe7ff" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M40 62 L46 72 L52 80" fill="none" stroke="${O}" stroke-width="2"/>
    <path d="M18 50 h20 M22 55 h14" stroke="#9fd8ff" stroke-width="1.6"/>
    <path d="M62 40 Q60 50 66 52 Q74 52 72 42 Z" fill="#4b4fc9" opacity=".9"/>
    ${wEyes(56, 70, 46, 4.6)}
    <path d="M58 56 Q63 60 68 56" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M2 34 h10 M0 42 h8 M4 26 h6" stroke="#b8a8ff" stroke-width="2.6" stroke-linecap="round"/>`);
  // 書皮盾牌怪：墨水滴舉著一本書當盾牌
  S.bookcover = svg(inkDrop('#3d6fb8', '#9fd0ff', `
    <g transform="translate(70 62) rotate(-6)"><rect x="-16" y="-22" width="30" height="40" rx="4" fill="#3a86c8" stroke="${O}" stroke-width="2.6"/>
      <rect x="-12" y="-18" width="22" height="32" rx="2" fill="none" stroke="#ffd166" stroke-width="2"/>
      <path d="M-1 -10 L2 -3 L9 -3 L3 1 L5 8 L-1 4 L-7 8 L-5 1 L-11 -3 L-4 -3 Z" fill="#ffd166" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/></g>`));
  // 墨水泡泡怪：一顆大泡泡，打破會分裂
  const bubbleBody = (r) => `${shadow(50, 93, r * 0.8)}
    <circle cx="50" cy="${90 - r}" r="${r}" fill="#a88bff" fill-opacity=".85" stroke="${O}" stroke-width="2.6"/>
    <path d="M${50 - r * 0.6} ${90 - r * 1.3} Q${50 - r * 0.4} ${90 - r * 1.75} ${50 - r * 0.05} ${90 - r * 1.8}" fill="none" stroke="#fff" stroke-width="${r * 0.14}" stroke-linecap="round" opacity=".85"/>
    <circle cx="${50 + r * 0.55}" cy="${90 - r * 1.45}" r="${r * 0.1}" fill="#fff" opacity=".9"/>
    ${wEyes(50 - r * 0.32, 50 + r * 0.32, 90 - r * 0.95, r * 0.17)}
    <path d="M${50 - r * 0.16} ${90 - r * 0.6} Q50 ${90 - r * 0.42} ${50 + r * 0.16} ${90 - r * 0.6}" fill="#fff" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;
  S.bubble = svg(bubbleBody(38) + '<circle cx="14" cy="30" r="6" fill="#c9b8ff" stroke="#3d2c5e" stroke-width="1.6"/><circle cx="88" cy="22" r="4" fill="#c9b8ff" stroke="#3d2c5e" stroke-width="1.4"/>');
  S.bubblet = svg(bubbleBody(30));
  // 隱形墨怪：半透明的墨水小幽靈
  S.ghostink = svg(`${shadow(50, 93, 24)}
    <path d="M24 86 L24 46 Q24 16 50 16 Q76 16 76 46 L76 86 L68 79 L59 87 L50 79 L41 87 L32 79 Z" fill="#7d8bd6" fill-opacity=".75" stroke="${O}" stroke-width="2.6" stroke-linejoin="round" stroke-dasharray="6 3"/>
    <path d="M34 30 Q30 38 30 48" fill="none" stroke="#e0e6ff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    ${wEyes(41, 59, 46, 6)}
    <ellipse cx="50" cy="60" rx="4" ry="5" fill="#2a1f40"/>
    ${sparkle(84, 30, 0.6, '#e0e6ff')}${sparkle(14, 56, 0.45, '#e0e6ff')}`);
  // 算盤蟲：背著算盤的小蟲，停下來會縮成一團
  S.abacusbug = svg(`${shadow(50, 93, 32)}
    <g stroke="${O}" stroke-width="2.4" stroke-linecap="round"><line x1="28" y1="80" x2="26" y2="90"/><line x1="42" y1="82" x2="42" y2="90"/><line x1="58" y1="82" x2="58" y2="90"/><line x1="72" y1="80" x2="74" y2="90"/></g>
    <ellipse cx="50" cy="66" rx="34" ry="18" fill="#f2b45a" stroke="${O}" stroke-width="2.6"/>
    <rect x="22" y="40" width="50" height="26" rx="4" fill="#c98a4b" stroke="${O}" stroke-width="2.4"/>
    <rect x="26" y="44" width="42" height="18" rx="2" fill="#fff3dc" stroke="${O}" stroke-width="1.4"/>
    <g stroke="#a8743d" stroke-width="1.4"><line x1="26" y1="50" x2="68" y2="50"/><line x1="26" y1="57" x2="68" y2="57"/></g>
    ${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${31 + i * 8}" cy="50" rx="3.2" ry="2.6" fill="${['#ef476f', '#06d6a0', '#ffd166', '#7b5cff', '#ef476f'][i]}" stroke="${O}" stroke-width="1"/><ellipse cx="${31 + i * 8}" cy="57" rx="3.2" ry="2.6" fill="${['#ffd166', '#7b5cff', '#ef476f', '#06d6a0', '#ffd166'][i]}" stroke="${O}" stroke-width="1"/>`).join('')}
    <circle cx="80" cy="58" r="15" fill="#8ad65b" stroke="${O}" stroke-width="2.5"/>
    ${eyes(76, 86, 56, 2.8)}
    <path d="M77 63 Q81 66 85 63" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M76 44 Q72 34 66 33 M86 44 Q90 34 96 34" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`);
  // 第 4 關小頭目：大胃書蟲（很胖、張大嘴、肚子裡有書頁）
  S.glutton = svg(`${shadow(50, 94, 42)}
    <g stroke="${O}" stroke-width="2.6"><circle cx="16" cy="70" r="13" fill="#7cc84f"/><circle cx="32" cy="66" r="17" fill="#8ad65b"/></g>
    <circle cx="60" cy="56" r="34" fill="#8ad65b" stroke="${O}" stroke-width="2.8"/>
    <ellipse cx="58" cy="72" rx="20" ry="13" fill="#c9f0a8" stroke="${O}" stroke-width="2"/>
    <path d="M50 66 h14 M48 72 h18 M50 78 h14" stroke="#7cb85a" stroke-width="2" stroke-linecap="round"/>
    <path d="M50 22 Q44 8 34 6 M70 22 Q76 8 86 6" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="33" cy="6" r="4.4" fill="#ef476f" stroke="${O}" stroke-width="2"/><circle cx="87" cy="6" r="4.4" fill="#ef476f" stroke="${O}" stroke-width="2"/>
    ${wEyes(50, 70, 40, 7)}
    <path d="M42 30 L54 34 M78 30 L66 34" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M46 52 Q60 66 74 52 Q60 58 46 52 Z" fill="#ef476f" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M50 53 l2 3 l2 -2.4 M66 53 l2 2.4 l2 -3" fill="#fff" stroke="${O}" stroke-width="1"/>
    <g transform="translate(88 70) rotate(18)"><path d="M-8 -9 H5 L9 -5 V9 H-8 Z" fill="#fffaf0" stroke="${O}" stroke-width="2"/></g>`, '-4 -6 104 106');

  // 房間 Boss：算盤蟲王
  const beads = (y, cols) => cols.map((c, i) => `<ellipse cx="${24 + i * 9}" cy="${y}" rx="4.2" ry="3.4" fill="${c}" stroke="${O}" stroke-width="1.4"/>`).join('');
  S.boss = svg(`${shadow(50, 95, 42)}
    <rect x="8" y="48" width="84" height="40" rx="5" fill="#c98a4b" stroke="${O}" stroke-width="2.6"/>
    <rect x="14" y="54" width="72" height="28" rx="2" fill="#fff3dc" stroke="${O}" stroke-width="1.6"/>
    <g stroke="#a8743d" stroke-width="1.6"><line x1="14" y1="60" x2="86" y2="60"/><line x1="14" y1="68" x2="86" y2="68"/><line x1="14" y1="76" x2="86" y2="76"/></g>
    ${beads(60, ['#ef476f', '#ef476f', '#ffd166', '#06d6a0', '#7b5cff', '#ef476f', '#ffd166', '#06d6a0'])}
    ${beads(68, ['#06d6a0', '#ffd166', '#ffd166', '#ef476f', '#06d6a0', '#7b5cff', '#7b5cff', '#ffd166'])}
    ${beads(76, ['#7b5cff', '#06d6a0', '#ef476f', '#ffd166', '#ef476f', '#06d6a0', '#ffd166', '#7b5cff'])}
    <circle cx="50" cy="34" r="24" fill="#8ad65b" stroke="${O}" stroke-width="2.6"/>
    <path d="M38 13 Q32 2 24 2 M62 13 Q68 2 76 2" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="23" cy="2" r="4" fill="#ffd166" stroke="${O}" stroke-width="2"/><circle cx="77" cy="2" r="4" fill="#ffd166" stroke="${O}" stroke-width="2"/>
    ${crown(50, 10, 1.05)}
    ${eyes(41, 59, 32, 4.4)}
    <path d="M33 25 L45 28 M67 25 L55 28" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="31" cy="42" rx="5" ry="3" fill="#ff9eb5"/><ellipse cx="69" cy="42" rx="5" ry="3" fill="#ff9eb5"/>
    <path d="M40 44 Q50 54 60 44 Z" fill="#fff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M44 45 l2 3 l2 -3 M52 45 l2 3 l2 -3" fill="none" stroke="${O}" stroke-width="1.2"/>`, '-2 -8 104 108');

  // 幻想生物（每張卡＝一座魔法塔）
  S.c_dragon = svg(`${circle()}
    <path d="M66 74 Q84 76 86 62 Q80 66 72 64 Z" fill="#4fc7a2" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M30 50 Q14 36 18 26 Q28 34 38 44 Z M70 50 Q86 36 82 26 Q72 34 62 44 Z" fill="#b49bff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <ellipse cx="50" cy="68" rx="19" ry="16" fill="#5fd3b0" stroke="${O}" stroke-width="2.5"/>
    <ellipse cx="50" cy="71" rx="11" ry="10" fill="#fff3d6"/>
    <path d="M50 65 v12 M44 71 h12" stroke="#ef476f" stroke-width="3" stroke-linecap="round"/>
    <circle cx="50" cy="40" r="18" fill="#5fd3b0" stroke="${O}" stroke-width="2.5"/>
    <path d="M38 26 L34 14 L44 23 Z M62 26 L66 14 L56 23 Z" fill="#ffd166" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    ${eyes(43, 57, 39, 3.2)}
    <ellipse cx="37" cy="46" rx="3.4" ry="2" fill="#ff9eb5"/><ellipse cx="63" cy="46" rx="3.4" ry="2" fill="#ff9eb5"/>
    <path d="M45 48 Q50 52 55 48" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>`);
  S.c_hummingbird = svg(`${circle()}
    <path d="M44 52 Q20 30 10 40 Q22 50 40 58 Z" fill="#bde9ff" stroke="${O}" stroke-width="2" opacity=".95"/>
    <path d="M44 48 Q26 18 14 24 Q24 40 40 54 Z" fill="#dff4ff" stroke="${O}" stroke-width="2" opacity=".9"/>
    <path d="M50 74 L42 84 L52 80 L58 86 L56 74 Z" fill="#ff6fa0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="52" cy="58" rx="14" ry="18" fill="#ff8fc1" stroke="${O}" stroke-width="2.4"/>
    <ellipse cx="54" cy="62" rx="7" ry="10" fill="#ffe0ef"/>
    <circle cx="56" cy="38" r="13" fill="#4fc7a2" stroke="${O}" stroke-width="2.4"/>
    <path d="M68 38 L92 34 L68 42 Z" fill="#ffd166" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
    ${eyes(53, 63, 36, 2.6)}
    <text x="78" y="24" font-size="13" font-weight="700" fill="#7b5cff" font-family="sans-serif">1</text><text x="84" y="56" font-size="11" font-weight="700" fill="#ef476f" font-family="sans-serif">2</text>`);
  S.c_penguin = svg(`${circle('#eaf6ff', '#7cc6ff')}
    <ellipse cx="50" cy="60" rx="22" ry="26" fill="#3d4f7a" stroke="${O}" stroke-width="2.5"/>
    <ellipse cx="50" cy="66" rx="15" ry="18" fill="#fff"/>
    <path d="M28 58 Q18 66 24 76 Q30 70 32 64 Z M72 58 Q82 66 76 76 Q70 70 68 64 Z" fill="#3d4f7a" stroke="${O}" stroke-width="2"/>
    <path d="M30 50 Q50 58 70 50 L70 56 Q50 64 30 56 Z" fill="#7cc6ff" stroke="${O}" stroke-width="1.8"/>
    <path d="M64 56 l6 12 l-8 -2 Z" fill="#7cc6ff" stroke="${O}" stroke-width="1.6"/>
    ${eyes(43, 57, 42, 3)}
    <path d="M46 47 L54 47 L50 52 Z" fill="#ffb000" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <g stroke="#4ab2f0" stroke-width="2" stroke-linecap="round" transform="translate(50 70)"><line x1="0" y1="-7" x2="0" y2="7"/><line x1="-6" y1="-3.5" x2="6" y2="3.5"/><line x1="-6" y1="3.5" x2="6" y2="-3.5"/></g>
    <path d="M42 84 h7 M51 84 h7" stroke="#ffb000" stroke-width="3.4" stroke-linecap="round"/>
    ${sparkle(18, 36, 0.7, '#dff4ff')}${sparkle(84, 32, 0.6, '#dff4ff')}`);
  S.c_jellyfish = svg(`${circle()}
    <g fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round">
      <path d="M36 58 Q32 68 38 74 Q42 80 36 84"/><path d="M46 60 Q44 70 48 76 Q50 82 46 86"/><path d="M56 60 Q58 70 54 76 Q52 82 56 86"/><path d="M66 58 Q70 68 64 74 Q60 80 66 84"/>
    </g>
    <path d="M24 58 Q22 26 50 24 Q78 26 76 58 Q70 62 64 58 Q57 63 50 58 Q43 63 36 58 Q30 62 24 58 Z" fill="#c9a6ff" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M34 36 Q40 30 48 30" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>
    ${eyes(42, 58, 46, 3.2)}
    <ellipse cx="35" cy="52" rx="3.6" ry="2" fill="#ff9eb5"/><ellipse cx="65" cy="52" rx="3.6" ry="2" fill="#ff9eb5"/>
    <path d="M46 53 Q50 56 54 53" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>
    <g fill="#e3f4ff" stroke="#7cc6ff" stroke-width="1.8"><circle cx="16" cy="30" r="6"/><circle cx="84" cy="22" r="5"/><circle cx="86" cy="44" r="3.5"/><circle cx="12" cy="50" r="3"/></g>`);
  S.c_fairy = svg(`${circle('#eafff3', '#6fdca5')}
    <g stroke="${O}" stroke-width="2" opacity=".95">
      <ellipse cx="30" cy="44" rx="14" ry="20" fill="#d8fff0" transform="rotate(-24 30 44)"/><ellipse cx="70" cy="44" rx="14" ry="20" fill="#d8fff0" transform="rotate(24 70 44)"/>
      <ellipse cx="32" cy="66" rx="9" ry="12" fill="#ffe6f2" transform="rotate(-30 32 66)"/><ellipse cx="68" cy="66" rx="9" ry="12" fill="#ffe6f2" transform="rotate(30 68 66)"/>
    </g>
    <path d="M40 66 Q50 60 60 66 L64 84 Q50 88 36 84 Z" fill="#7ee0a8" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>
    <circle cx="50" cy="48" r="16" fill="#ffe8d4" stroke="${O}" stroke-width="2.4"/>
    <path d="M34 44 Q36 28 50 28 Q64 28 66 44 Q60 36 50 38 Q40 36 34 44 Z" fill="#6fdca5" stroke="${O}" stroke-width="2"/>
    <g transform="translate(50 26)"><circle r="5" fill="#ff8fc1" stroke="${O}" stroke-width="1.6"/><circle r="2" fill="#ffd166"/></g>
    ${eyes(44, 56, 49, 2.8)}
    <ellipse cx="39" cy="55" rx="3" ry="1.8" fill="#ff9eb5"/><ellipse cx="61" cy="55" rx="3" ry="1.8" fill="#ff9eb5"/>
    <path d="M47 56 Q50 59 53 56" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M78 66 c-4 -6 -12 -2 -8 4 l8 8 l8 -8 c4 -6 -4 -10 -8 -4 Z" fill="#ff6f91" stroke="${O}" stroke-width="1.8"/>`);
  S.c_owl = svg(`${circle()}
    <ellipse cx="50" cy="60" rx="24" ry="26" fill="#a9784b" stroke="${O}" stroke-width="2.5"/>
    <ellipse cx="50" cy="68" rx="15" ry="16" fill="#f4dcb4"/>
    <path d="M40 64 q3 3 6 0 M54 64 q3 3 6 0 M46 72 q3 3 6 0" fill="none" stroke="#c99b63" stroke-width="1.8"/>
    <path d="M28 40 L26 24 L40 34 Z M72 40 L74 24 L60 34 Z" fill="#a9784b" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="40" cy="46" r="10" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="60" cy="46" r="10" fill="#fff" stroke="${O}" stroke-width="2"/>
    ${eyes(40, 60, 46, 3.8)}
    <circle cx="60" cy="46" r="12" fill="none" stroke="#ffd166" stroke-width="2.6"/><path d="M71 52 Q76 60 72 70" fill="none" stroke="#ffd166" stroke-width="1.6"/>
    <path d="M46 54 L54 54 L50 60 Z" fill="#ffb000" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M26 60 Q18 70 26 80 M74 60 Q82 70 74 80" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
    ${starPath(84, 22, 0.5, '#ffd166')}`);
  S.c_pegasus = svg(`${circle()}
    <path d="M38 56 Q16 40 14 24 Q30 30 44 46 Z M62 56 Q84 40 86 24 Q70 30 56 46 Z" fill="#fff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M22 34 Q30 38 36 44 M78 34 Q70 38 64 44" fill="none" stroke="#c9b6ff" stroke-width="2"/>
    <ellipse cx="50" cy="68" rx="18" ry="14" fill="#fff" stroke="${O}" stroke-width="2.5"/>
    <g stroke="${O}" stroke-width="2.2" stroke-linecap="round"><line x1="40" y1="78" x2="40" y2="86"/><line x1="60" y1="78" x2="60" y2="86"/></g>
    <ellipse cx="50" cy="42" rx="15" ry="16" fill="#fff" stroke="${O}" stroke-width="2.5"/>
    <ellipse cx="50" cy="51" rx="10" ry="6" fill="#ffe3f2" stroke="${O}" stroke-width="1.6"/>
    <path d="M38 30 Q42 18 56 22 Q50 26 52 32 Q44 26 38 30 Z" fill="#a88bff" stroke="${O}" stroke-width="1.8"/>
    <path d="M42 28 L40 18 L47 25 Z M58 28 L60 18 L53 25 Z" fill="#fff" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
    ${eyes(44, 56, 41, 2.8)}
    <circle cx="47" cy="51" r="1.2" fill="${O}"/><circle cx="53" cy="51" r="1.2" fill="${O}"/>
    <path d="M14 70 q8 -8 16 0 q8 8 16 0 M58 72 q8 -8 16 0 q6 6 12 0" fill="none" stroke="#7cc6ff" stroke-width="2.6" stroke-linecap="round"/>`);
  S.c_turtle = svg(`${circle()}
    <ellipse cx="22" cy="68" rx="9" ry="8" fill="#7ee0a8" stroke="${O}" stroke-width="2.2"/>
    ${eyes(19, 25, 66, 1.8)}
    <g stroke="${O}" stroke-width="2.2"><ellipse cx="34" cy="80" rx="6" ry="4" fill="#7ee0a8"/><ellipse cx="66" cy="80" rx="6" ry="4" fill="#7ee0a8"/></g>
    <path d="M26 76 Q26 44 50 40 Q74 44 76 76 Z" fill="#5b7cff" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M50 40 V76" stroke="${O}" stroke-width="2.2"/>
    <path d="M30 72 Q30 50 48 45 V72 Z M70 72 Q70 50 52 45 V72 Z" fill="#fff8e6" stroke="${O}" stroke-width="1.6"/>
    <path d="M34 54 h10 M34 60 h11 M34 66 h11 M56 54 h10 M55 60 h11 M55 66 h11" stroke="#c9b6ff" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M22 78 Q50 84 78 78" fill="none" stroke="#ffd166" stroke-width="3"/>
    <path d="M78 34 L90 30 L90 44 Q90 54 84 58 Q78 54 78 44 Z" fill="#ffd166" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`);
  S.c_kingdragon = svg(`<ellipse cx="50" cy="88" rx="38" ry="9" fill="#fff3c2" stroke="${O}" stroke-width="2.5"/><ellipse cx="50" cy="88" rx="28" ry="5.5" fill="none" stroke="#ffb000" stroke-width="2" stroke-dasharray="4 3"/>
    <path d="M70 78 Q96 80 96 58 Q88 64 78 62 Z" fill="#ffc93c" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>
    <path d="M30 52 Q4 34 8 14 Q24 24 40 42 Z M70 52 Q96 34 92 14 Q76 24 60 42 Z" fill="#ff8f5a" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>
    <path d="M14 22 Q24 30 32 40 M86 22 Q76 30 68 40" fill="none" stroke="#ffd0a8" stroke-width="2"/>
    <ellipse cx="50" cy="70" rx="22" ry="17" fill="#ffc93c" stroke="${O}" stroke-width="2.6"/>
    <ellipse cx="50" cy="73" rx="13" ry="11" fill="#fff3d6"/>
    <text x="50" y="78" text-anchor="middle" font-size="12" font-weight="700" fill="#ef476f" font-family="sans-serif">9×9</text>
    <circle cx="50" cy="40" r="20" fill="#ffc93c" stroke="${O}" stroke-width="2.6"/>
    <path d="M36 26 L30 12 L42 22 Z M64 26 L70 12 L58 22 Z" fill="#fff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    ${crown(50, 18, 0.8)}
    ${eyes(42, 58, 40, 3.4)}
    <ellipse cx="35" cy="47" rx="3.6" ry="2.2" fill="#ff9eb5"/><ellipse cx="65" cy="47" rx="3.6" ry="2.2" fill="#ff9eb5"/>
    <path d="M44 49 Q50 54 56 49" fill="none" stroke="${O}" stroke-width="1.9" stroke-linecap="round"/>
    ${sparkle(12, 60, 0.8)}${sparkle(90, 8, 0.6)}`);

  // 文字之書的國語生物（代替圖：毛毛的 3D 圖放進 art/ 後會自動換掉）
  S.c_crane = svg(`${circle('#fff8ec', '#ffb703')}
    <path d="M50 64 L14 40 L40 70 Z" fill="#fff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M50 64 L86 36 L60 70 Z" fill="#ffe3ec" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M38 72 L50 56 L64 72 L50 80 Z" fill="#fff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M50 56 L56 34 L66 30 L60 40 Z" fill="#fff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="60" cy="35" r="1.8" fill="${O}"/><path d="M66 30 L72 31 L66 33 Z" fill="#ef476f"/>
    <path d="M24 46 l8 6 M74 44 l-8 6" stroke="#ffb703" stroke-width="1.6"/>`);
  S.c_koi = svg(`${circle('#eaf7ff', '#7cc6ff')}
    <path d="M24 60 Q40 40 62 50 Q74 56 80 60 Q74 64 62 70 Q40 80 24 60 Z" fill="#fff4ea" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M38 52 Q46 48 52 54 Q44 60 38 52 Z M50 66 Q58 62 64 66 Q56 72 50 66 Z" fill="#ff7a59"/>
    <path d="M24 60 L10 48 L14 60 L10 72 Z" fill="#ff7a59" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M50 46 Q56 36 64 44" fill="#ffb38f" stroke="${O}" stroke-width="2"/>
    ${eyes(68, 73, 57, 2.6)}
    <path d="M76 62 Q80 63 79 66" fill="none" stroke="${O}" stroke-width="1.6"/>
    <circle cx="84" cy="44" r="3" fill="#fff" stroke="#7cc6ff" stroke-width="1.4"/><circle cx="88" cy="34" r="2" fill="#fff" stroke="#7cc6ff" stroke-width="1.2"/>`);
  S.c_panda = svg(`${circle('#f2fff0', '#7ee0a8')}
    <ellipse cx="50" cy="70" rx="20" ry="16" fill="#fff" stroke="${O}" stroke-width="2.5"/>
    <circle cx="50" cy="42" r="18" fill="#fff" stroke="${O}" stroke-width="2.5"/>
    <circle cx="35" cy="27" r="6" fill="${O}"/><circle cx="65" cy="27" r="6" fill="${O}"/>
    <ellipse cx="42" cy="42" rx="5" ry="6" fill="${O}"/><ellipse cx="58" cy="42" rx="5" ry="6" fill="${O}"/>
    <circle cx="43" cy="41" r="1.8" fill="#fff"/><circle cx="59" cy="41" r="1.8" fill="#fff"/>
    <ellipse cx="50" cy="50" rx="3" ry="2" fill="${O}"/>
    <g transform="translate(66 54) rotate(12)"><rect x="0" y="0" width="22" height="26" rx="2" fill="#e8c88a" stroke="${O}" stroke-width="2"/><path d="M5 0 V26 M11 0 V26 M17 0 V26" stroke="#b08a4a" stroke-width="1.4"/></g>
    <ellipse cx="34" cy="70" rx="6" ry="8" fill="${O}"/>`);
  S.c_qilin = svg(`<ellipse cx="50" cy="88" rx="38" ry="9" fill="#fff3c2" stroke="${O}" stroke-width="2.5"/><ellipse cx="50" cy="88" rx="28" ry="5.5" fill="none" stroke="#ffb000" stroke-width="2" stroke-dasharray="4 3"/>
    <path d="M70 76 Q92 74 94 58 Q86 64 78 62 Z" fill="#ff8f5a" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>
    <ellipse cx="50" cy="70" rx="22" ry="16" fill="#7ee0c8" stroke="${O}" stroke-width="2.6"/>
    <ellipse cx="50" cy="72" rx="12" ry="10" fill="#fff3d6"/>
    <text x="50" y="77" text-anchor="middle" font-size="12" font-weight="700" fill="#ef476f" font-family="sans-serif">字</text>
    <circle cx="50" cy="40" r="19" fill="#7ee0c8" stroke="${O}" stroke-width="2.6"/>
    <path d="M42 24 Q38 10 46 6 Q46 16 48 22 Z M58 24 Q62 10 54 6 Q54 16 52 22 Z" fill="#ffd166" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M32 30 Q22 26 24 18 Q30 24 36 26 Z M68 30 Q78 26 76 18 Q70 24 64 26 Z" fill="#ff8f5a" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
    ${eyes(42, 58, 40, 3.2)}
    <ellipse cx="35" cy="47" rx="3.6" ry="2.2" fill="#ff9eb5"/><ellipse cx="65" cy="47" rx="3.6" ry="2.2" fill="#ff9eb5"/>
    <path d="M44 49 Q50 54 56 49" fill="none" stroke="${O}" stroke-width="1.9" stroke-linecap="round"/>
    ${sparkle(12, 60, 0.8)}${sparkle(90, 10, 0.6)}`);

  // 星語之書的英語生物（代替圖：毛毛的 3D 圖放進 art/ 後會自動換掉）
  S.c_bee = svg(`${circle('#eef8ff', '#4ab2f0')}
    <ellipse cx="34" cy="40" rx="14" ry="10" fill="#e6f6ff" stroke="${O}" stroke-width="2" opacity=".95" transform="rotate(-25 34 40)"/>
    <ellipse cx="62" cy="38" rx="14" ry="10" fill="#e6f6ff" stroke="${O}" stroke-width="2" opacity=".95" transform="rotate(25 62 38)"/>
    <ellipse cx="48" cy="62" rx="22" ry="17" fill="#ffd166" stroke="${O}" stroke-width="2.5"/>
    <path d="M38 47 Q36 62 38 77 M50 45 Q48 62 50 79 M60 48 Q58 62 60 76" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    <circle cx="70" cy="56" r="13" fill="#ffd166" stroke="${O}" stroke-width="2.4"/>
    ${eyes(66, 75, 55, 2.8)}
    <ellipse cx="78" cy="61" rx="2.6" ry="1.6" fill="#ff9eb5"/>
    <path d="M66 44 Q64 34 58 32 M74 44 Q78 34 84 32" fill="none" stroke="${O}" stroke-width="1.8"/>
    ${starPath(58, 31, 0.35, '#ffe27a')}${starPath(85, 31, 0.35, '#ffe27a')}
    <path d="M26 62 L18 64 L26 66 Z" fill="${O}"/>${sparkle(16, 40, 0.6)}${sparkle(88, 76, 0.5)}`);
  S.c_dolphin = svg(`${circle('#e8f7ff', '#4ab2f0')}
    <path d="M18 64 Q26 40 54 42 Q76 44 84 58 Q78 62 70 62 Q60 74 40 72 Q26 72 18 64 Z" fill="#7cc6ff" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M30 66 Q50 74 70 62 Q56 70 40 70 Z" fill="#e8f7ff"/>
    <path d="M46 42 Q52 30 60 34 Q56 38 56 44 Z" fill="#5aa9e8" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M18 64 L6 54 L10 66 L6 78 Z" fill="#5aa9e8" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    ${eyes(70, 76, 52, 2.4)}
    <ellipse cx="76" cy="58" rx="2.6" ry="1.5" fill="#ff9eb5"/>
    <g fill="${O}"><ellipse cx="80" cy="30" rx="3.4" ry="2.6"/><rect x="82.6" y="16" width="1.8" height="14"/><path d="M84.4 16 Q90 18 89 24 Q87 20 84.4 20 Z"/></g>
    <g fill="#4ab2f0"><ellipse cx="66" cy="22" rx="2.6" ry="2"/><rect x="68" y="12" width="1.5" height="10"/></g>
    <circle cx="90" cy="44" r="3" fill="#fff" stroke="#7cc6ff" stroke-width="1.4"/>`);
  S.c_blockbear = svg(`${circle('#fff6e8', '#f4a261')}
    <ellipse cx="44" cy="68" rx="18" ry="16" fill="#c98b55" stroke="${O}" stroke-width="2.5"/>
    <circle cx="44" cy="40" r="17" fill="#c98b55" stroke="${O}" stroke-width="2.5"/>
    <circle cx="30" cy="27" r="6" fill="#c98b55" stroke="${O}" stroke-width="2.2"/><circle cx="58" cy="27" r="6" fill="#c98b55" stroke="${O}" stroke-width="2.2"/>
    <circle cx="30" cy="27" r="2.8" fill="#f2c9a0"/><circle cx="58" cy="27" r="2.8" fill="#f2c9a0"/>
    <ellipse cx="44" cy="47" rx="8" ry="6" fill="#f2c9a0"/>
    ${eyes(38, 50, 39, 2.8)}
    <ellipse cx="44" cy="45" rx="2.6" ry="1.9" fill="${O}"/>
    <g stroke="${O}" stroke-width="2" font-family="sans-serif" font-weight="800" font-size="12" text-anchor="middle">
      <rect x="62" y="64" width="18" height="18" rx="2" fill="#ef476f"/><rect x="80" y="64" width="16" height="18" rx="2" fill="#4ab2f0"/><rect x="70" y="46" width="18" height="18" rx="2" fill="#ffd166"/>
    </g>
    <g font-family="sans-serif" font-weight="800" font-size="12" text-anchor="middle" fill="#fff"><text x="71" y="78">A</text><text x="88" y="78">B</text><text x="79" y="60" fill="${O}">C</text></g>`);
  S.c_unicorn = svg(`<ellipse cx="50" cy="88" rx="38" ry="9" fill="#e8f4ff" stroke="${O}" stroke-width="2.5"/><ellipse cx="50" cy="88" rx="28" ry="5.5" fill="none" stroke="#4ab2f0" stroke-width="2" stroke-dasharray="4 3"/>
    <path d="M70 72 Q92 70 92 52 Q84 60 76 58 Z" fill="#c9a7ff" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>
    <ellipse cx="50" cy="70" rx="22" ry="15" fill="#f4f1ff" stroke="${O}" stroke-width="2.6"/>
    ${starPath(44, 70, 0.5, '#ffe27a')}${starPath(56, 66, 0.35, '#7cc6ff')}
    <circle cx="50" cy="42" r="18" fill="#f4f1ff" stroke="${O}" stroke-width="2.6"/>
    <path d="M46 26 L50 4 L54 26 Z" fill="#ffd166" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M47 20 L53 18 M47.6 13 L52.4 11" stroke="#e0a800" stroke-width="1.4"/>
    <path d="M34 28 Q26 36 30 52 Q34 40 40 34 Q36 46 40 56 Q42 42 46 34 Z" fill="#7cc6ff" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M36 28 L30 18 L42 25 Z M64 28 L70 18 L58 25 Z" fill="#f4f1ff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    ${eyes(44, 58, 42, 3.2)}
    <ellipse cx="38" cy="49" rx="3.4" ry="2.1" fill="#ff9eb5"/><ellipse cx="64" cy="49" rx="3.4" ry="2.1" fill="#ff9eb5"/>
    <path d="M47 51 Q51 55 55 51" fill="none" stroke="${O}" stroke-width="1.9" stroke-linecap="round"/>
    ${sparkle(12, 58, 0.8)}${sparkle(88, 12, 0.6)}${sparkle(20, 20, 0.5, '#bfe6ff')}`);

  // 小圖示
  // 書頁（守塔關的生命，被墨水怪偷走就少一張）
  S.page = svg(`<path d="M22 10 H64 L80 26 V90 H22 Z" fill="#fffaf0" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/><path d="M64 10 V26 H80" fill="#efe2c8" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <text x="50" y="52" text-anchor="middle" font-size="22" font-weight="700" fill="#7b5cff" font-family="sans-serif">123</text>
    <path d="M32 64 H70 M32 74 H62" stroke="#c9b6ff" stroke-width="4" stroke-linecap="round"/>`);
  // 神秘書頁（卡包）
  S.pack = svg(`<path d="M16 14 Q50 4 84 14 V88 Q50 96 16 88 Z" fill="#7b5cff" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M24 20 Q50 12 76 20 V82 Q50 89 24 82 Z" fill="none" stroke="#ffd166" stroke-width="2.4" stroke-dasharray="5 4"/>
    <circle cx="50" cy="52" r="17" fill="#fff6d6" stroke="${O}" stroke-width="2.6"/>
    <text x="50" y="61" text-anchor="middle" font-size="26" font-weight="700" fill="#7b5cff" font-family="sans-serif">?</text>
    ${sparkle(26, 30, 0.9)}${sparkle(76, 74, 0.8)}${sparkle(74, 28, 0.55)}`);
  // 書頁碎片
  S.fragment = svg(`<path d="M20 16 L70 12 L80 40 L70 48 L82 64 L66 88 L18 84 L26 62 L16 48 L26 34 Z" fill="#fff6dd" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M30 32 H62 M30 44 H58 M32 56 H64 M30 68 H54" stroke="#c9b6ff" stroke-width="3.6" stroke-linecap="round"/>
    ${sparkle(76, 20, 0.9)}`);
  S.star = svg(`<path d="M50 8 L61 36 L91 38 L68 57 L76 87 L50 70 L24 87 L32 57 L9 38 L39 36 Z" fill="#ffd166" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`);
  S.star_empty = svg(`<path d="M50 8 L61 36 L91 38 L68 57 L76 87 L50 70 L24 87 L32 57 L9 38 L39 36 Z" fill="#ebe4f7" stroke="#b7a9d6" stroke-width="4" stroke-linejoin="round"/>`);
  S.lock = svg(`<rect x="22" y="44" width="56" height="44" rx="8" fill="#ffd166" stroke="${O}" stroke-width="3.5"/><path d="M34 44 v-12 a16 16 0 0 1 32 0 v12" fill="none" stroke="${O}" stroke-width="7"/><circle cx="50" cy="64" r="6" fill="${O}"/>`);

  // 其他主角：小貓咪、貓頭鷹、小熊魔法師（和小狐狸同一種畫法：魔法袍、尖帽、星星魔杖）
  const wizard = ({ back = '', ears = '', head, face, robe, robeDark, trim = '#ffd166' }) => svg(`${shadow(50, 95, 24)}
    ${back}
    <path d="M35 70 Q50 64 65 70 L71 92 Q50 97 29 92 Z" fill="${robe}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M30 89 Q50 94 70 89" fill="none" stroke="${trim}" stroke-width="3"/>
    ${starPath(42, 82, 0.45, '#ffd166')}${starPath(59, 78, 0.35, '#ffd166')}
    ${ears}${head}${face}
    <path d="M32 38 Q44 30 60 6 Q66 2 68 10 L68 38 Z" fill="${robeDark}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <ellipse cx="50" cy="38" rx="25" ry="5.5" fill="${robe}" stroke="${O}" stroke-width="2.4"/>
    ${starPath(54, 24, 0.6, '#ffd166')}${sparkle(40, 30, 0.45)}
    <g transform="rotate(-38 74 80)"><rect x="72" y="58" width="4" height="26" rx="2" fill="#a8743d" stroke="${O}" stroke-width="1.8"/></g>
    ${starPath(86, 62, 0.65, '#ffe27a')}${sparkle(94, 52, 0.5)}`, '0 0 104 100');
  const cheeks = `<ellipse cx="33" cy="60" rx="4" ry="2.4" fill="#ffb199"/><ellipse cx="67" cy="60" rx="4" ry="2.4" fill="#ffb199"/>`;
  const smile = `<path d="M46 65 Q50 68.5 54 65" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>`;
  // 小貓咪魔法師：灰白貓、薄荷綠魔法袍
  S.cat = wizard({
    robe: '#4fc7a2', robeDark: '#2f9e7e',
    back: `<path d="M66 86 Q90 86 86 66 Q84 58 90 54" fill="none" stroke="${O}" stroke-width="7.5" stroke-linecap="round"/><path d="M66 86 Q90 86 86 66 Q84 58 90 54" fill="none" stroke="#b8b0cc" stroke-width="4.5" stroke-linecap="round"/>`,
    ears: `<g stroke="${O}" stroke-width="2.3" stroke-linejoin="round"><path d="M28 50 L28 26 L44 38 Z" fill="#b8b0cc"/><path d="M72 50 L72 26 L56 38 Z" fill="#b8b0cc"/></g><path d="M30 44 L30 32 L38 38 Z M70 44 L70 32 L62 38 Z" fill="#ffc2d4"/>`,
    head: `<ellipse cx="50" cy="55" rx="24" ry="19" fill="#b8b0cc" stroke="${O}" stroke-width="2.5"/><path d="M50 40 L50 46 M44 41 L45 46 M56 41 L55 46" stroke="#8c83a6" stroke-width="2" stroke-linecap="round"/><ellipse cx="50" cy="64" rx="11" ry="7" fill="#fff"/>`,
    face: `${eyes(41, 59, 54, 3.6)}${cheeks}<path d="M48 60 L52 60 L50 62.5 Z" fill="#ff8fab" stroke="${O}" stroke-width="1"/>${smile}
      <path d="M26 60 L36 62 M26 66 L36 65 M74 60 L64 62 M74 66 L64 65" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/>`,
  });
  // 貓頭鷹魔法師：棕色貓頭鷹、藍色魔法袍
  S.owl = wizard({
    robe: '#5b7cff', robeDark: '#3d58d6',
    back: `<path d="M28 66 Q16 76 24 88 Q30 80 34 74 Z M72 66 Q84 76 76 88 Q70 80 66 74 Z" fill="#a8743d" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>`,
    ears: `<g stroke="${O}" stroke-width="2.3" stroke-linejoin="round"><path d="M30 46 L24 30 L40 38 Z" fill="#a8743d"/><path d="M70 46 L76 30 L60 38 Z" fill="#a8743d"/></g>`,
    head: `<ellipse cx="50" cy="55" rx="25" ry="20" fill="#c48a5a" stroke="${O}" stroke-width="2.5"/>
      <circle cx="40" cy="55" r="9" fill="#fff6e0" stroke="${O}" stroke-width="1.8"/><circle cx="60" cy="55" r="9" fill="#fff6e0" stroke="${O}" stroke-width="1.8"/>`,
    face: `${eyes(40, 60, 55, 4)}<path d="M46 62 L54 62 L50 69 Z" fill="#ffb000" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M44 72 l2 2 l2 -2 M52 72 l2 2 l2 -2" fill="none" stroke="#8a5a2e" stroke-width="1.4" stroke-linecap="round"/>`,
  });
  // 小熊魔法師：咖啡色小熊、莓果紅魔法袍
  S.bear = wizard({
    robe: '#ef476f', robeDark: '#c8304f',
    ears: `<circle cx="30" cy="40" r="9" fill="#b07a4f" stroke="${O}" stroke-width="2.3"/><circle cx="70" cy="40" r="9" fill="#b07a4f" stroke="${O}" stroke-width="2.3"/><circle cx="30" cy="40" r="4.5" fill="#e8b98f"/><circle cx="70" cy="40" r="4.5" fill="#e8b98f"/>`,
    head: `<ellipse cx="50" cy="55" rx="24" ry="20" fill="#b07a4f" stroke="${O}" stroke-width="2.5"/><ellipse cx="50" cy="63" rx="11" ry="8" fill="#e8c9a6"/>`,
    face: `${eyes(40, 60, 53, 3.6)}${cheeks}<ellipse cx="50" cy="60" rx="4" ry="2.8" fill="#2a1f40"/>${smile}`,
  });
  // 第三階段：四種稀有度的蛋（暫代圖；放了 art/egg_1.png～egg_4.png 會自動換掉）
  const EGG_D = 'M50 10 C70 10 84 40 84 60 C84 80 69 92 50 92 C31 92 16 80 16 60 C16 40 30 10 50 10 Z';
  const egg = (fill, shade, deco) => svg(`${shadow(50, 94, 28)}<path d="${EGG_D}" fill="${fill}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M30 70 C34 84 50 88 62 86 C52 82 40 78 30 70 Z" fill="${shade}" opacity=".55"/>${deco}
    <ellipse cx="36" cy="34" rx="6" ry="10" fill="#fff" opacity=".55" transform="rotate(25 36 34)"/>`);
  const dots = (c) => [[38, 52, 4], [60, 40, 3.5], [64, 64, 5], [44, 74, 3.5], [52, 24, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${O}" stroke-width="1"/>`).join('');
  S.egg_1 = egg('#fff4dc', '#e8cf9a', dots('#ffd166'));
  S.egg_2 = egg('#d8efff', '#9ccaf0', starPath(40, 52, 0.7, '#f2f5ff') + starPath(62, 38, 0.55, '#f2f5ff') + starPath(60, 70, 0.75, '#f2f5ff'));
  S.egg_3 = egg('#e6dbff', '#b9a3f0', sparkle(38, 50, 1.1, '#fff') + sparkle(62, 36, 0.8, '#fff') + sparkle(60, 68, 1.2, '#ffe27a') + sparkle(42, 76, 0.7, '#fff') + sparkle(52, 24, 0.6, '#ffe27a'));
  S.egg_4 = egg('#ffd84d', '#e0a800', `<g font-family="Arial, sans-serif" font-weight="700" fill="#fff6d0" stroke="${O}" stroke-width="1" text-anchor="middle"><text x="40" y="56" font-size="16">9</text><text x="62" y="44" font-size="12">×</text><text x="62" y="74" font-size="16">9</text></g>` + crown(50, 18, 0.55));
  DK.EGG_KEYS = ['egg_1', 'egg_2', 'egg_3', 'egg_4'];

  // 我的書房：家具（圖的底部中間就是家具站的位置）、蛋籃、戰利品。毛毛的 3D 圖放進 art/ 就會換掉。
  const fl = (rx = 36) => shadow(50, 95, rx);
  S.f_desk = svg(`${fl(40)}
    <path d="M14 52 H86 V60 H14 Z" fill="#c98a55" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M18 60 V94 M82 60 V94" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M18 60 V94 M82 60 V94" stroke="#b5763f" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M58 60 H80 V80 H58 Z" fill="#d9a06a" stroke="${O}" stroke-width="2.2"/><circle cx="69" cy="70" r="2.4" fill="#ffd166" stroke="${O}" stroke-width="1"/>
    <path d="M24 52 L30 36 L48 36 L44 52 Z" fill="#7b5cff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M30 36 L48 36 L52 40 L34 40 Z" fill="#fff6dd" stroke="${O}" stroke-width="1.4"/>
    <path d="M52 52 V40 Q58 34 66 40 V52" fill="#fff" stroke="${O}" stroke-width="2"/><path d="M66 42 L76 30" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><circle cx="77" cy="29" r="2.6" fill="#ef476f"/>`);
  S.f_shelf = svg(`${fl(34)}
    <path d="M20 10 H80 V94 H20 Z" fill="#c98a55" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M25 15 H75 V89 H25 Z" fill="#8f5a33"/>
    <path d="M25 37 H75 M25 63 H75" stroke="${O}" stroke-width="3"/>
    ${[[28, '#ef476f'], [35, '#ffd166'], [42, '#7b5cff'], [49, '#06d6a0'], [58, '#7cc6ff']].map(([x, c], i) => `<rect x="${x}" y="${18 + (i % 2) * 2}" width="6" height="${17 - (i % 2) * 2}" rx="1" fill="${c}" stroke="${O}" stroke-width="1.2"/>`).join('')}
    ${[[30, '#ffd166'], [37, '#ef476f'], [44, '#7cc6ff'], [62, '#7b5cff'], [69, '#06d6a0']].map(([x, c], i) => `<rect x="${x}" y="${44 + (i % 2) * 2}" width="6" height="${17 - (i % 2) * 2}" rx="1" fill="${c}" stroke="${O}" stroke-width="1.2"/>`).join('')}
    ${[[28, '#06d6a0'], [35, '#7b5cff'], [55, '#ffd166'], [62, '#ef476f']].map(([x, c]) => `<rect x="${x}" y="70" width="6" height="17" rx="1" fill="${c}" stroke="${O}" stroke-width="1.2"/>`).join('')}
    ${sparkle(46, 78, 0.8)}`);
  S.f_rug = svg(`<ellipse cx="50" cy="80" rx="47" ry="16" fill="#ff9fb8" stroke="${O}" stroke-width="2.6"/>
    <ellipse cx="50" cy="80" rx="37" ry="11" fill="none" stroke="#fff6dd" stroke-width="3" stroke-dasharray="5 4"/>
    <ellipse cx="50" cy="80" rx="22" ry="6" fill="#ffc9d6"/>${starPath(50, 80, 0.5, '#ffd166')}`);
  S.f_curtain = svg(`<path d="M6 10 H94" stroke="#b5763f" stroke-width="5" stroke-linecap="round"/><circle cx="6" cy="10" r="4" fill="#ffd166" stroke="${O}" stroke-width="1.6"/><circle cx="94" cy="10" r="4" fill="#ffd166" stroke="${O}" stroke-width="1.6"/>
    <path d="M28 14 H72 V78 H28 Z" fill="#cfeaff" stroke="${O}" stroke-width="2.4"/><path d="M50 14 V78 M28 46 H72" stroke="#fff" stroke-width="3"/>
    <circle cx="60" cy="30" r="6" fill="#fff6c2"/>${sparkle(38, 26, 0.6, '#fff')}${sparkle(64, 60, 0.5, '#fff')}
    <path d="M10 12 Q22 14 34 12 Q30 50 36 94 Q22 98 8 94 Q14 50 10 12 Z" fill="#b39bff" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M90 12 Q78 14 66 12 Q70 50 64 94 Q78 98 92 94 Q86 50 90 12 Z" fill="#b39bff" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M18 18 Q16 56 18 90 M82 18 Q84 56 82 90" stroke="#d8cbff" stroke-width="2.4" fill="none"/>`);
  S.f_lamp = svg(`${fl(18)}
    <path d="M38 92 Q50 84 62 92 Z" fill="#c98a55" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M50 88 V44" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M50 88 V44" stroke="#ffd166" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="50" cy="32" r="22" fill="#fff6c2" opacity=".45"/>
    <path d="M32 44 L40 16 H60 L68 44 Z" fill="#ffd166" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
    ${starPath(50, 30, 0.45, '#fff6dd')}`);
  S.f_cushion = svg(`${fl(40)}
    <path d="M10 82 Q10 64 50 62 Q90 64 90 82 Q90 94 50 94 Q10 94 10 82 Z" fill="#8fd3ff" stroke="${O}" stroke-width="2.6"/>
    <path d="M20 80 Q50 70 80 80" fill="none" stroke="#d8f0ff" stroke-width="3" stroke-linecap="round"/>
    <circle cx="14" cy="76" r="4" fill="#ffd166" stroke="${O}" stroke-width="1.4"/><circle cx="86" cy="76" r="4" fill="#ffd166" stroke="${O}" stroke-width="1.4"/>`);
  S.f_stove = svg(`${fl(30)}
    <path d="M22 94 V46 Q22 30 50 28 Q78 30 78 46 V94 Z" fill="#e07a5f" stroke="${O}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M44 28 V12 H56 V28" fill="#c9634a" stroke="${O}" stroke-width="2.4"/>
    <path d="M32 92 V66 Q32 54 50 54 Q68 54 68 66 V92 Z" fill="#3d2c5e"/>
    <path d="M50 88 Q38 80 44 68 Q46 76 50 72 Q50 62 56 58 Q64 72 58 84 Q56 88 50 88 Z" fill="#ffb703"/><path d="M50 88 Q44 82 48 74 Q52 80 54 76 Q58 84 50 88 Z" fill="#fff3b0"/>
    ${sparkle(30, 40, 0.6)}${sparkle(72, 44, 0.5)}`);
  S.f_inkwell = svg(`${fl(26)}
    <path d="M26 94 Q20 68 34 58 H66 Q80 68 74 94 Z" fill="#4b4fc9" stroke="${O}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M38 58 V48 H62 V58" fill="#6f74e8" stroke="${O}" stroke-width="2.4"/>
    <ellipse cx="50" cy="48" rx="12" ry="3.4" fill="#2a1f40"/>
    <path d="M30 78 Q50 70 70 78" stroke="#9fa6ff" stroke-width="3" fill="none"/>
    <path d="M56 46 L80 8" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M80 8 Q92 14 84 28 Q74 22 66 30 Q68 16 80 8 Z" fill="#fff6dd" stroke="${O}" stroke-width="1.8"/>
    ${sparkle(30, 46, 0.7, '#9fa6ff')}${sparkle(48, 34, 0.5, '#fff')}`);
  S.f_nest = svg(`${fl(40)}
    <path d="M10 66 Q50 58 90 66 Q90 94 50 94 Q10 94 10 66 Z" fill="#d9a06a" stroke="${O}" stroke-width="2.8"/>
    <path d="M14 72 Q50 80 86 72 M16 82 Q50 90 84 82" stroke="#b5763f" stroke-width="2.4" fill="none"/>
    <path d="M10 66 Q50 74 90 66" stroke="${O}" stroke-width="2" fill="none"/><ellipse cx="50" cy="66" rx="38" ry="5" fill="#fff6dd"/>`);
  S.t_abacus = svg(`${fl(24)}
    <path d="M22 18 H78 V82 H22 Z" fill="none" stroke="#e0a800" stroke-width="7" stroke-linejoin="round"/><path d="M22 18 H78 V82 H22 Z" fill="#fff6dd" stroke="${O}" stroke-width="2" opacity=".5"/>
    ${[32, 46, 60, 72].map((y, i) => `<path d="M24 ${y} H76" stroke="${O}" stroke-width="1.6"/>` + [0, 1, 2].map((j) => `<ellipse cx="${32 + j * 9 + (i % 2) * 12}" cy="${y}" rx="4.4" ry="5" fill="#ffd166" stroke="${O}" stroke-width="1.4"/>`).join('')).join('')}
    <path d="M30 82 L26 94 H74 L70 82 Z" fill="#ffb703" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>${sparkle(84, 20, 0.8)}`);
  S.t_crown = svg(`${fl(26)}
    <path d="M24 94 L28 84 H72 L76 94 Z" fill="#7b5cff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M22 80 L20 34 L36 52 L50 24 L64 52 L80 34 L78 80 Z" fill="#ffd166" stroke="${O}" stroke-width="2.8" stroke-linejoin="round"/>
    <circle cx="50" cy="62" r="7" fill="#4b4fc9" stroke="${O}" stroke-width="1.8"/><circle cx="32" cy="66" r="4" fill="#ef476f" stroke="${O}" stroke-width="1.4"/><circle cx="68" cy="66" r="4" fill="#06d6a0" stroke="${O}" stroke-width="1.4"/>
    <path d="M47 59 Q50 55 53 59" stroke="#9fa6ff" stroke-width="1.6" fill="none"/>${sparkle(82, 22, 0.7)}${sparkle(16, 28, 0.5)}`);

  // 生活之書的生物（代替圖：毛毛的 3D 圖放進 art/ 後會自動換掉）
  S.c_ladybug = svg(`${circle('#effbe6', '#7ac74f')}
    <ellipse cx="34" cy="44" rx="13" ry="8" fill="#e6f6ff" stroke="${O}" stroke-width="2" opacity=".9" transform="rotate(-30 34 44)"/>
    <ellipse cx="64" cy="44" rx="13" ry="8" fill="#e6f6ff" stroke="${O}" stroke-width="2" opacity=".9" transform="rotate(30 64 44)"/>
    <ellipse cx="49" cy="62" rx="24" ry="19" fill="#ef476f" stroke="${O}" stroke-width="2.6"/>
    <path d="M49 43 V81" stroke="${O}" stroke-width="2.2"/>
    <circle cx="38" cy="56" r="4.5" fill="#ffd166"/><circle cx="60" cy="56" r="4.5" fill="#4ab2f0"/><circle cx="36" cy="70" r="4" fill="#7ac74f"/><circle cx="62" cy="70" r="4" fill="#c9a7ff"/><circle cx="49" cy="74" r="3.2" fill="#fff"/>
    <circle cx="49" cy="38" r="12" fill="#3d2c5e" stroke="${O}" stroke-width="2.4"/>
    <circle cx="44.5" cy="37" r="3.4" fill="#fff"/><circle cx="53.5" cy="37" r="3.4" fill="#fff"/><circle cx="45.3" cy="37.6" r="1.8" fill="#2a1f40"/><circle cx="54.3" cy="37.6" r="1.8" fill="#2a1f40"/>
    <path d="M44 28 Q40 18 34 17 M54 28 Q58 18 64 17" fill="none" stroke="${O}" stroke-width="1.8"/><circle cx="34" cy="17" r="2.4" fill="#ffd166" stroke="${O}" stroke-width="1.2"/><circle cx="64" cy="17" r="2.4" fill="#ef476f" stroke="${O}" stroke-width="1.2"/>
    ${sparkle(16, 62, 0.6)}${sparkle(86, 30, 0.5, '#bfe6ff')}`);
  S.c_snail = svg(`${circle('#effbe6', '#7ac74f')}
    <path d="M14 80 Q16 70 30 70 L74 70 Q84 70 84 78 Q84 82 78 82 L18 82 Q14 82 14 80 Z" fill="#cfeeb5" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M70 72 Q70 52 76 44 Q82 40 86 46 Q88 54 82 72 Z" fill="#cfeeb5" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    ${eyes(77, 84, 50, 2.4)}
    <path d="M77 44 Q74 32 70 28 M84 44 Q88 32 92 28" fill="none" stroke="${O}" stroke-width="1.8"/><circle cx="70" cy="28" r="2.4" fill="#cfeeb5" stroke="${O}" stroke-width="1.4"/><circle cx="92" cy="28" r="2.4" fill="#cfeeb5" stroke="${O}" stroke-width="1.4"/>
    <ellipse cx="80" cy="58" rx="2.6" ry="1.6" fill="#ff9eb5"/>
    <circle cx="44" cy="52" r="21" fill="#7cc6ff" stroke="${O}" stroke-width="2.6"/>
    <path d="M44 52 m-3 0 a3 3 0 1 1 6 0 a8 8 0 1 1 -14 -2 a13 13 0 1 1 24 6" fill="none" stroke="#e8f7ff" stroke-width="3" stroke-linecap="round"/>
    <path d="M40 18 Q34 26 40 30 Q46 26 40 18 Z" fill="#9fd6ff" stroke="${O}" stroke-width="1.6"/><path d="M58 22 Q54 28 58 31 Q62 28 58 22 Z" fill="#9fd6ff" stroke="${O}" stroke-width="1.4"/>
    ${sparkle(18, 40, 0.6, '#bfe6ff')}`);
  S.c_hedgehog = svg(`${circle('#effbe6', '#7ac74f')}
    <path d="M18 74 L14 62 L22 62 L18 50 L28 54 L28 40 L38 46 L42 32 L50 42 L58 32 L62 46 L72 42 L70 56 L80 58 L74 74 Z" fill="#9c6b3e" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <ellipse cx="50" cy="66" rx="24" ry="15" fill="#e8c497" stroke="${O}" stroke-width="2.4"/>
    <ellipse cx="74" cy="64" rx="9" ry="7" fill="#e8c497" stroke="${O}" stroke-width="2.2"/><circle cx="82" cy="63" r="2.6" fill="${O}"/>
    ${eyes(62, 72, 59, 2.6)}
    <ellipse cx="64" cy="67" rx="3" ry="1.8" fill="#ff9eb5"/>
    <path d="M30 26 Q36 14 46 18 Q48 26 40 30 Q34 32 30 26 Z" fill="#b5713a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M38 17 L40 11" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
    <path d="M62 22 Q66 12 74 16 Q76 24 68 26 Q64 26 62 22 Z" fill="#7a9a3a" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>
    ${sparkle(88, 40, 0.5)}`);
  S.c_deer = svg(`<ellipse cx="50" cy="88" rx="38" ry="9" fill="#effbe6" stroke="${O}" stroke-width="2.5"/><ellipse cx="50" cy="88" rx="28" ry="5.5" fill="none" stroke="#7ac74f" stroke-width="2" stroke-dasharray="4 3"/>
    <ellipse cx="50" cy="70" rx="22" ry="14" fill="#d9a066" stroke="${O}" stroke-width="2.6"/>
    <circle cx="42" cy="66" r="2.4" fill="#fff6e8"/><circle cx="56" cy="72" r="2.2" fill="#fff6e8"/><circle cx="60" cy="64" r="2" fill="#fff6e8"/>
    <circle cx="50" cy="44" r="17" fill="#d9a066" stroke="${O}" stroke-width="2.6"/>
    <ellipse cx="50" cy="52" rx="8" ry="6" fill="#fff6e8"/><ellipse cx="50" cy="49" rx="2.6" ry="1.8" fill="${O}"/>
    <path d="M36 32 L26 26 L34 38 Z M64 32 L74 26 L66 38 Z" fill="#d9a066" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M42 28 Q38 16 30 12 M40 20 Q34 18 30 20 M58 28 Q62 16 70 12 M60 20 Q66 18 70 20" fill="none" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>
    <circle cx="30" cy="12" r="4" fill="#ff9eb5" stroke="${O}" stroke-width="1.4"/><path d="M70 12 q4 -6 8 0 q-4 4 -8 0 Z" fill="#7ac74f" stroke="${O}" stroke-width="1.2"/><circle cx="30" cy="20" r="3" fill="#ffd166" stroke="${O}" stroke-width="1.2"/><path d="M70 20 q3 -5 7 -1 q-3 4 -7 1 Z" fill="#f4a261" stroke="${O}" stroke-width="1.2"/>
    ${eyes(43, 57, 42, 3)}
    <ellipse cx="38" cy="50" rx="3.2" ry="2" fill="#ff9eb5"/><ellipse cx="62" cy="50" rx="3.2" ry="2" fill="#ff9eb5"/>
    ${sparkle(12, 58, 0.8)}${sparkle(88, 50, 0.6, '#bfe6ff')}`);
  // 可以選的主角（存在小孩資料的 hero 欄位；沒有選過的舊存檔用小狐狸）
  DK.HEROES = [{ key: 'fox', name: '小狐狸' }, { key: 'cat', name: '小貓咪' }, { key: 'owl', name: '貓頭鷹' }, { key: 'bear', name: '小熊' }];

  // 合成那一批的 27 張新卡（mbh-v30）：毛毛的圖還沒放進 art/ 之前用的暫代圖。
  // 圓圓的毛絨小生物，顏色照書本、耳朵／翅膀照家族，肚子上寫卡名的第一個字。放了 art/c_squirrel.png 這類檔案就會自動換掉。
  const standIn = (ch, body, belly, family) => {
    const ears = {
      sky: `<path d="M24 52 Q4 40 10 26 Q22 34 30 46 Z M76 52 Q96 40 90 26 Q78 34 70 46 Z" fill="${belly}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`,
      water: `<path d="M22 62 Q8 60 6 70 Q16 74 26 70 Z M78 62 Q92 60 94 70 Q84 74 74 70 Z" fill="${belly}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="82" cy="24" r="4" fill="#bfe6ff" stroke="${O}" stroke-width="1.6"/><circle cx="90" cy="34" r="2.6" fill="#bfe6ff" stroke="${O}" stroke-width="1.4"/>`,
      land: `<circle cx="30" cy="30" r="9" fill="${body}" stroke="${O}" stroke-width="2.4"/><circle cx="70" cy="30" r="9" fill="${body}" stroke="${O}" stroke-width="2.4"/><circle cx="30" cy="30" r="4.5" fill="${belly}"/><circle cx="70" cy="30" r="4.5" fill="${belly}"/>`,
      myth: `<path d="M50 6 L56 28 L44 28 Z" fill="#ffd166" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>${sparkle(24, 22, 0.6)}${sparkle(78, 18, 0.5, '#ffc6e0')}`,
    }[family] || '';
    return svg(`${circle()}${ears}
      <ellipse cx="50" cy="56" rx="28" ry="26" fill="${body}" stroke="${O}" stroke-width="2.6"/>
      <ellipse cx="50" cy="66" rx="16" ry="12" fill="${belly}"/>
      ${eyes(40, 60, 50, 3.4)}
      <ellipse cx="31" cy="57" rx="4" ry="2.4" fill="#ffb199"/><ellipse cx="69" cy="57" rx="4" ry="2.4" fill="#ffb199"/>
      <path d="M46 57 Q50 60 54 57" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>
      <text x="50" y="72" text-anchor="middle" font-size="13" font-weight="700" fill="${O}" font-family="sans-serif">${ch}</text>`);
  };
  const BOOK_TINT = { math: ['#c9b6ff', '#f1ebff'], chinese: ['#ffd77a', '#fff4d6'], english: ['#a9d8f7', '#e6f4ff'], life: ['#b6e39a', '#eefae4'] };
  [
    ['c_squirrel', '時', 'math', 'land'], ['c_rhino', '積', 'math', 'land'], ['c_piggy', '存', 'math', 'land'],
    ['c_monkey', '毛', 'chinese', 'land'], ['c_magpie', '窗', 'chinese', 'sky'], ['c_goldfish', '書', 'chinese', 'water'], ['c_stonelion', '印', 'chinese', 'land'],
    ['c_butterfly', '字', 'english', 'sky'], ['c_alpaca', '熱', 'english', 'sky'], ['c_otter', '貝', 'english', 'water'], ['c_parrot', '學', 'english', 'sky'],
    ['c_hippo', '牙', 'life', 'water'], ['c_zebra', '斑', 'life', 'land'], ['c_lamb', '雲', 'life', 'sky'], ['c_mole', '種', 'life', 'land'],
    ['c_paperdragon', '摺', 'math', 'sky'], ['c_narwhal', '冰', 'math', 'water'], ['c_seadragon', '珍', 'math', 'water'], ['c_honeybear', '蜂', 'math', 'land'],
    ['c_castleturtle', '堡', 'math', 'water'], ['c_hawk', '星', 'math', 'sky'], ['c_cloudpony', '雲', 'math', 'sky'], ['c_thunderbee', '雷', 'math', 'sky'],
    ['c_duckling', '荷', 'chinese', 'water'], ['c_redpanda', '功', 'chinese', 'land'], ['c_starwhale', '星', 'english', 'water'], ['c_flowerfairy', '花', 'english', 'myth'],
  ].forEach(([k, ch, el, fam]) => { const t = BOOK_TINT[el]; S[k] = standIn(ch, t[0], t[1], fam); });
  // 魔法碎片（合成失敗得到，放進合成讓下一次比較容易成功）
  S.shard = svg(`<path d="M50 8 L74 34 L62 90 L38 90 L26 34 Z" fill="#c9b6ff" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M50 8 L56 34 L50 90 M50 8 L44 34 L50 90 M26 34 L74 34" fill="none" stroke="${O}" stroke-width="1.6" opacity=".55"/>
    <path d="M38 30 L46 16 L48 30 Z" fill="#fff" opacity=".7"/>${sparkle(80, 18, 0.7)}${sparkle(20, 70, 0.5, '#ffc6e0')}`);

  // 背景（守塔戰場與地圖）由程式現場畫；若放了 art/field_bg.png 或 art/map_bg.png 會改用圖片。
  const BG_KEYS = ['field_bg', 'map_bg', 'map_bg_zh', 'map_bg_en', 'map_bg_life', 'title_bg', 'boss_bg', 'win_bg', 'carpet', 'room_bg']; // 背景圖和地毯長條圖是 art/<key>.jpg，其他是 art/<key>.png
  // 卡牌生物的第二、第三型態（art/c_dragon_2.png 這類）：沒有內建圖，沒放檔案時程式會用第一型態的圖
  const STAGE_KEYS = [];
  Object.keys(S).filter((k) => k.startsWith('c_')).forEach((k) => STAGE_KEYS.push(k + '_2', k + '_3'));
  // 國語、英語、生活各自的墨水王圖（art/boss_zh.png 這類，毛毛畫好放進 art/ 就會換上）；還沒有圖時先用胖墨水團（inkblob）暫代（2026-12-16 選 1A）
  const BOSS_KEYS = { boss_zh: 'inkblob', boss_en: 'inkblob', boss_life: 'inkblob' };
  // 聖誕限定卡和大合成傳說卡（mbh-v31）、冬至和元旦限定卡（mbh-v32）：沒有內建暫代圖，只有 art/ 裡的圖，三個型態都要列進來
  const EXTRA_KEYS = [];
  ['c_reindeer', 'c_phoenix', 'c_kun', 'c_griffin', 'c_tangyuanbear', 'c_sunrooster'].forEach((k) => EXTRA_KEYS.push(k, k + '_2', k + '_3'));
  const KEYS = Object.keys(S).concat(BG_KEYS, STAGE_KEYS, Object.keys(BOSS_KEYS), EXTRA_KEYS);
  const urls = {}, imgs = {};
  Object.keys(S).forEach((k) => (urls[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(S[k])));

  const sprites = {};
  const spriteOf = (k, px, white) => {
    px = Math.max(8, Math.min(512, Math.ceil(px)));
    const key = `${k}@${px}${white ? 'w' : ''}`;
    if (sprites[key]) return sprites[key];
    const im = Art.img(k);
    if (!im || !im.complete || !im.naturalWidth || typeof document === 'undefined') return null;
    const cv = document.createElement('canvas'); cv.width = cv.height = px;
    const g = cv.getContext && cv.getContext('2d'); if (!g) return null;
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, px, px);
    if (white) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, px, px); }
    sprites[key] = cv;
    return cv;
  };
  const Art = {
    svg: (k) => S[k] || '',
    url: (k) => urls[k] || urls[BOSS_KEYS[k]],
    has: (k) => !!urls[k],
    custom: {},
    img(k) {
      if (!imgs[k] && urls[k]) { const im = new Image(); im.src = urls[k]; imgs[k] = im; }
      return imgs[k];
    },
    // 試著載入 art/<key>.png（背景是 .jpg），成功就換掉內建圖
    loadOverrides() {
      if (DK.SINGLE_FILE) return Promise.resolve();
      return Promise.all(KEYS.map((k) => new Promise((res) => {
        const im = new Image();
        im.onload = () => { urls[k] = im.src; imgs[k] = im; Art.custom[k] = true; Art.clearSprites(); res(); };
        im.onerror = () => res();
        im.src = `art/${k}.${BG_KEYS.includes(k) ? 'jpg' : 'png'}`;
      })));
    },
    keys: KEYS,
    // 守塔畫布用：把圖先縮成要畫的大小存起來（手機不用每一格都把 512 的大圖縮小），另外做一份白色剪影給「被打閃一下」用。
    // 圖還沒載好時回傳 null，畫的人改用原圖。
    sprite(k, px) { return spriteOf(k, px, false); },
    white(k, px) { return spriteOf(k, px, true); },
    clearSprites() { Object.keys(sprites).forEach((x) => delete sprites[x]); },
    // 這個小孩選的主角圖 key（沒選過或不認得的值一律用小狐狸）
    hero: (c) => (c && DK.HEROES.some((h) => h.key === c.hero) ? c.hero : 'fox'),
    // 怪物種類 → 圖的 key（存檔和關卡資料沿用舊的種類代號，圖用新名字）
    monster: { bug: 'ink', fast: 'bookworm', fat: 'inkblob', elite: 'elite', plane: 'paperplane', cover: 'bookcover', bubble: 'bubble', bubblet: 'bubblet', ghost: 'ghostink', abacus: 'abacusbug', glutton: 'glutton' },
  };
  DK.Art = Art;
})(window.DK);
