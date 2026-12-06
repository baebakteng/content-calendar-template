# 콘텐츠 캘린더 📅

인스타그램에 올린 게시물을 월간 캘린더에 썸네일로 보여주고, 업로드 계획과 광고 콘텐츠를 관리하는 나만의 웹앱이에요.

- 올린 게시물이 날짜 칸에 자동으로 표시 (한국 시간 기준)
- 업로드 계획 추가: 날짜, 훅 문구, 메모, 광고 여부, 썸네일 이미지
- 게시물마다 "광고" 표시, 이번 달 업로드/광고/남은 계획 수
- 비밀번호 잠금, 폰 홈 화면에 추가해서 앱처럼 사용

모든 서비스는 무료 플랜으로 쓸 수 있어요. (GitHub, Vercel, Upstash)

---

## 설치 방법

### 1. 준비물
- 인스타그램 **프로페셔널 계정** (크리에이터 또는 비즈니스)
- GitHub 계정 (github.com 무료 가입)
- PC 브라우저

### 2. Meta에서 토큰 받기
1. developers.facebook.com 로그인 → **내 앱 → 앱 만들기**
2. 이용 사례: 필터 **콘텐츠 관리** → **Instagram에서 메시지 및 콘텐츠 관리** 선택 → 비즈니스 포트폴리오는 연결하지 않음 → 앱 만들기
3. 이용 사례 → Instagram API **맞춤 설정** → **API setup with Unified login**
4. **1. 앱 구성**에서 **새로운 구성 만들기 → 템플릿으로 만들기**
5. **2. 액세스 토큰 생성 → 계정 추가** → 역할 창에서 **Instagram 테스터** 선택 후 내 인스타 아이디 추가
6. instagram.com/accounts/manage_access/ → **테스터 초대**에서 수락
7. 다시 Meta 화면에서 내 계정 옆 **토큰 생성** → 인스타 로그인 → 나온 토큰을 메모장에 저장 (한 번만 보여줘요)
8. 내 계정 이름 아래 보이는 **숫자(인스타 계정 ID)**도 같이 저장

> ⚠️ 토큰은 비밀번호와 같아요. 채팅, 캡처, 댓글 어디에도 올리지 마세요.

### 3. 원클릭 배포
아래 버튼을 누르고 GitHub으로 로그인하면, 내 계정에 코드 복사부터 배포까지 한 번에 돼요.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbaebakteng%2Fcontent-calendar-template&project-name=content-calendar&repository-name=content-calendar&env=IG_ACCESS_TOKEN%2CIG_USER_ID%2CAPP_PASSWORD&envDescription=%EC%9D%B8%EC%8A%A4%ED%83%80+%ED%86%A0%ED%81%B0%2C+%EC%9D%B8%EC%8A%A4%ED%83%80+%EA%B3%84%EC%A0%95+ID%2C+%EC%82%AC%EC%9D%B4%ED%8A%B8+%EB%B9%84%EB%B0%80%EB%B2%88%ED%98%B8&envLink=https%3A%2F%2Fgithub.com%2Fbaebakteng%2Fcontent-calendar-template%232-meta%EC%97%90%EC%84%9C-%ED%86%A0%ED%81%B0-%EB%B0%9B%EA%B8%B0)

입력칸이 나오면:
| 이름 | 넣을 값 |
|---|---|
| `IG_ACCESS_TOKEN` | 2단계에서 받은 토큰 |
| `IG_USER_ID` | 2단계에서 저장한 인스타 계정 ID 숫자 |
| `APP_PASSWORD` | 사이트에 들어갈 때 쓸 비밀번호 (새로 정하기) |

### 4. 저장소 연결 (계획 메모 저장용)
1. Vercel 프로젝트 → **Storage** → **Upstash for Redis** → 새 계정 만들기 → **Free** 플랜 → 프로젝트 연결
2. **Deployments** → 맨 위 배포의 **⋯ → Redeploy**

### 5. 사용하기
- 배포된 주소(`xxx.vercel.app`)에 들어가서 비밀번호 입력
- 폰에서 열고 **공유 → 홈 화면에 추가** (아이폰) / **⋮ → 홈 화면에 추가** (안드로이드)

---

## 막히면 Claude에게 물어보세요
아래를 복사해서 Claude에 붙여넣으면 단계별로 도와줘요.

```
이 저장소의 콘텐츠 캘린더를 내 인스타 계정으로 설치하고 싶어.
https://github.com/baebakteng/content-calendar-template
README의 설치 방법 순서대로, 지금 내가 어느 단계인지 물어보면서 하나씩 안내해줘.
나는 코딩을 몰라. 토큰이나 비밀번호는 채팅에 붙여넣지 않을게.
```

## 참고
- 토큰은 매주 자동 갱신을 시도해요. 게시물이 안 뜨고 빨간 오류가 나오면 2단계 7번에서 토큰을 새로 받아 Vercel → Settings → Environment Variables의 `IG_ACCESS_TOKEN`을 바꾸고 Redeploy 하세요.
- 내 인스타 정보, 토큰, 계획 메모는 내 Vercel/Upstash 계정에만 저장돼요. 이 저장소 주인에게 전달되는 정보는 없어요.
