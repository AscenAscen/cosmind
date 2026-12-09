# Cosmind 앱 (2단계: 휴대폰 앱으로 포장)

웹으로 만든 Cosmind를 그대로 휴대폰 앱으로 감싼 프로젝트예요.
한 번 GitHub에 올려 두면 두 가지가 **자동으로** 만들어져요.

| 무엇 | 어떤 폰 | 어떻게 받나요 |
| --- | --- | --- |
| 안드로이드 설치 파일 (APK) | 안드로이드 | GitHub의 Actions 탭에서 내려받아 폰에 설치 |
| 홈 화면 앱 (웹앱) | 아이폰·안드로이드 모두 | 주소를 열고 "홈 화면에 추가" |

> 컴퓨터에 따로 프로그램을 설치하지 않아도 돼요. 브라우저만 있으면 됩니다.

---

## 1. GitHub에 올리기 (처음 한 번)

1. github.com에 로그인하고 오른쪽 위 **＋ → New repository**를 누르세요.
2. 이름에 `cosmind`라고 쓰고 **Create repository**를 누르세요.
   - 아이폰용 홈 화면 앱(2번 방법)까지 쓰려면 **Public**으로 만드세요. (무료 계정은 Public이어야 GitHub Pages를 쓸 수 있어요. 올라가는 건 앱 코드뿐이고, 내가 심은 별은 각자 휴대폰에만 저장되니 공개되지 않아요.)
3. 만든 저장소 화면에서 **uploading an existing file** 글자를 누르세요.
4. 이 압축 파일을 푼 폴더 **안의 내용 전부**를 끌어다 놓으세요. 폴더 5개(`.github`, `assets`, `scripts`, `src`, `www`)와 파일 5개(`package.json`, `package-lock.json`, `capacitor.config.json`, `README.md`, `.gitignore`)예요.
   - `.github` 폴더는 점(.)으로 시작해서 숨겨져 있을 수 있어요. 윈도우 탐색기: 보기 → 표시 → **숨긴 항목** 체크. 맥 Finder: `Command + Shift + .`
5. 아래 **Commit changes**를 누르면 끝이에요.

## 2. 안드로이드 폰에 설치하기

1. 저장소 위쪽 **Actions** 탭을 누르세요.
2. **안드로이드 앱 만들기 (APK)**가 돌고 있어요. 초록 체크(✔)가 뜰 때까지 5~10분 기다리세요.
3. 그 줄을 눌러 들어가면 맨 아래 **Artifacts**에 `Cosmind-android-apk`가 있어요. 눌러서 내려받으세요.
4. 받은 zip을 풀면 `Cosmind.apk`가 나와요. 이 파일을 폰으로 옮기세요. (카카오톡 나에게 보내기, 구글 드라이브 등)
5. 폰에서 파일을 누르면 설치돼요. "출처를 알 수 없는 앱" 경고가 나오면 **설정 → 이 출처 허용**을 켜고 다시 누르세요.

> 이 APK는 나만 쓰는 시험용(디버그) 버전이에요. 플레이스토어에 올리는 정식 버전은 4단계(출시)에서 서명해서 만들어요.

## 3. 아이폰에서 쓰기 (홈 화면 앱)

1. 저장소의 **Settings → Pages**로 가세요.
2. **Source**를 **GitHub Actions**로 바꾸세요.
3. **Actions** 탭에서 **홈 화면 앱 올리기 (GitHub Pages)**를 눌러 **Run workflow**를 한 번 눌러 주세요. (처음 한 번만)
4. 끝나면 `https://내아이디.github.io/cosmind/` 주소가 생겨요.
5. 아이폰 **사파리**로 그 주소를 열고, 아래 **공유 버튼 → 홈 화면에 추가**를 누르세요.
6. 홈 화면의 Cosmind 아이콘으로 열면 앱처럼 전체 화면으로 열리고, 한 번 연 뒤에는 인터넷이 없어도 열려요.

> 아이폰 정식 앱(앱스토어)은 맥 컴퓨터와 애플 개발자 계정이 있어야 만들 수 있어요. 그건 4단계에서 진행해요. 맥에서 `npm run prepare:native -- --ios` 한 줄이면 아이폰 프로젝트가 준비돼요.

## 4. 앱에서만 되는 기능

| 기능 | 설명 |
| --- | --- |
| 지문·얼굴 인식 | 조절하기 → 숨김 모드 → **지문·얼굴 인식으로 숨김 풀기**. 로고를 꾹 누르면 지문·얼굴로 확인해요. |
| 이중 저장 | 별을 브라우저 저장소와 앱 저장소 두 곳에 보관해요. 휴대폰이 공간 정리로 한쪽을 지워도 되살아나요. |
| 자동 숨김 | 홈 버튼을 누르거나 다른 앱으로 가면 바로 숨겨져요. (조절하기에서 켜기) |
| 시작 화면·아이콘 | Cosmind 나선 문양 아이콘과 어두운 시작 화면 |

