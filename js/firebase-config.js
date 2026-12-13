// Firebase 專案 magic-book-house 的「網頁應用程式」設定（這些值放在網頁裡是正常的，
// 真正的保護靠 firestore.rules：每個帳號只能讀寫自己的資料）。
// 清空這些值時，遊戲只把進度存在這台裝置上，不需要登入也能玩。
window.DK = window.DK || {};
window.DK.FIREBASE_CONFIG = {
  apiKey: 'AIzaSyChph-ec9pgTFYpTIYlPr80y-FWNH6X0RU',
  authDomain: 'magic-book-house.firebaseapp.com',
  projectId: 'magic-book-house',
  storageBucket: 'magic-book-house.firebasestorage.app',
  messagingSenderId: '962808399499',
  appId: '1:962808399499:web:24fae0d0ceb395a321768e',
};
