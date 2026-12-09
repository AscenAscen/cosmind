// 안드로이드·iOS 프로젝트를 준비해요. (없으면 만들고, 아이콘·시작 화면을 넣고, 화면을 복사)
// 사용: npm run prepare:native          → 안드로이드
//       npm run prepare:native -- --ios → 아이폰(맥에서)도 함께
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const run = (cmd) => { console.log('\n▶ ' + cmd); execSync(cmd, { stdio: 'inherit' }); };
const wantIOS = process.argv.includes('--ios') || existsSync('ios');

run('npm run build:native');

if (!existsSync('android')) run('npx cap add android');
if (wantIOS && !existsSync('ios')) run('npx cap add ios');

// 얼굴 인식(Face ID)을 쓰려면 아이폰에 이유 문구가 꼭 있어야 해요.
const plist = 'ios/App/App/Info.plist';
if (existsSync(plist)) {
  let s = readFileSync(plist, 'utf8');
  if (!s.includes('NSFaceIDUsageDescription')) {
    s = s.replace('<dict>', '<dict>\n\t<key>NSFaceIDUsageDescription</key>\n\t<string>숨겨 둔 생각을 다시 볼 때 본인인지 확인해요.</string>');
    writeFileSync(plist, s);
  }
}

const targets = ['--android', wantIOS ? '--ios' : ''].join(' ').trim();
run(`npx capacitor-assets generate ${targets} --iconBackgroundColor "#0B0F1E" --iconBackgroundColorDark "#0B0F1E" --splashBackgroundColor "#070912" --splashBackgroundColorDark "#070912"`);
run('npx cap sync');
console.log('\n✔ 준비 끝');
