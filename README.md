# 국제 정치 · 기말고사 이후 심화 탐구 활동

명덕외고 2학년 국제 정치 스터디의 기말고사 이후 4차시 활동 사이트입니다.

| 주소 | 내용 |
|---|---|
| `/` | 처음 화면 |
| `/game/` | 모의 외교 게임 (1차시 모의 안보리 · 3차시 1904 대한제국) |
| `/slides/1/` ~ `/slides/4/` | 차시별 발표 슬라이드 (타이머 포함) |
| `/api/ai` | 게임이 AI를 부르는 서버 함수 (Gemini, 모델 자동 전환) |
| `/api/models` | 이 키로 쓸 수 있는 Gemini 모델 목록 |
| `/api/config` | 휴대폰 참여용 Firebase 설정 전달 |

## 배포 순서

1. GitHub에서 새 저장소를 만들고 이 폴더의 파일을 모두 올립니다.
2. Vercel에서 **Add New → Project**로 그 저장소를 가져옵니다. 프레임워크는 **Other**, 빌드 설정은 비워 둡니다.
3. **Settings → Environment Variables**에 다음을 넣습니다.
   - `GEMINI_API_KEY` — Google AI Studio에서 만든 API 키
   - `ACCESS_CODE` — 스터디원에게만 알려 줄 접속 코드 (아무 문자열)
   - `GEMINI_MODEL` — 선택. 비우면 `gemini-flash-latest`, 안 되면 `gemini-2.5-flash`를 씁니다.
4. 휴대폰 참여를 쓰려면 아래 'Firebase 설정'을 마치고 `FIREBASE_CONFIG`도 넣습니다.
5. 환경 변수를 넣은 뒤 **Deployments → Redeploy**를 한 번 합니다.
6. 게임 첫 화면의 '접속 코드' 칸에 `ACCESS_CODE`와 같은 값을 넣으면 AI가 동작합니다.

API 키는 서버 함수에만 있고 브라우저로 보내지지 않습니다. 접속 코드가 없으면 아무나 주소만 알아도 무료 한도를 쓸 수 있으니 꼭 설정하세요.

## Firebase 설정 (휴대폰 참여)

스터디 사이트(study-site)와 **다른 새 Firebase 프로젝트**를 쓰세요. 익명 로그인을 켜면 그 프로젝트의 '로그인한 사용자만' 규칙을 익명 사용자도 통과하게 되므로, 학생 정보가 있는 프로젝트에서는 켜면 안 됩니다.

1. Firebase 콘솔에서 새 프로젝트 → 웹 앱 추가 → 나오는 `firebaseConfig` 객체를 복사합니다.
2. **Authentication → 로그인 방법 → 익명**을 사용 설정합니다.
3. **Firestore Database**를 만들고, 규칙에 아래를 붙여 넣어 게시합니다.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /ipgame_rooms/{room}/{document=**} {
      allow read, write: if request.auth != null;
    }
    match /ipgame_rooms/{room} {
      allow read, write: if request.auth != null;
    }
  }
}
```

4. Vercel 환경 변수 `FIREBASE_CONFIG`에 1번 객체를 JSON 한 줄로 넣습니다. 키 이름에 큰따옴표를 붙여야 합니다.
   예) `{"apiKey":"AIza...","authDomain":"xxx.firebaseapp.com","projectId":"xxx","appId":"1:..."}`

## 휴대폰으로 참여하는 법

1. 진행 화면(노트북)에서 게임을 시작하면 위쪽 노란 칸에 **참여 코드 4자리**가 뜹니다.
2. 각자 휴대폰으로 같은 주소의 `/game/`을 열고, '휴대폰으로 참여'에 코드와 이름을 넣습니다.
3. 휴대폰에서 할 수 있는 것
   - 1차시: 비공개 훈령 보기, 발언·쪽지·수정안(사무총장은 중재안) 보내기, 표결 단계 투표(상임이사국·대한민국)
   - 3차시: 면담(교섭 담당 2회, 고종 알현 1회), 보고 메모, 외부대신 결정 제출, 고종 결재·밀지
4. 보낸 내용은 진행 화면에 바로 반영되고, 쪽지·면담 답은 보낸 사람 휴대폰에 옵니다. 단계 이동·AI 생성·판정은 진행 화면에서 누릅니다.

## Gemini 모델

- 게임 첫 화면에서 **빠른 응답용**(쪽지·면담)과 **판정·분석용**(발언·표결·판정·비교) 모델을 따로 고릅니다.
- '이 키로 쓸 수 있는 모델 불러오기'를 누르면 키에 열린 모델이 목록에 뜹니다.
- 고른 모델이 한도(429)·과부하(503)·없음(404)이면 서버가 다음 모델로 자동 전환합니다: 고른 모델 → `GEMINI_MODEL` → `gemini-flash-latest` → `gemini-2.5-flash` → `gemini-flash-lite-latest` → `gemini-2.5-flash-lite`. 무료 한도는 모델마다 따로라서, 여러 모델을 거치면 쓸 수 있는 횟수가 늘어납니다.

## 배포 오류가 날 때

- 저장소 맨 위에 `api`, `game`, `slides`, `index.html`이 바로 보여야 합니다. `ip-final-activity` 같은 폴더 안에 들어가 있으면 Vercel 설정의 **Root Directory**를 그 폴더로 지정하세요.
- 배포 후 `주소/api/config`를 열었을 때 `{"firebase":...}`가 보이면 서버 함수가 정상입니다.

## 운영 메모

- 진행 화면 한 대로도 모든 활동을 할 수 있습니다. 진행 상태는 진행 화면 브라우저에 저장되어 새로 고침해도 이어지고, 참여 코드도 그대로 유지됩니다.
- 게임 기록은 '기록·메뉴 → 공식 기록 내려받기'로 `.md` 파일로 받습니다.
- 슬라이드: 방향키로 넘기기, `F` 전체 화면, `T` 타이머 시작·정지.
- 김수는 세특 기재 대상이 아니지만 사무총장(1차시) · 재판장(2차시) · 고종(3차시) · 사회자(4차시)로 정식 참여합니다.
- AI 응답은 가설을 점검하는 가상 실험 자료입니다. 보고서의 근거는 실제 자료로 확인합니다.
