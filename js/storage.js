// 存檔。從一開始就支援「一個家長帳號、多個小孩」。
// 結構：
//   SaveData = { schema, parent:{uid,displayName,mode:'local'|'cloud'}, activeChildId, children:{[id]:Child} }
//   Child = { id, name, avatar, createdAt, updatedAt, progress, cards, fragments, packs, adaptive, review, stats, settings, room, daily, taskStars, magicShards, recipesFound }
// 兩種存法：
//   LocalAdapter：存在這台裝置（localStorage；不能用時改存記憶體）。
//   FirebaseAdapter：家長 Google 登入後，存到 Firestore parents/{uid} 與 parents/{uid}/children/{childId}。
(function (DK) {
  const KEY = 'dessertKingdom.save.v1';
  const SCHEMA = 1;
  const CLOUD_EVERY = 5 * 60 * 1000; // mbh-v62：平常最多每 5 分鐘存一次雲端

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
      // 每日任務板（欄位說明在 js/data/daily.js）；舊存檔沒有這兩個欄位時，migrate 會自動補上
      daily: { day: '', tasks: [], bonus: false }, taskStars: 0,
      // 合成（mbh-v30）：魔法碎片（合成失敗得到，放進合成讓下一次比較容易成功）、配方書裡發現過的配方；卡片上鎖記在 cards[k].locked
      magicShards: 0, recipesFound: [],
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

  // 存在哪裡（target）：
  //   'local'   這台裝置（localStorage）：已核准的帳號登入後的雲端副本；單檔試玩版和沒設定雲端時也是
  //   'session' 只存在這個分頁（sessionStorage）：沒登入或帳號還沒核准的試玩，重新整理還在，關掉分頁就沒了
  //   null      還不知道有沒有登入（剛開網頁）：先只放在記憶體，知道之後再存
  // 讀的時候先看這個分頁有沒有試玩進度，沒有才讀這台裝置的存檔（舊的裝置存檔不刪，試玩時只讀不寫）
  const LocalAdapter = {
    mem: null, target: null,
    load() {
      try {
        const raw = sessionStorage.getItem(KEY) || localStorage.getItem(KEY);
        return raw ? migrate(JSON.parse(raw)) : null;
      } catch (e) { return this.mem ? JSON.parse(this.mem) : null; }
    },
    save(data) {
      const s = JSON.stringify(data);
      this.mem = s;
      try {
        if (this.target === 'local') localStorage.setItem(KEY, s);
        else if (this.target === 'session') sessionStorage.setItem(KEY, s);
      } catch (e) { /* 不能用時只有記憶體 */ }
    },
    // 這個分頁的試玩進度不要了（帳號核准、登出時）
    clearSession() { try { sessionStorage.removeItem(KEY); } catch (e) { /* 不能用 sessionStorage */ } },
    // 登出時清掉這台裝置的存檔（已核准帳號的雲端副本）和這個分頁的試玩進度
    clear() {
      this.mem = null;
      try { localStorage.removeItem(KEY); } catch (e) { /* 不能用 localStorage 時只有記憶體 */ }
      this.clearSession();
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
    // mbh-v62：lastAt = 這次開遊戲最後一次存上雲端的時間；lastActive = 雲端家長資料裡記的 activeChildId（一樣就不再寫家長資料）
    lastAt: 0, lastActive: undefined,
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
    async signOut() { this.lastAt = 0; this.lastActive = undefined; await this.fb.authM.signOut(this.fb.auth); },
    async load() {
      const { fsM, db } = this.fb, uid = this.user.uid;
      const pRef = fsM.doc(db, 'parents', uid);
      const pSnap = await fsM.getDoc(pRef);
      const kids = await fsM.getDocs(fsM.collection(db, 'parents', uid, 'children'));
      const data = emptySave();
      data.parent = { uid, displayName: this.user.displayName || '家長', mode: 'cloud' };
      if (pSnap.exists()) data.activeChildId = pSnap.data().activeChildId || null;
      this.lastActive = pSnap.exists() ? data.activeChildId : undefined;
      kids.forEach((d) => (data.children[d.id] = d.data()));
      return migrate(data);
    },
    async save(data, changedChildIds) {
      const { fsM, db } = this.fb, uid = this.user.uid;
      const batch = fsM.writeBatch(db);
      const active = data.activeChildId || null;
      // mbh-v62：家長資料只在第一次存、整份存、或換了在玩的小孩時才寫（每寫一份文件都算一次免費額度）
      const writeParent = !changedChildIds || this.lastActive === undefined || this.lastActive !== active;
      if (writeParent) batch.set(fsM.doc(db, 'parents', uid), { activeChildId: active, updatedAt: DK.now(), schema: SCHEMA }, { merge: true });
      const ids = (changedChildIds || Object.keys(data.children)).filter((id) => data.children[id]);
      ids.forEach((id) => batch.set(fsM.doc(db, 'parents', uid, 'children', id), clean(data.children[id])));
      if (!writeParent && !ids.length) return; // 沒有東西要存
      await batch.commit();
      this.lastAt = DK.now();
      if (writeParent) this.lastActive = active;
      // 存上雲端成功後，記下這個小孩屬於哪個帳號（之後在雲端刪掉，本機的舊副本就不會再傳回去）
      let marked = false;
      ids.forEach((id) => { const c = data.children[id]; if (c && c.cloudUid !== uid) { c.cloudUid = uid; marked = true; } });
      if (marked) LocalAdapter.save(data);
    },
    async removeChild(id) {
      const { fsM, db } = this.fb;
      await fsM.deleteDoc(fsM.doc(db, 'parents', this.user.uid, 'children', id));
    },
    // ---- 登入核准 ----
    // 誰是管理者、誰已核准，都只記在 Firestore（admins/{uid}、approved/{uid}），程式和規則檔裡不放任何帳號
    async isAdmin() {
      const { fsM, db } = this.fb;
      try { return (await fsM.getDoc(fsM.doc(db, 'admins', this.user.uid))).exists(); } catch (e) { return false; }
    },
    async hasRequested() {
      const { fsM, db } = this.fb;
      try { return (await fsM.getDoc(fsM.doc(db, 'requests', this.user.uid))).exists(); } catch (e) { return false; }
    },
    // 申請開通：只送 Google 名字、Email、時間給管理者看
    async requestAccess() {
      const { fsM, db } = this.fb, u = this.user;
      const batch = fsM.writeBatch(db);
      batch.set(fsM.doc(db, 'requests', u.uid), { name: String(u.displayName || '').slice(0, 60), email: u.email || '', at: DK.now() });
      await batch.commit();
    },
    async listAccess() {
      const { fsM, db } = this.fb, read = async (col) => {
        const out = []; (await fsM.getDocs(fsM.collection(db, col))).forEach((d) => out.push(Object.assign({ uid: d.id }, d.data()))); return out.sort((a, b) => (b.at || 0) - (a.at || 0));
      };
      return { requests: await read('requests'), approved: await read('approved') };
    },
    async approve(r) {
      const { fsM, db } = this.fb, batch = fsM.writeBatch(db);
      batch.set(fsM.doc(db, 'approved', r.uid), { name: String(r.name || '').slice(0, 60), email: String(r.email || '').slice(0, 120), at: DK.now() });
      batch.delete(fsM.doc(db, 'requests', r.uid));
      await batch.commit();
    },
    async deny(uid) { const { fsM, db } = this.fb; await fsM.deleteDoc(fsM.doc(db, 'requests', uid)); },
    async revoke(uid) { const { fsM, db } = this.fb; await fsM.deleteDoc(fsM.doc(db, 'approved', uid)); },
  };
  const denied = (e) => /permission|insufficient/i.test(String((e && (e.code || e.message)) || ''));

  // 對外：DK.Store
  const Store = {
    data: null, cloud: FirebaseAdapter, dirty: new Set(), timer: null, listeners: [],
    notice: '', // 給畫面顯示一次的訊息（例如登入後找回雲端角色）
    // 雲端存檔的資格：'local' 沒有雲端（單檔試玩版、沒設定）、'unknown' 還不知道有沒有登入、'guest' 沒登入試玩、
    // 'pending' 登入了但帳號還沒核准、'ok' 已核准可以存雲端
    access: 'unknown', isAdmin: false, requested: false,
    cloudBlocked: false, // 登入了但還沒讀到雲端：這段時間不把本機進度寫上雲端，以免蓋掉較新的雲端進度
    boot() {
      const noCloud = !FirebaseAdapter.configured() || DK.SINGLE_FILE;
      this.access = noCloud ? 'local' : 'unknown';
      LocalAdapter.target = noCloud ? 'local' : null;
      this.data = LocalAdapter.load() || emptySave();
      return this.data;
    },
    setAccess(a) {
      this.access = a;
      LocalAdapter.target = a === 'ok' || a === 'local' ? 'local' : 'session';
      if (a === 'ok') LocalAdapter.clearSession(); // 核准了：試玩進度已經合併進雲端，之後讀這台裝置的雲端副本
    },
    async bootCloud() {
      if (!FirebaseAdapter.configured() || DK.SINGLE_FILE) return false;
      try {
        await FirebaseAdapter.init(async (u) => {
          if (u) await this.syncFromCloud(u);
          else {
            this.cloudBlocked = false; showCloudReadFail(false);
            this.isAdmin = false; this.requested = false;
            this.data.parent = { uid: 'local', displayName: '這台裝置', mode: 'local' };
            this.setAccess('guest'); LocalAdapter.save(this.data);
          }
          this.emit();
        });
        return true;
      } catch (e) {
        console.warn('Firebase 無法啟動', e);
        this.setAccess('guest'); LocalAdapter.save(this.data); this.emit(); // 連不上雲端：照試玩方式，只存在這個分頁
        return false;
      }
    },
    // 帳號還沒核准：按「申請開通」
    async requestAccess() {
      await FirebaseAdapter.requestAccess();
      this.requested = true; this.emit();
    },
    // 再檢查一次有沒有被核准（不用重新整理）
    async recheckAccess() {
      if (!FirebaseAdapter.user) return false;
      await this.syncFromCloud(FirebaseAdapter.user); this.emit();
      return this.access === 'ok';
    },
    // 登入後讀雲端並和本機合併；讀不到時顯示提示，先用本機進度，不寫上雲端
    async syncFromCloud(u) {
      let cloudData;
      this.isAdmin = await FirebaseAdapter.isAdmin();
      try { cloudData = await FirebaseAdapter.load(); }
      catch (e) {
        if (denied(e)) {
          // 規則不讓讀：這個帳號還沒核准。進度照試玩方式只存在這個分頁，不寫雲端也不寫這台裝置
          this.cloudBlocked = false; showCloudReadFail(false);
          this.requested = await FirebaseAdapter.hasRequested();
          this.setAccess('pending'); LocalAdapter.save(this.data);
          return false;
        }
        console.warn('雲端進度讀不到', e);
        this.cloudBlocked = true;
        // 這台裝置上本來就是這個帳號的雲端副本，才繼續存在裝置上；不然先只存在這個分頁
        this.setAccess(this.data.parent && this.data.parent.uid === u.uid ? 'ok' : 'pending-offline');
        showCloudReadFail(true, () => { if (FirebaseAdapter.user) this.syncFromCloud(FirebaseAdapter.user).then(() => this.emit()); });
        return false;
      }
      this.cloudBlocked = false; showCloudReadFail(false); this.requested = false;
      this.setAccess('ok');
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
      if (FirebaseAdapter.user && this.access !== 'ok') {
        // 還沒核准的帳號：雲端本來就沒有它的進度，直接登出，留在這個分頁繼續試玩
        await FirebaseAdapter.signOut();
        this.isAdmin = false; this.requested = false; this.cloudBlocked = false; showCloudReadFail(false);
        this.setAccess('guest'); LocalAdapter.save(this.data); this.emit();
        return true;
      }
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
      this.isAdmin = false; this.requested = false; this.setAccess('guest');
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
      if (FirebaseAdapter.user && this.access === 'ok') { try { await FirebaseAdapter.removeChild(id); } catch (e) { console.warn(e); } }
    },
    // 家長專區「刪除這個角色」：先刪雲端，雲端刪成功才刪這台裝置上的；雲端失敗就整個不刪，並丟出原因
    canDeleteChild(id) {
      const c = this.data.children[id];
      if (!c) return { ok: false, why: '找不到這個角色' };
      if (Object.keys(this.data.children).length < 2) return { ok: false, why: '只剩這一個角色，不能刪除' };
      if (FirebaseAdapter.user && this.access === 'ok') {
        if (this.cloudBlocked) return { ok: false, why: '雲端進度現在讀不到，等讀到了再刪，不然這個角色之後會再出現' };
      } else if (c.cloudUid && FirebaseAdapter.configured() && !DK.SINGLE_FILE) {
        return { ok: false, why: FirebaseAdapter.user ? '這個角色存在雲端，等帳號開通雲端存檔後再刪除，不然它之後會再出現'
          : '這個角色存在雲端，請先用 Google 登入再刪除，不然下次登入它會再出現' };
      }
      return { ok: true };
    },
    async deleteChild(id) {
      const chk = this.canDeleteChild(id);
      if (!chk.ok) throw new Error(chk.why);
      clearTimeout(this.timer); this.dirty.delete(id);
      if (FirebaseAdapter.user && this.access === 'ok') {
        let tm;
        const late = new Promise((_, rej) => { tm = setTimeout(() => rej(new Error('雲端沒有回應，請確認網路再試一次')), 15000); });
        try { await Promise.race([FirebaseAdapter.removeChild(id), late]); } finally { clearTimeout(tm); }
      }
      delete this.data.children[id];
      if (this.data.activeChildId === id) this.data.activeChildId = null;
      await this.flush();
    },
    touch(child) { child.updatedAt = DK.now(); this.dirty.add(child.id); this.saveSoon(); },
    // mbh-v62：平常（每答一題）只存在這台裝置；雲端在過關、離開或關掉頁面（flush）時存，
    // 或是有沒存上雲端的進度、離上次存雲端已經超過 5 分鐘時補存一次
    saveSoon() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        const due = DK.now() - (FirebaseAdapter.lastAt || 0) >= CLOUD_EVERY;
        const parentChanged = FirebaseAdapter.lastActive !== undefined && FirebaseAdapter.lastActive !== (this.data.activeChildId || null);
        if (due && (this.dirty.size || parentChanged)) this.flush(); else LocalAdapter.save(this.data);
      }, 600);
    },
    async flush() {
      LocalAdapter.save(this.data);
      if (FirebaseAdapter.user && this.access === 'ok' && !this.cloudBlocked) {
        const ids = [...this.dirty]; this.dirty.clear();
        try { await FirebaseAdapter.save(this.data, ids); } catch (e) { ids.forEach((i) => this.dirty.add(i)); warnCloudFail(e); }
      }
    },
    exportText() { return JSON.stringify(this.data); },
  };
  DK.Store = Store;
})(window.DK);