## 5. 지금까지 심은 별 옮기기

웹 페이지 Cosmind와 앱은 저장 공간이 달라서 별이 자동으로 넘어오지 않아요.

1. 원래 쓰던 Cosmind 페이지에서 **조절하기 → 내보내기(복사)**
2. 복사된 글을 카카오톡 나에게 보내기 등으로 폰에 옮기기
3. 앱에서 **조절하기 → 불러오기** 칸에 붙여넣고 **불러오기**

## 6. 화면을 고치고 싶을 때

- 화면 코드는 `www/index.html` 하나예요. GitHub에서 이 파일을 열어 연필(✏️) 버튼으로 고치고 **Commit changes**를 누르면, 안드로이드 APK와 홈 화면 앱이 자동으로 다시 만들어져요.
- 안드로이드 앱은 새 APK를 다시 설치하면 별은 그대로 남고 화면만 바뀌어요.

## 7. 문제가 생기면

- Actions에서 빨간 ✖가 뜨면, 그 줄을 눌러 빨간 단계의 글을 복사해서 Claude에게 보여 주세요.
- 홈 화면 앱이 옛 화면으로 보이면, 앱을 완전히 닫았다가 두 번 열어 주세요. (새 버전을 받아 오는 데 한 번이 걸려요)

---

## 3단계: 로그인과 동기화 (Firebase)

구글로 로그인하면 폰·컴퓨터·홈 화면 앱이 같은 은하를 보여 줘요. 별은 Firebase(구글의 서버)에 하나씩 저장되고, **로그인한 본인만** 읽고 쓸 수 있게 막혀 있어요(`firestore.rules`).

### 한 번만 하는 설정 (Firebase 콘솔)

1. **console.firebase.google.com** → 프로젝트 만들기 → 이름 `cosmind` (Google 애널리틱스는 꺼도 돼요)
2. **Authentication**(인증) → 시작하기 → 로그인 방법에서 **Google** 사용 설정 → 지원 이메일 고르고 저장
3. Authentication → **설정 → 승인된 도메인** → 도메인 추가: `ascenascen.github.io`
4. **Firestore Database** → 데이터베이스 만들기 → 위치 `asia-northeast3 (서울)` → **프로덕션 모드**
5. Firestore → **규칙** 탭 → 내용을 모두 지우고 `firestore.rules` 내용을 붙여넣기 → **게시**
6. 프로젝트 설정(톱니) → 내 앱 → **웹 앱(</>)** 추가 → 이름 `cosmind-web` → 나오는 `firebaseConfig` 값 6개를 `www/firebase-config.js`의 빈칸에 옮겨 적기
7. 프로젝트 설정 → 내 앱 → **Android 앱** 추가
   - 패키지 이름: `kr.cosmind.app`
   - 디버그 서명 인증서 SHA-1: `AB:15:C0:11:92:F3:AA:8A:B7:5D:DA:C6:8F:A6:F9:40:77:30:7E:65`
   - `google-services.json` 내려받기 → 저장소의 `firebase` 폴더에 올리기

### 알아 두기

- `keystore/cosmind-debug.keystore`는 시험용 앱에 항상 같은 서명을 하려고 넣은 키예요. 구글 로그인이 이 서명(SHA-1)으로 앱을 알아봐요. 시험용이라 공개돼도 괜찮지만, **플레이스토어 정식 출시 때는 별도 키를 따로 만들어 비밀로** 써요.
- 여러 기기에서 같은 별을 동시에 고치면 **나중에 고친 쪽**이 남아요.
- 인터넷이 없을 때 고친 것은 연결되면 자동으로 올라가요.
- Claude 안에서 여는 Cosmind 페이지에서는 동기화가 안 돼요. 앱이나 GitHub Pages 주소에서 써 주세요.

---

### 개발자용 참고

- 구성: Capacitor 9, 웹 화면 `www/`, 휴대폰 기능 연결 `src/native.js` → `npm run build:native`로 `www/native.js` 생성
- 플러그인: @capacitor/app, preferences, splash-screen, status-bar, @aparajita/capacitor-biometric-auth
- 안드로이드·iOS 폴더는 저장소에 두지 않고 `npm run prepare:native`(iOS는 `-- --ios`)로 만들어요. 아이콘·시작 화면(`assets/` 원본)과 Face ID 문구도 이때 함께 들어가요. GitHub Actions도 같은 명령을 써요.
- 앱 ID: `kr.cosmind.app` (출시 전에 바꿀 수 있음)
- 필요 환경: Node.js 24 이상, JDK 21, Android SDK 37 / iOS는 Xcode(맥)
