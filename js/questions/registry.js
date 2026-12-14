// 題庫總表：把各科登記在 DK.QB 的題庫合成一個 DK.Q。
// DK.Q.topics 收齊所有科目的主題（主題代號不能重複，國語的都用 zh 開頭），DK.Q.make 依主題交給那一科的出題器。
(function (DK) {
  const topics = {}, owner = {};
  Object.entries(DK.QB || {}).forEach(([subject, mod]) => {
    Object.entries(mod.topics).forEach(([k, t]) => {
      if (topics[k]) throw new Error('題目主題代號重複：' + k);
      t.subject = t.subject || subject;
      topics[k] = t; owner[k] = mod;
    });
  });
  DK.Q = {
    topics,
    make: (topic, tier) => owner[topic].make(topic, tier),
    subjectOf: (topic) => (topics[topic] ? topics[topic].subject : null),
    mods: DK.QB,
  };
})(window.DK);
