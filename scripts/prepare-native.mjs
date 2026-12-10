// 안드로이드·iOS 프로젝트를 준비해요. (없으면 만들고, 로그인 설정·아이콘·시작 화면을 넣고, 화면을 복사)
// 사용: npm run prepare:native          → 안드로이드
//       npm run prepare:native -- --ios → 아이폰(맥에서)도 함께
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, copyFileSync, mkdirSync } from 'node:fs';

const run = (cmd) => { console.log('\n▶ ' + cmd); execSync(cmd, { stdio: 'inherit' }); };
const wantIOS = process.argv.includes('--ios') || existsSync('ios');
const GSERVICES = 'firebase/google-services.json';
const GPLIST = 'firebase/GoogleService-Info.plist';
const AUTH = '@capacitor-firebase/authentication';

run('npm run build:native');

// Firebase 설정 파일이 없으면 로그인 플러그인을 빼고 만들어요 (빼지 않으면 앱이 켜지자마자 꺼져요)
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const plugins = Object.keys(pkg.dependencies).filter((d) => !['@capacitor/core', '@capacitor/android', '@capacitor/ios', 'firebase'].includes(d));
const cfg = JSON.parse(readFileSync('capacitor.config.json', 'utf8'));
cfg.android = cfg.android || {}; cfg.ios = cfg.ios || {};
cfg.android.includePlugins = existsSync(GSERVICES) ? plugins : plugins.filter((p) => p !== AUTH);
cfg.ios.includePlugins = existsSync(GPLIST) ? plugins : plugins.filter((p) => p !== AUTH);
writeFileSync('capacitor.config.json', JSON.stringify(cfg, null, 2) + '\n');
console.log(existsSync(GSERVICES) ? '✔ 안드로이드 구글 로그인 켜짐' : '… firebase/google-services.json 이 없어 안드로이드 앱 로그인은 꺼진 채로 만들어요');

if (!existsSync('android')) run('npx cap add android');
if (wantIOS && !existsSync('ios')) run('npx cap add ios');

// 안드로이드: 구글 로그인 부품 켜기 + Firebase 설정 파일 넣기
const vars = 'android/variables.gradle';
if (existsSync(vars)) {
  let v = readFileSync(vars, 'utf8');
  if (!v.includes('rgcfaIncludeGoogle')) v = v.replace('ext {', "ext {\n    rgcfaIncludeGoogle = true\n    androidxCredentialsVersion = '1.3.0'");
  writeFileSync(vars, v);
}
if (existsSync(GSERVICES)) copyFileSync(GSERVICES, 'android/app/google-services.json');

// 안드로이드: 앱 전환 화면 가리기·화면 캡처 막기 (Secure 플러그인)
if (existsSync('android')) {
  const pkgName = cfg.appId || 'kr.cosmind.app';
  const dir = 'android/app/src/main/java/' + pkgName.split('.').join('/');
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + '/SecurePlugin.java', `package ${pkgName};

import android.view.WindowManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "Secure")
public class SecurePlugin extends Plugin {
    @PluginMethod
    public void set(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            call.resolve();
        });
    }
}
`);
  writeFileSync(dir + '/MainActivity.java', `package ${pkgName};

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SecurePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`);
  console.log('✔ 화면 가리기 플러그인 넣음');
}

// 아이폰: 얼굴 인식 문구, Firebase 설정 파일
const plist = 'ios/App/App/Info.plist';
if (existsSync(plist)) {
  let s = readFileSync(plist, 'utf8');
  if (!s.includes('NSFaceIDUsageDescription')) {
    s = s.replace('<dict>', '<dict>\n\t<key>NSFaceIDUsageDescription</key>\n\t<string>숨겨 둔 생각을 다시 볼 때 본인인지 확인해요.</string>');
    writeFileSync(plist, s);
  }
  if (existsSync(GPLIST)) copyFileSync(GPLIST, 'ios/App/App/GoogleService-Info.plist');
}

const targets = ['--android', wantIOS ? '--ios' : ''].join(' ').trim();
run(`npx capacitor-assets generate ${targets} --iconBackgroundColor "#0B0F1E" --iconBackgroundColorDark "#0B0F1E" --splashBackgroundColor "#070912" --splashBackgroundColorDark "#070912"`);
run('npx cap sync');
console.log('\n✔ 준비 끝');
