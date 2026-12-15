// 存檔。從一開始就支援「一個家長帳號、多個小孩」。
// 結構：
//   SaveData = { schema, parent:{uid,displayName,mode:'local'|'cloud'}, activeChildId, children:{[id]:Child} }
//   Child = { id, name, avatar, createdAt, updatedAt, progress, cards, fragments, packs, adaptive, review, stats, settings }
// 兩種存法：
//   LocalAdapter：存在這台裝置（localStorage；不能用時改存記憶體）。
//   FirebaseAdapter：家長 Google 登入後，存到 Firestore parents/{uid} 與 parents/{uid}/children/{childId}。
(function (DK) {
  const KEY = 'dessertKingdom.save.v1';
  const SCHEMA = 1;

  DK.newChild = (name, avatar) => {
    const cards = {};
    DK.STARTER_CARDS.forEach((k) => (cards[k] = { level: 1, count: 1, stage: 1, evo: 0 })); // 起始卡一開始就孵好
    const t = DK.now();
    return {
      id: 'c_' + DK.uid(), name: name || '小魔法師', avatar: avatar || 'pink', createdAt: t, updatedAt: t,
      progress: { stages: {} }, // stageId -> { stars, clears, bestMode }
      cards, deck: DK.STARTER_CARDS.slice(0, 5),
      fragments: 0, packs: 1, // 送一個新手卡包
      adaptive: {}, // topic -> { tier, streak, wrongStreak }
      review: [], // 錯題：{ q, dueAt, misses, addedAt }
      stats: { correct: 0, wrong: 0, byElement: {}, byTopic: {} },
      // lock：家長鎖關卡，每本書分開 { 地圖代號: 開放到第幾關 }，0 或沒有 = 不鎖；lockUpTo 是舊版只有數學時的欄位，留著給舊版程式看
      // book：地圖上方現在選的書；music / musicVol：背景音樂開關和音量（0～100，預設小聲 20）
      settings: { lockUpTo: 0, lock: {}, book: 'g2-math-1', reviewDelayDays: 1, sound: true, music: true, musicVol: 20 },
      // 我的書房：打倒第一個房間 Boss 才開放（欄位說明在 js/data/room.js）
      room: { open: false, items: {}, trophies: {}, day: '', news: [] },
    };
  };
  // 完全沒進度的角色：沒過關、沒答過題、沒錯題、沒開過卡包（新角色送的 1 個卡包還在）
  const isBlankChild = (c) => {
    const st = c.stats || {};
    return !Object.keys((c.progress && c.progress.stages) || {}).length && !(st.correct || 0) && !(st.wrong || 0)
      && !(c.review || []).length && (c.packs || 0) >= 1 && !(c.fragments || 0);
  };
  const starsOf = (c) => Object.values((c.progress && c.progress.stages) || {}).reduce((a, x) => a + (x.stars || 0), 0);
  const byProgress = (a, b) => starsOf(b) - starsOf(a) || ((b.stats && b.stats.correct) || 0) - ((a.stats && a.stats.correct) || 0) || (b.updatedAt || 0) - (a.updatedAt || 0);
  const emptySave = () => ({ schema: SCHEMA, parent: { uid: 'local', displayName: '這台裝置', mode: 'local' }, activeChildId: null, children: {} });

  // 舊存檔升級用（之後改結構時在這裡轉換，已存的進度才不會壞掉）
  const migrate = (data) => {
    if (!data || typeof data !== 'object' || !data.children) return emptySave();
    Object.values(data.children).forEach((c) => {
      const base = DK.newChild(c.name, c.avatar);
      for (const k of Object.keys(base)) if (c[k] === undefined) c[k] = base[k];
      for (const k of Object.keys(base.settings)) if (c.settings[k] === undefined) c.settings[k] = base.settings[k];
      for (const k of Object.keys(base.stats)) if (c.stats[k] === undefined) c.stats[k] = base.stats[k];
      if (DK.Growth) DK.Growth.migrate(c); // 第三階段：舊卡補上型態和進化題數
      // 我的書房：已經打倒過 Boss 的舊存檔，直接拿到書房和已經贏到的家具（戰利品日期不知道，記 0 =「更早以前」）
      if (DK.Room) DK.Room.refresh(c, 0);
      // 國語上線：舊版的數學鎖關卡設定搬到 lock 裡
      if (!c.settings.lock || typeof c.settings.lock !== 'object') c.settings.lock = {};
      if (c.settings.lockUpTo && !c.settings.lock['g2-math-1']) c.settings.lock['g2-math-1'] = c.settings.lockUpTo;
    });
    data.schema = SCHEMA;
    return data;
  };

  const LocalAdapter = {
    mem: null,
    load() {
      try { const raw = localStorage.getItem(KEY); return raw ? migrate(JSON.parse(raw)) : null; }
      catch (e) { return this.mem ? JSON.parse(this.mem) : null; }
    },
    save(data) {
      const s = JSON.stringify(data);
      try { localStorage.setItem(KEY, s); } catch (e) { this.mem = s; }
    },
    // 登出時清掉這台裝置的存檔
    clear() {
      this.mem = null;
      try { localStorage.removeItem(KEY); } catch (e) { /* 不能用 localStorage 時只有記憶體 */ }
    },
  };

  // Firestore 不接受 undefined 欄位：存雲端前先轉成純資料（undefined 欄位會被拿掉，和存在本機時一樣）
  const clean = (o) => JSON.parse(JSON.stringify(o));

  // 雲端存檔失敗時，在畫面上提醒（10 秒內只提醒一次）
  let lastWarn = 0;
  const warnCloudFail = (e) => {
    console.warn('雲端存檔失敗，下次再試', e);
    if (DK.now() - lastWarn < 10000 || typeof document === 'undefined') return;
    lastWarn = DK.now();
    const stage = document.getElementById('stage'); if (!stage) return;
    let t = document.getElementById('cloudErr');
    if (!t) { t = document.createElement('div'); t.id = 'cloudErr'; t.className = 'flash cloud-err'; t.setAttribute('role', 'alert'); stage.appendChild(t); }
    t.textContent = '雲端存檔失敗：進度先存在這台裝置，稍後會再試';
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  };

  // 登入後讀不到雲端進度時，在畫面上方一直顯示提示和「再試一次」，直到讀到為止
  const showCloudReadFail = (on, retry) => {
    if (typeof document === 'undefined') return;
    const stage = document.getElementById('stage'); if (!stage) return;
    let t = document.getElementById('cloudReadErr');
    if (!on) { if (t) t.remove(); return; }
    if (!t) {
      t = document.createElement('div'); t.id = 'cloudReadErr'; t.className = 'cloud-read-err'; t.setAttribute('role', 'alert');
      t.innerHTML = '<span>已登入，但雲端進度暫時讀不到，先用這台裝置的進度。</span><button class="btn small" type="button">再試一次</button>';
      stage.appendChild(t);
    }
    const b = t.querySelector('button'); b.disabled = false; b.textContent = '再試一次';
    b.onclick = () => { b.disabled = true; b.textContent = '讀取中…'; retry(); };
  };

  // Firebase：只在 firebase-config.js 填好時才載入 SDK
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const FirebaseAdapter = {
    ready: false, user: null, fb: null,
    configured() { const c = DK.FIREBASE_CONFIG || {}; return !!(c.apiKey && c.projectId && c.appId); },
    async init(onUser) {
      if (!this.configured()) return false;
      const [appM, authM, fsM] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')]);
      const app = appM.initializeApp(DK.FIREBASE_CONFIG);
      const auth = authM.getAuth(app);
      let db;
      try { db = fsM.initializeFirestore(app, { localCache: fsM.persistentLocalCache() }); } catch (e) { db = fsM.getFirestore(app); }
      this.fb = { authM, fsM, auth, db };
      this.ready = true;
      authM.onAuthStateChanged(auth, (u) => { this.user = u; onUser && onUser(u); });
      return true;
    },
    async signIn() {
      const { authM, auth } = this.fb;
      const provider = new authM.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      try { await authM.signInWithPopup(auth, provider); }
      catch (e) { if (String(e.code).includes('popup')) await authM.signInWithRedirect(auth, provider); else throw e; }
    },
    async signOut() { await this.fb.authM.signOut(this.fb.auth); },
    async load() {
      const { fsM, db } = this.fb, uid = this.user.uid;
      const pRef = fsM.doc(db, 'parents', uid);
      const pSnap = await fsM.getDoc(pRef);
      const kids = await fsM.getDocs(fsM.collection(db, 'parents', uid, 'children'));
      const data = emptySave();
      data.parent = { uid, displayName: this.user.displayName || '家長', mode: 'cloud' };
      if (pSnap.exists()) data.activeChildId = pSnap.data().activeChildId || null;
      kids.forEach((d) => (data.children[d.id] = d.data()));
      return migrate(data);
    },
    async save(data, changedChildIds) {
      const { fsM, db } = this.fb, uid = this.user.uid;
      const batch = fsM.writeBatch(db);
      batch.set(fsM.doc(db, 'parents', uid), { activeChildId: data.activeChildId || null, updatedAt: DK.now(), schema: SCHEMA }, { merge: true });
      const ids = (changedChildIds || Object.keys(data.children)).filter((id) => data.children[id]);
      ids.forEach((id) => batch.set(fsM.doc(db, 'parents', uid, 'children', id), clean(data.children[id])));
      await batch.commit();
      // 存上雲端成功後，記下這個小孩屬於哪個帳號（之後在雲端刪掉，本機的舊副本就不會再傳回去）
      let marked = false;
      ids.forEach((id) => { const c = data.children[id]; if (c && c.cloudUid !== uid) { c.cloudUid = uid; marked = true; } });
      if (marked) LocalAdapter.save(data);
    },
    async removeChild(id) {
      const { fsM, db } = this.fb;
      await fsM.deleteDoc(fsM.doc(db, 'parents', this.user.uid, 'children', id));
    },
  };

  // 對外：DK.Store
  const Store = {
    data: null, cloud: FirebaseAdapter, dirty: new Set(), timer: null, listeners: [],
    notice: '', // 給畫面顯示一次的訊息（例如登入後找回雲端角色）
    cloudBlocked: false, // 登入了但還沒讀到雲端：這段時間不把本機進度寫上雲端，以免蓋掉較新的雲端進度
    boot() {
      this.data = LocalAdapter.load() || emptySave();
      return this.data;
    },
    async bootCloud() {
      if (!FirebaseAdapter.configured() || DK.SINGLE_FILE) return false;
      try {
        await FirebaseAdapter.init(async (u) => {
          if (u) await this.syncFromCloud(u);
          else {
            this.cloudBlocked = false; showCloudReadFail(false);
            this.data.parent = { uid: 'local', displayName: '這台裝置', mode: 'local' };
          }
          this.emit();
        });
        return true;
      } catch (e) { console.warn('Firebase 無法啟動', e); return false; }
    },
    // 登入後讀雲端並和本機合併；讀不到時顯示提示，先用本機進度，不寫上雲端
    async syncFromCloud(u) {
      let cloudData;
      try { cloudData = await FirebaseAdapter.load(); }
      catch (e) {
        console.warn('雲端進度讀不到', e);
        this.cloudBlocked = true;
        showCloudReadFail(true, () => { if (FirebaseAdapter.user) this.syncFromCloud(FirebaseAdapter.user).then(() => this.emit()); });
        return false;
      }
      this.cloudBlocked = false; showCloudReadFail(false);
      // 合併：同一個小孩以較新的為準；本機新建的小孩一併上傳。
      // 已經存上過這個帳號、但雲端已經沒有的小孩，是在別處刪掉的，不再傳回去。
      // 登出或無痕視窗後，在這台裝置新建、完全沒進度、雲端已經有同名的角色：不傳上去，改用雲端那個（避免多出重複角色）
      const local = this.data, swapTo = {};
      const cloudKids = Object.values(cloudData.children);
      Object.values(local.children).forEach((c) => {
        const cc = cloudData.children[c.id];
        if (!cc && c.cloudUid === u.uid) return;
        if (!cc && !c.cloudUid && isBlankChild(c)) {
          const same = cloudKids.filter((k) => (k.name || '').trim() === (c.name || '').trim());
          if (same.length) { swapTo[c.id] = same.sort(byProgress)[0].id; return; }
        }
        if (!cc || (c.updatedAt || 0) > (cc.updatedAt || 0)) cloudData.children[c.id] = c;
      });
      const swapped = swapTo[local.activeChildId];
      if (swapped) {
        cloudData.activeChildId = swapped;
        this.notice = `已找回雲端的 ${cloudData.children[swapped].name} 進度`;
      } else if (!cloudData.activeChildId || !cloudData.children[cloudData.activeChildId]) {
        cloudData.activeChildId = cloudData.children[local.activeChildId] ? local.activeChildId : cloudData.activeChildId;
      }
      this.data = cloudData;
      LocalAdapter.save(this.data);
      try { await FirebaseAdapter.save(this.data); }
      catch (e) { Object.keys(this.data.children).forEach((i) => this.dirty.add(i)); warnCloudFail(e); }
      return true;
    },
    // 按「登出」：先把還沒存的進度存上雲端，成功才登出並清掉這台裝置的存檔。
    // 存不上去時呼叫 askAnyway()，回傳 true 才仍然登出。回傳是否已登出。
    async signOutAndClear(askAnyway) {
      clearTimeout(this.timer);
      let synced = true;
      if (FirebaseAdapter.user) {
        LocalAdapter.save(this.data);
        if (this.cloudBlocked) synced = false;
        else {
          const ids = [...this.dirty]; this.dirty.clear();
          if (ids.length) {
            try { await FirebaseAdapter.save(this.data, ids); }
            catch (e) { ids.forEach((i) => this.dirty.add(i)); synced = false; console.warn('登出前存檔失敗', e); }
          }
        }
      }
      if (!synced && !(askAnyway && (await askAnyway()))) return false;
      await FirebaseAdapter.signOut();
      clearTimeout(this.timer);
      LocalAdapter.clear();
      this.data = emptySave(); this.dirty.clear();
      this.cloudBlocked = false; showCloudReadFail(false);
      this.emit();
      return true;
    },
    on(fn) { this.listeners.push(fn); },
    emit() { this.listeners.forEach((f) => f(this.data)); },
    child() { return this.data.children[this.data.activeChildId] || null; },
    children() { return Object.values(this.data.children).sort((a, b) => a.createdAt - b.createdAt); },
    addChild(name, avatar) {
      const c = DK.newChild(name, avatar);
      this.data.children[c.id] = c; this.data.activeChildId = c.id;
      this.touch(c); return c;
    },
    selectChild(id) { this.data.activeChildId = id; this.saveSoon(); },
    async removeChild(id) {
      delete this.data.children[id];
      if (this.data.activeChildId === id) this.data.activeChildId = null;
      LocalAdapter.save(this.data);
      if (FirebaseAdapter.user) { try { await FirebaseAdapter.removeChild(id); } catch (e) { console.warn(e); } }
    },
    // 家長專區「刪除這個角色」：先刪雲端，雲端刪成功才刪這台裝置上的；雲端失敗就整個不刪，並丟出原因
    canDeleteChild(id) {
      const c = this.data.children[id];
      if (!c) return { ok: false, why: '找不到這個角色' };
      if (Object.keys(this.data.children).length < 2) return { ok: false, why: '只剩這一個角色，不能刪除' };
      if (FirebaseAdapter.user) {
        if (this.cloudBlocked) return { ok: false, why: '雲端進度現在讀不到，等讀到了再刪，不然這個角色之後會再出現' };
      } else if (c.cloudUid && FirebaseAdapter.configured() && !DK.SINGLE_FILE) {
        return { ok: false, why: '這個角色存在雲端，請先用 Google 登入再刪除，不然下次登入它會再出現' };
      }
      return { ok: true };
    },
    async deleteChild(id) {
      const chk = this.canDeleteChild(id);
      if (!chk.ok) throw new Error(chk.why);
      clearTimeout(this.timer); this.dirty.delete(id);
      if (FirebaseAdapter.user) {
        let tm;
        const late = new Promise((_, rej) => { tm = setTimeout(() => rej(new Error('雲端沒有回應，請確認網路再試一次')), 15000); });
        try { await Promise.race([FirebaseAdapter.removeChild(id), late]); } finally { clearTimeout(tm); }
      }
      delete this.data.children[id];
      if (this.data.activeChildId === id) this.data.activeChildId = null;
      await this.flush();
    },
    touch(child) { child.updatedAt = DK.now(); this.dirty.add(child.id); this.saveSoon(); },
    saveSoon() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.flush(), 600);
    },
    async flush() {
      LocalAdapter.save(this.data);
      if (FirebaseAdapter.user && !this.cloudBlocked) {
        const ids = [...this.dirty]; this.dirty.clear();
        try { await FirebaseAdapter.save(this.data, ids); } catch (e) { ids.forEach((i) => this.dirty.add(i)); warnCloudFail(e); }
      }
    },
    exportText() { return JSON.stringify(this.data); },
  };
  DK.Store = Store;
})(window.DK);
