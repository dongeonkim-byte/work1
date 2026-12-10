# 업무캘린더 — Vercel 배포용 앱

휴대폰·PC에 앱으로 설치해 쓰는 업무 캘린더입니다. 타스크, 할일, 세무, 일간·주간·월간 보고서를 관리합니다.

- **기록·수정:** 소유자 한 명만 비밀번호로 로그인해서 합니다.
- **보기:** 보기 링크(`…/?view=보기키`)가 있는 사람은 로그인 없이 볼 수만 있습니다.
- **동기화:** 기기끼리 약 3초 간격으로 자동으로 맞춰집니다.
- **저장소:** Upstash Redis(Vercel Marketplace 무료 요금제)를 씁니다. 따로 설치할 패키지는 없습니다.

## 폴더 구성

| 파일 | 하는 일 |
|---|---|
| `index.html` | 앱 화면 전체 |
| `manifest.webmanifest`, `sw.js`, `icons/` | 앱 설치(PWA)용 |
| `api/login.js` | 소유자 비밀번호 확인 |
| `api/data.js` | 기록 읽기(소유자·보기 링크)와 쓰기(소유자만) |
| `api/ping.js` | 설정 점검 |
| `vercel.json` | 검색엔진 차단과 보안 헤더 |

## 배포 방법 (명령어 없이, 약 10분)

1. **GitHub에 올리기**
   - github.com에서 New repository를 누릅니다. 이름은 예를 들어 `work-calendar`로 하고, **Private**을 고릅니다.
   - 만든 저장소에서 *uploading an existing file*을 누릅니다. 이 폴더 안의 파일과 폴더를 **전부** 끌어다 놓고 Commit합니다.
2. **Vercel에서 가져오기**
   - vercel.com에서 Add New → Project로 가서 방금 만든 GitHub 저장소를 Import합니다.
   - Framework Preset은 **Other** 그대로 두고 Deploy를 누릅니다. 이 단계에서 ‘설정이 필요합니다’ 화면이 나오는 것은 정상입니다.
3. **저장소 연결**
   - 프로젝트에서 Storage → Marketplace로 가서 **Upstash (Redis)**를 고릅니다.
   - 무료 요금제로 만들고 이 프로젝트에 Connect합니다. 그러면 `KV_REST_API_URL`과 `KV_REST_API_TOKEN`이 자동으로 들어갑니다. 이름이 `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`으로 들어가도 그대로 동작합니다.
4. **환경 변수 넣기** — Settings → Environment Variables에서 아래 두 값을 넣습니다.
   - `OWNER_PASSWORD`: 소유자 로그인 비밀번호입니다. 12자 이상으로 길게 정하세요.
   - `VIEW_KEY`: 보기 링크에 들어가는 키입니다. 추측하기 어려운 긴 무작위 문자열을 쓰세요. 예를 들어 1Password 같은 비밀번호 생성기로 32자를 만들면 됩니다.
5. **다시 배포** — Deployments에서 가장 최근 배포의 ⋯ 메뉴 → Redeploy를 누릅니다.
6. **기존 기록 옮기기**
   - Claude의 업무캘린더 페이지 왼쪽 메뉴에서 **백업 내보내기**를 눌러 JSON 파일을 저장합니다.
   - 새 앱에 로그인한 뒤 **백업 가져오기**로 그 파일을 고릅니다.
7. **보기 링크 공유** — 앱 왼쪽 메뉴의 **보기 링크 복사**를 눌러 볼 사람에게 보냅니다.

### 명령어로 배포하고 싶다면

```bash
cd work-calendar-app
npx vercel          # 처음 한 번: 로그인하고 프로젝트를 만듭니다
npx vercel --prod   # 실제 주소로 배포합니다
```

위 3~5단계(저장소 연결, 환경 변수, 다시 배포)는 똑같이 해야 합니다.

## 앱으로 설치하기

- **iPhone·iPad:** Safari로 주소를 엽니다. 공유 버튼 → 홈 화면에 추가를 누릅니다.
- **Android:** Chrome으로 주소를 엽니다. 메뉴(⋮) → 앱 설치 또는 홈 화면에 추가를 누릅니다.
- **PC(Windows·Mac):** Chrome이나 Edge로 주소를 엽니다. 주소창 오른쪽의 설치 아이콘을 누르면 작업 표시줄과 Dock에서 앱처럼 열립니다.

## 보안 안내 (꼭 읽어 주세요)

- **보기 링크를 아는 사람은 세무 금액과 결재 정보까지 모두 볼 수 있습니다.** 링크는 필요한 사람에게만 보내세요.
- **보기 링크 막기:** `VIEW_KEY` 값을 바꾸고 다시 배포하면 예전 보기 링크는 모두 막힙니다.
- **로그아웃시키기:** `OWNER_PASSWORD`를 바꾸고 다시 배포하면 모든 기기의 소유자 로그인이 풀립니다.
- **검색 노출:** 검색엔진에는 노출되지 않도록 막아 두었습니다(`noindex`, `robots.txt`).
- **회사 규정:** 회사의 개인정보·보안 규정상 외부 서버에 세무 자료를 둘 수 있는지 먼저 확인하세요.
