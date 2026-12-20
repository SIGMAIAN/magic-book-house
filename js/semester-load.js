// 換學期（mbh-v36）：看網址 ?s=2b 這類的學期代號，只載入那個學期的題庫檔。
// 二上（2a）的題目一直都在（js/questions/grade2-*.js），不用另外載入；網址沒寫或寫錯就是二上。
// 換學期時重新載入頁面（js/grade.js），所以一次只會有一個學期的題庫在記憶體裡。
// 其他學期的主題名稱先由 js/banks/index.js 登記，題庫檔載入後換成真的題庫。
(function (DK) {
  const want = new URLSearchParams(location.search).get('s');
  const files = (DK.BANK_INDEX || []).filter((b) => b.sem === want).map((b) => b.file);
  DK.SEM_ID = files.length ? want : '2a';
  // 照順序載入（document.write 的 script 會在下一個 script 之前跑完，地圖和題庫總表才拿得到）
  files.forEach((f) => document.write(`<script src="js/banks/${f}"><\/script>`));
})(window.DK);
