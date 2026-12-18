// 測試版專用：新卡的定稿圖先放在 test/art/，只有測試版會載入，正式版不受影響（2026-12-17 選 A）。
// 這些 key 在正式版還是暫代圖（2027 節慶卡 30 張在正式版是晚點下載）；這裡在原本的 art/ 載完之後，再試 test/art/<key>.png，載得到就換上。
(function (DK) {
  const Art = DK && DK.Art;
  if (!Art) return;
  const KEYS = ['c_alpaca','c_alpaca_2','c_alpaca_3','c_butterfly','c_butterfly_2','c_butterfly_3','c_castleturtle','c_castleturtle_2','c_castleturtle_3','c_cloudpony','c_cloudpony_2','c_cloudpony_3','c_duckling','c_duckling_2','c_duckling_3','c_flowerfairy','c_flowerfairy_2','c_flowerfairy_3','c_goldfish','c_goldfish_2','c_goldfish_3','c_griffin','c_griffin_2','c_griffin_3','c_hawk','c_hawk_2','c_hawk_3','c_hippo','c_hippo_2','c_hippo_3','c_honeybear','c_honeybear_2','c_honeybear_3','c_kun','c_kun_2','c_kun_3','c_lamb','c_lamb_2','c_lamb_3','c_magpie','c_magpie_2','c_magpie_3','c_mole','c_mole_2','c_mole_3','c_monkey','c_monkey_2','c_monkey_3','c_narwhal','c_narwhal_2','c_narwhal_3','c_otter','c_otter_2','c_otter_3','c_paperdragon','c_paperdragon_2','c_paperdragon_3','c_parrot','c_parrot_2','c_parrot_3','c_phoenix','c_phoenix_2','c_phoenix_3','c_piggy','c_piggy_2','c_piggy_3','c_redpanda','c_redpanda_2','c_redpanda_3','c_reindeer','c_reindeer_2','c_reindeer_3','c_rhino','c_rhino_2','c_rhino_3','c_seadragon','c_seadragon_2','c_seadragon_3','c_squirrel','c_squirrel_2','c_squirrel_3','c_sunrooster','c_sunrooster_2','c_sunrooster_3','c_tangyuanbear','c_tangyuanbear_2','c_tangyuanbear_3','c_starwhale','c_starwhale_2','c_starwhale_3','c_stonelion','c_stonelion_2','c_stonelion_3','c_thunderbee','c_thunderbee_2','c_thunderbee_3','c_zebra','c_zebra_2','c_zebra_3','c_nian','c_nian_2','c_nian_3','c_luckysheep','c_luckysheep_2','c_luckysheep_3','c_lanternsparrow','c_lanternsparrow_2','c_lanternsparrow_3','c_giftpuppy','c_giftpuppy_2','c_giftpuppy_3','c_carnationswan','c_carnationswan_2','c_carnationswan_3','c_zongzidragon','c_zongzidragon_2','c_zongzidragon_3','c_seahorse','c_seahorse_2','c_seahorse_3','c_moonrabbit','c_moonrabbit_2','c_moonrabbit_3','c_teachercaterpillar','c_teachercaterpillar_2','c_teachercaterpillar_3','c_pumpkinsprite','c_pumpkinsprite_2','c_pumpkinsprite_3'];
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
