// Cosmind 로그인·동기화
// - 구글 로그인 (웹: 팝업 / 앱: 휴대폰의 구글 계정 화면)
// - Firestore에 별을 하나씩 저장: users/{내 uid}/stars/{별 id}, 가운데 주제·연결선: users/{uid}/meta/main
// - 각 별의 마지막 수정 시각(u)을 비교해서 더 최근 것을 남겨요 (지운 별은 "지움" 표시로 전달)
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { initializeApp } from 'firebase/app';
import {
  getAuth, initializeAuth, indexedDBLocalPersistence, GoogleAuthProvider,
  signInWithCredential, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut,
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, memoryLocalCache,
  collection, doc, onSnapshot, writeBatch, getDocs, getDoc,
} from 'firebase/firestore';

const isApp = Capacitor.isNativePlatform();
let auth = null, db = null, user = null, app = null, ui = null;
let unsubs = [], pushTimer = null, pushing = false, again = false, ready = false;
let gid = ''; // 지금 보는 은하 ('' = 첫 은하)
const base = (uid) => (gid ? ['users', uid, 'g', gid] : ['users', uid]);

const WM = (uid) => 'cosmind-pushed-' + uid + (gid ? '@' + gid : ''); // 어디까지 올렸는지 (시각), 은하마다 따로
const getWM = () => { try { return +localStorage.getItem(WM(user.uid)) || 0; } catch (e) { return 0; } };
const setWMk = (k, t) => { try { localStorage.setItem(k, String(t)); } catch (e) {} };
const GWM = (uid) => 'cosmind-pushed-gal-' + uid;

function status(state, text) { if (ui) ui(state, text, user); }

