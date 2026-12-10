// Cosmind ↔ 휴대폰 기능 연결
// 웹(브라우저)에서는 아무 일도 하지 않고, 앱으로 실행될 때만 동작해요.
import { Capacitor, registerPlugin } from '@capacitor/core';
const Secure = registerPlugin('Secure'); // 안드로이드: 앱 전환 화면 가리기·캡처 막기 (MainActivity에 들어 있음)
import { Preferences } from '@capacitor/preferences';
import { App } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { BiometricAuth } from '@aparajita/capacitor-biometric-auth';

const isApp = Capacitor.isNativePlatform();
const MIRROR = 'cosmind-mirror'; // 앱 저장소에 두는 사본 이름
const mine = (k) => typeof k === 'string' && k.startsWith('cosmind');

// 1) 브라우저 저장소(localStorage)의 cosmind 값들을 앱 저장소에도 똑같이 보관
//    (휴대폰이 공간이 부족할 때 웹 저장소를 지우는 경우를 대비)
let mirrorTimer = null;
function scheduleMirror() {
  clearTimeout(mirrorTimer);
  mirrorTimer = setTimeout(async () => {
    const all = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (mine(k)) all[k] = localStorage.getItem(k);
    }
    try { await Preferences.set({ key: MIRROR, value: JSON.stringify(all) }); } catch (e) { /* 다음 저장 때 다시 */ }
  }, 400);
}
function watchStorage() {
  const proto = Storage.prototype;
  const set = proto.setItem, del = proto.removeItem;
  proto.setItem = function (k, v) { set.call(this, k, v); if (this === localStorage && mine(k)) scheduleMirror(); };
  proto.removeItem = function (k) { del.call(this, k); if (this === localStorage && mine(k)) scheduleMirror(); };
}
async function restoreIfEmpty() {
  if (localStorage.getItem('cosmind-data-v2') !== null) return;
  try {
    const { value } = await Preferences.get({ key: MIRROR });
    if (!value) return;
    const all = JSON.parse(value);
    for (const k of Object.keys(all)) if (mine(k) && typeof all[k] === 'string') localStorage.setItem(k, all[k]);
  } catch (e) { /* 사본이 없거나 깨졌으면 빈 하늘로 시작 */ }
}

// 2) 지문·얼굴 인식
let bio = { isAvailable: false, deviceIsSecure: false };
async function checkBio() {
  try { bio = await BiometricAuth.checkBiometry(); } catch (e) { bio = { isAvailable: false, deviceIsSecure: false }; }
  return bio;
}
async function authenticate() {
  try {
    await BiometricAuth.authenticate({
      reason: 'Cosmind 숨김을 풀어요',
      cancelTitle: '취소',
      allowDeviceCredential: true,
      iosFallbackTitle: '암호 사용',
      androidTitle: 'Cosmind',
      androidSubtitle: '지문이나 얼굴로 확인해 주세요',
      androidConfirmationRequired: false,
    });
    return true;
  } catch (e) {
    return false;
  }
}

async function ready() {
  if (!isApp) return;
  watchStorage();
  await restoreIfEmpty();
  await checkBio();
  try { await StatusBar.setStyle({ style: Style.Dark }); } catch (e) {}
  if (Capacitor.getPlatform() === 'android') { try { await StatusBar.setBackgroundColor({ color: '#070912' }); } catch (e) {} }
  // 앱이 뒤로 갈 때(홈 버튼, 다른 앱) 화면에 알려 줌 → 자동 숨김에 사용
  App.addListener('pause', () => window.dispatchEvent(new Event('cosmind-pause')));
  App.addListener('resume', () => { checkBio(); });
  setTimeout(() => { SplashScreen.hide().catch(() => {}); }, 300);
}

async function secure(on) {
  if (!isApp || Capacitor.getPlatform() !== 'android') return false;
  try { await Secure.set({ on: !!on }); return true; } catch (e) { return false; }
}

window.CosmindNative = {
  secure, canSecure: () => isApp && Capacitor.getPlatform() === 'android',
  isApp,
  platform: Capacitor.getPlatform(),
  ready,
  canBio: () => isApp && (bio.isAvailable || bio.deviceIsSecure),
  authenticate,
};
