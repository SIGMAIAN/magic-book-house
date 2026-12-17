// 測試版專用：新卡的定稿圖先放在 test/art/，只有測試版會載入，正式版不受影響（2026-12-17 選 A）。
// 這些 key 在正式版還是暫代圖；這裡在原本的 art/ 載完之後，再試 test/art/<key>.png，載得到就換上。
(function (DK) {
  const Art = DK && DK.Art;
  if (!Art) return;
  const KEYS = ['c_alpaca','c_alpaca_2','c_alpaca_3','c_butterfly','c_butterfly_2','c_butterfly_3','c_goldfish','c_goldfish_2','c_goldfish_3','c_hippo','c_hippo_2','c_hippo_3','c_lamb','c_magpie','c_magpie_2','c_magpie_3','c_mole','c_monkey','c_monkey_2','c_monkey_3','c_narwhal','c_otter','c_otter_2','c_otter_3','c_paperdragon','c_parrot','c_parrot_2','c_parrot_3','c_piggy','c_piggy_2','c_piggy_3','c_rhino','c_rhino_2','c_rhino_3','c_seadragon','c_squirrel','c_squirrel_2','c_squirrel_3','c_stonelion','c_stonelion_2','c_stonelion_3','c_zebra'];
  const urls = {}, imgs = {};
  const url0 = Art.url, has0 = Art.has, img0 = Art.img.bind(Art), load0 = Art.loadOverrides.bind(Art);
  Art.url = (k) => urls[k] || url0(k);
  Art.has = (k) => !!urls[k] || has0(k);
  Art.img = (k) => imgs[k] || img0(k);
  Art.testKeys = KEYS;
  Art.loadOverrides = () => load0().then(() => {
    if (DK.SINGLE_FILE) return;
    return Promise.all(KEYS.map((k) => new Promise((res) => {
      const im = new Image();
      im.onload = () => { urls[k] = im.src; imgs[k] = im; Art.custom[k] = true; Art.clearSprites(); res(); };
      im.onerror = () => res();
      im.src = 'test/art/' + k + '.png';
    })));
  });
})(window.DK);