function start(opts) {
  const cfg = opts.config || {};
  app = opts.app; ui = opts.ui; gid = app.galaxyId && app.galaxyId !== 'main' ? app.galaxyId : '';
  if (!cfg.apiKey || !cfg.projectId) { status('off', 'Firebase 설정이 아직 없어요 (www/firebase-config.js)'); return; }
  const fb = initializeApp(cfg);
  auth = isApp ? initializeAuth(fb, { persistence: indexedDBLocalPersistence }) : getAuth(fb);
  try {
    db = initializeFirestore(fb, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  } catch (e) {
    db = initializeFirestore(fb, { localCache: memoryLocalCache() });
  }
  ready = true;
  if (!isApp) getRedirectResult(auth).catch((e) => status('error', loginError(e)));
  onAuthStateChanged(auth, (u) => {
    stopListening();
    user = u;
    if (!u) { status('out', '로그인하면 다른 기기와 별이 맞춰져요'); return; }
    status('sync', '맞추는 중…');
    listen();
    schedulePush(0);
  });
}

function loginError(e) {
  const c = (e && (e.code || e.message)) || '';
  if (/popup-closed|cancel/i.test(c)) return '로그인을 취소했어요';
  if (/unauthorized-domain/.test(c)) return '이 주소가 Firebase의 승인된 도메인에 없어요';
  if (/network/i.test(c)) return '인터넷 연결을 확인해 주세요';
  return '로그인하지 못했어요 (' + c + ')';
}

async function signIn() {
  if (!ready) return;
  try {
    status('sync', '로그인 중…');
    if (isApp) {
      const r = await FirebaseAuthentication.signInWithGoogle();
      const cred = GoogleAuthProvider.credential(r.credential && r.credential.idToken);
      await signInWithCredential(auth, cred);
    } else {
      const p = new GoogleAuthProvider();
      p.setCustomParameters({ prompt: 'select_account' });
      try { await signInWithPopup(auth, p); }
      catch (e) {
        if (/popup-blocked|operation-not-supported/.test(e.code || '')) await signInWithRedirect(auth, p);
        else throw e;
      }
    }
  } catch (e) { status(user ? 'ok' : 'out', loginError(e)); }
}

async function logOut() {
  if (!ready) return;
  stopListening();
  try { if (isApp) await FirebaseAuthentication.signOut(); } catch (e) {}
  await signOut(auth);
}

function stopListening() { for (const u of unsubs) u(); unsubs = []; clearTimeout(pushTimer); }

// 서버 → 내 기기
function listen() {
  const uid = user.uid;
  unsubs.push(onSnapshot(collection(db, ...base(uid), 'stars'), (snap) => {
    const changes = snap.docChanges().filter((c) => !c.doc.metadata.hasPendingWrites);
    if (!changes.length) { done(snap); return; }
    app.applyRemote((data) => {
      let n = 0;
      for (const ch of changes) {
        if (ch.type === 'removed') continue;
        const r = ch.doc.data(), id = ch.doc.id, ru = +r.u || 0;
        const i = data.stars.findIndex((s) => s.id === id), s = i >= 0 ? data.stars[i] : null;
        if (r.del) {
          if (s && (s.u || 0) <= ru) { for (const k of data.stars) if (k.p === id) k.p = s.p || ''; data.stars.splice(i, 1); data.links = data.links.filter((l) => !l.includes(id)); n++; }
          if ((data.gone[id] || 0) < ru) data.gone[id] = ru;
          continue;
        }
        if ((data.gone[id] || 0) >= ru) continue;
        if (!s || (s.u || 0) < ru) {
          const star = { id, text: String(r.text || ''), memo: String(r.memo || ''), kind: r.kind, mag: r.mag, x: +r.x || 0, y: +r.y || 0, t: +r.t || ru, u: ru, p: typeof r.p === 'string' ? r.p : '', o: +r.o || 0, pin: !!r.pin, done: !!r.done, due: typeof r.due === 'string' ? r.due : '', h: Array.isArray(r.h) ? r.h.slice(0, 5) : [], rep: typeof r.rep === 'string' ? r.rep : '', da: +r.da || 0, lock: !!r.lock, ic: typeof r.ic === 'string' ? r.ic : '', fav: !!r.fav, portal: typeof r.portal === 'string' ? r.portal : '', xl: Array.isArray(r.xl) ? r.xl.slice(0, 20) : [] };
          if (s) data.stars[i] = star; else data.stars.push(star);
          delete data.gone[id]; n++;
        }
      }
      return n;
    });
    done(snap);
  }, (e) => status('error', '받아오지 못했어요: ' + (e.code || e.message))));

  unsubs.push(onSnapshot(doc(db, ...base(uid), 'meta', 'main'), (d) => {
    if (!d.exists() || d.metadata.hasPendingWrites) return;
    const r = d.data();
    app.applyRemote((data) => {
      if ((+r.mu || 0) <= (data.mu || 0)) return 0;
      data.center = String(r.center || '생각정리');
      try { data.links = JSON.parse(r.links || '[]'); } catch (e) {}
      if (typeof r.shape === 'string') data.shape = r.shape;
      if (typeof r.kinds === 'string') { try { const k = JSON.parse(r.kinds); if (Array.isArray(k)) data.kinds = k; } catch (e) {} }
      if (typeof r.cons === 'string') { try { const k = JSON.parse(r.cons); if (Array.isArray(k)) data.cons = k; } catch (e) {} }
      if (typeof r.ltypes === 'string') { try { const k = JSON.parse(r.ltypes); if (Array.isArray(k)) data.ltypes = k; } catch (e) {} }
      data.mu = +r.mu;
      return 1;
    });
  }, () => {}));
  // 은하 목록
  unsubs.push(onSnapshot(doc(db, 'users', uid, 'meta', 'galaxies'), (d) => {
    if (!d.exists() || d.metadata.hasPendingWrites) return;
    if (app.applyGalaxies) app.applyGalaxies(d.data());
  }, () => {}));
}
function done(snap) {
  if (pushing) return;
  status(snap.metadata.fromCache ? 'offline' : 'ok', snap.metadata.fromCache ? '인터넷이 연결되면 맞춰요' : '맞춰졌어요');
}

// 내 기기 → 서버 (바뀐 것만)
function schedulePush(ms) {
  if (!user) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, ms == null ? 1200 : ms);
}
async function push() {
  if (!user || !db) return;
  if (pushing) { again = true; return; }
  pushing = true;
  const uid = user.uid, data = app.data, wm = getWM(), wk = WM(uid), B = base(uid);
  let max = wm;
  const ops = [];
  for (const s of data.stars) {
    const u = s.u || s.t || 0;
    if (u > wm) { ops.push([doc(db, ...B, 'stars', s.id), { text: s.text, memo: s.memo, kind: s.kind, mag: s.mag, x: s.x, y: s.y, t: s.t, u, p: s.p || '', o: s.o || 0, pin: !!s.pin, done: !!s.done, due: s.due || '', h: s.h || [], rep: s.rep || '', da: s.da || 0, lock: !!s.lock, ic: s.ic || '', fav: !!s.fav, portal: s.portal || '', xl: s.xl || [] }]); max = Math.max(max, u); }
  }
  for (const [id, ts] of Object.entries(data.gone || {})) {
    if (ts > wm) { ops.push([doc(db, ...B, 'stars', id), { del: true, u: ts }]); max = Math.max(max, ts); }
  }
  if ((data.mu || 0) > wm) { ops.push([doc(db, ...B, 'meta', 'main'), { center: data.center, links: JSON.stringify(data.links), shape: data.shape || 'six', kinds: JSON.stringify(data.kinds || []), cons: JSON.stringify(data.cons || []), ltypes: JSON.stringify(data.ltypes || []), mu: data.mu }]); max = Math.max(max, data.mu); }
  const G = app.galaxies, gk = GWM(uid); let gwm = 0; try { gwm = +localStorage.getItem(gk) || 0; } catch (e) {}
  const gu = G && G.u > gwm ? G.u : 0;
  if (gu) ops.push([doc(db, 'users', uid, 'meta', 'galaxies'), { list: JSON.stringify(G.list), merged: JSON.stringify(G.merged || {}), u: gu }]);
  if (!ops.length) { pushing = false; status(navigator.onLine === false ? 'offline' : 'ok', navigator.onLine === false ? '인터넷이 연결되면 맞춰요' : '맞춰졌어요'); return; }
  status('sync', `올리는 중… (${ops.length})`);
  try {
    for (let i = 0; i < ops.length; i += 400) {
      const b = writeBatch(db);
      for (const [ref, val] of ops.slice(i, i + 400)) b.set(ref, val);
      await b.commit();
    }
    if (user && user.uid === uid) { setWMk(wk, max); if (gu) setWMk(gk, gu); }
    status('ok', '맞춰졌어요');
  } catch (e) {
    status('error', '올리지 못했어요: ' + (e.code || e.message));
  } finally {
    pushing = false;
    if (again) { again = false; schedulePush(300); }
  }
}

window.CosmindCloud = {
  start, signIn, logOut,
  changed: () => schedulePush(),
  syncNow: () => schedulePush(0),
  async fetchGalaxy(id) { // 다른 은하 목록을 한 번만 읽어 오기 (찾기·연결용)
    if (!user || !db) return null;
    const uid = user.uid, B = id && id !== 'main' ? ['users', uid, 'g', id] : ['users', uid];
    try {
      const qs = await getDocs(collection(db, ...B, 'stars'));
      const stars = []; let mx = 0;
      qs.forEach((d) => { const r = d.data(), ru = +r.u || 0; mx = Math.max(mx, ru); if (!r.del) stars.push({ ...r, id: d.id, u: ru }); });
      let meta = {}; try { const m = await getDoc(doc(db, ...B, 'meta', 'main')); if (m.exists()) meta = m.data(); } catch (e) {}
      const P = (v) => { try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
      setWMk('cosmind-pushed-' + uid + (id && id !== 'main' ? '@' + id : ''), mx);
      return { stars, center: meta.center, shape: meta.shape, links: P(meta.links), kinds: P(meta.kinds), cons: P(meta.cons), ltypes: P(meta.ltypes), mu: +meta.mu || 0 };
    } catch (e) { return null; }
  },
  switchGalaxy(id) { stopListening(); gid = id && id !== 'main' ? id : ''; if (user && db) { status('sync', '맞추는 중…'); listen(); schedulePush(0); } },
  get user() { return user; },
};
