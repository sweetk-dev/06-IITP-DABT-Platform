# IITP DABT Platform

![version](https://img.shields.io/badge/version-v1.6.4-blue)

IITP 장애인 데이터 탐색 및 활용 플랫폼 (Disability Data Access and Utilization Platform)

## 📋 프로젝트 개요

장애인 자립 생활 지원을 위한 빅데이터 플랫폼으로, 데이터 탐색, 자가진단, 정책 추천 등의 기능을 제공합니다.

> **서비스 경로**:
> - **단독 설치**: `/` (루트 경로)
> - **복합 설치** (Admin과 공존 시): `/hub` (서브패스)

## 🎯 핵심 특징

- **완전한 모듈화**: `@iitp-dabt-platform/common` 패키지를 통한 FE/BE 공통 타입 및 상수 관리
- **하드코딩 제거**: 모든 상수와 타입을 중앙에서 관리
- **타입 안전성**: TypeScript를 통한 컴파일 타임 타입 체크
- **일관된 API 처리**: 단일 API 클라이언트로 모든 API 호출 통합
- **중복 코드 제거**: 재사용 가능한 서비스와 훅으로 코드 중복 최소화
- **API_MAPPING 기반 파라미터 변환**: 자동 타입 변환 및 검증
- **암호화된 환경변수 지원**: 민감한 정보 보안 강화
- **Common enum 완전 활용**: 하드코딩 없는 일관된 enum 처리

## 🏗️ 프로젝트 구조

```
06-IITP-DABT-Platform/
├── fe/                           # 프론트엔드 (React + TypeScript)
│   ├── src/
│   │   ├── api/                  # API 관련 모든 기능 (common 패키지 완전 활용)
│   │   │   ├── client.ts         # API 클라이언트 (API_MAPPING 활용)
│   │   │   ├── errorHandler.ts   # 에러 처리 (ErrorCode, ErrorMetaMap 활용)
│   │   │   ├── services/         # API 서비스 레이어 (API_URLS, REQ/RES DTO 활용)
│   │   │   └── hooks/            # API 훅들 (common 타입 활용)
│   │   ├── components/           # React 컴포넌트
│   │   ├── pages/                # 페이지 컴포넌트
│   │   ├── hooks/                # 커스텀 훅
│   │   └── styles/               # 스타일 파일
│   └── README.md                 # 프론트엔드 문서
├── be/                           # 백엔드 (Node.js + TypeScript)
│   ├── src/
│   │   ├── app.ts                # Express 앱 설정
│   │   ├── server.ts             # 서버 시작점
│   │   ├── index.ts              # 진입점
│   │   ├── config/               # 설정 관리 (암호화된 환경변수 지원)
│   │   ├── middleware/           # 미들웨어 (API_MAPPING 기반 파라미터 변환)
│   │   ├── controllers/          # API 컨트롤러
│   │   ├── services/             # 비즈니스 로직
│   │   ├── repositories/         # 데이터 접근 계층
│   │   ├── models/               # DB Entity
│   │   ├── utils/                # 유틸리티 (암호화/복호화, enum 변환)
│   │   └── routes/               # 라우트 정의
│   ├── script/
│   │   └── encrypt-env.js # 환경변수 암호화 도구
│   ├── .env                      # 환경변수 (암호화된 비밀번호 포함)
│   └── README.md                 # 백엔드 문서
├── packages/                     # 공통 패키지
│   └── common/                   # 공통 타입 및 상수 (FE/BE 완전 공유)
│       ├── src/
│       │   ├── types/            # 타입 정의
│       │   │   ├── constants.ts  # 상수 정의 (THEME_CONSTANTS, DATA_TYPE_CONSTANTS 등)
│       │   │   ├── errorCodes.ts # 에러 코드 (ErrorCode, ErrorMetaMap)
│       │   │   ├── selfcheck-logic.ts # 자가진단 로직
│       │   │   └── api/          # API 타입 정의
│       │   │       ├── api.ts    # 기본 API URL (API_URLS)
│       │   │       ├── common.ts # 공통 API 타입
│       │   │       ├── data.ts   # 데이터 API 타입 (REQ/RES DTO)
│       │   │       ├── selfcheck.ts # 자가진단 API 타입
│       │   │       └── mapping.ts # API 매핑 테이블 (body, params, query 구분)
│       │   └── index.ts          # 패키지 진입점
│       └── README.md             # 공통 패키지 문서
├── 01.references/                # 참고 자료
│   ├── figma_designs/            # Figma 디자인 파일
│   ├── figma-api-data/           # Figma API 데이터
│   ├── figma-react-components/   # Figma React 컴포넌트
│   ├── refer_publishing/         # 참고 퍼블리싱
│   └── openapi-v0.0.3.yaml      # OpenAPI 스펙
└── script/                       # 빌드 및 배포 스크립트
    ├── local/                    # 로컬 개발 스크립트
    └── server/                   # 서버 배포 스크립트
```

## 🚀 빠른 시작

### 1. 저장소 클론

```bash
git clone <repository-url>
cd 06-IITP-DABT-Platform
```

### 2. 의존성 설치

```bash
# 전체 프로젝트 의존성 설치
npm  install

# 또는 개별 설치
npm install                    # 루트 의존성
cd fe && npm install          # 프론트엔드 의존성
cd ../be && npm install       # 백엔드 의존성
cd ../packages/common && npm install # 공통 패키지 의존성
```

#### lock 파일

설치 버전을 고정하기 위해 lock 파일 3개를 저장소에 둔다. 의존성을 바꾸면 해당 lock 도 같은 커밋에서 함께 갱신한다.

| 파일 | 쓰이는 곳 |
|------|-----------|
| `package-lock.json` (루트) | npm workspaces(common·fe·be) 전체 설치·빌드. 개발과 빌드는 이 파일 기준으로 `npm ci` |
| `be/package-lock.json` | 실행 서버의 Backend 단독 설치(`be/` 와 `../packages/common` 구조). `npm ci --omit=dev` 권장 — `npm install --omit=dev` 도 lock 에 적힌 버전으로 설치한다 |
| `fe/package-lock.json` | Frontend 단독 설치 |

`be/`·`fe/` 폴더에서 `npm install` 을 해도 npm workspaces 구조라 루트 lock 만 갱신된다. 단독 lock 은 저장소 밖 임시 폴더에 `be/`(또는 `fe/`)와 `packages/common/` 의 `package.json` 을 같은 상대 위치로 복사한 뒤 그 폴더에서 다시 만든다.

```bash
# 예: be/package-lock.json 재생성 (저장소 루트에서 실행, 임시 폴더 ../lock-tmp)
mkdir -p ../lock-tmp/be ../lock-tmp/packages/common
cp be/package.json ../lock-tmp/be/ && cp packages/common/package.json ../lock-tmp/packages/common/
(cd ../lock-tmp/be && npm install --package-lock-only && npm audit fix --package-lock-only)
cp ../lock-tmp/be/package-lock.json be/
```

### 3. 개발 서버 실행

```bash
# 모든 서비스 동시 실행
npm run dev:all

# 또는 개별 실행
npm run dev:fe                 # 프론트엔드만 실행
npm run dev:be                 # 백엔드만 실행
```

### 4. 빌드

```bash
# 전체 프로젝트 빌드
npm run build:all

# 또는 개별 빌드
npm run build:fe               # 프론트엔드 빌드
npm run build:be               # 백엔드 빌드
npm run build:common           # 공통 패키지 빌드
```

## 🎯 주요 기능

### 1. 데이터 탐색
- **데이터 목록 조회**: 자립 테마별, 데이터 유형별 데이터 목록. 목록과 검색을 한 화면으로 합쳤고 조건은 주소에 남는다(v1.6.0)
- **데이터 검색**: 키워드, 테마, 유형별 통합 검색
  - 데이터명과 키워드에서 찾고, 일상어를 데이터에 쓰인 말로 넓힌다(예: 휠체어 → 저상버스·편의설비·엘리베이터). 낱말을 여러 개 쓰면 모두 맞는 데이터만 나온다(v1.5.0)
  - 비슷한 말은 `packages/common/src/types/search-terms.ts` 에 추가한다. 결과가 없으면 다른 검색어와 전체 목록을 안내한다
- **데이터 상세**: 데이터 테이블 상세 정보 및 미리보기
  - 핵심 수치(원자료의 합계 행), 그래프, 표, 자료 정보 순서로 보여 주고 표는 CSV 로 내려받는다. 불러온 자료로 막대그래프를 그릴 수 없으면 전용 대시보드(`be/src/config/visualDashboards.json`)를 보여 준다(v1.6.0)
  - 없는 데이터 번호로 들어오면 안내 화면을 보여 주고, 상세 API 는 404 로 응답한다(v1.5.0)
  - 자살 생각 등 위기 관련 통계(`stats_dis_emo_suicide_ideation`, v1.4.1 부터 2023년 장애인실태조사 정신건강 지표 `stats_dis_emo_rpt_mental` 포함)에는 상세 화면 위쪽에 상담전화 안내(자살예방상담전화 109, 정신건강위기상담전화 1577-0199, 긴급 시 119·112)를 함께 보여 준다(v1.4.0)
- **통계 정보**: 테마별, 유형별 데이터 건수 통계

### 2. 자가진단
- **본인 확인**: 장애인 여부, 성별, 장애등급, 연령대 확인
- **자가진단 문항**: 4개 영역 35문항 자가진단. 1~5점 답에는 전혀 아니다, 아니다, 보통이다, 그렇다, 매우 그렇다를 함께 적는다(v1.6.4)
- **이어서 답하기**: 답할 때마다 탭 단위 저장소에 저장해 새로고침해도 풀던 문항으로 돌아온다. 탭을 닫거나 처음부터 하기를 누르면 지워진다(v1.6.0)
- **결과 분석**: 영역별 점수 및 미달 영역 분석
- **정책 추천**: 진단 결과 기반 맞춤형 정책 추천
  - 미달 영역(신체·정서·경제·사회)마다 그 유형으로 분류된 정책 중에서 무작위로 고른다(v1.2.0)
  - 외부 기관 정책 정보 링크가 비어 있는 정책은 추천하지 않는다
  - 성별·장애정도는 여러 값이 쉼표로 저장된 칸의 포함 여부로, 연령은 해당 값 또는 `all` 로 거른다
  - 성별·장애정도 조건은 코드(`male`·`severe` 등)와 한글 이름(남성·중증 등)을 모두 받아 DB 코드로 바꿔 거른다. 장애정도 "모름"은 장애정도로 거르지 않는다(v1.2.3)
  - 결과 화면과 더보기는 본인 확인에서 받은 성별·장애정도·연령을 조회 조건으로 함께 보낸다. 질문을 더 묻지 않고 대상이 아닌 정책을 거른다(v1.3.0)
  - 장애정도를 "모름"으로 답하면 점수 카드와 추천 사이에 장애인 등록 안내 상자를 보여 준다(v1.2.2). 등록 안내(유형 `basic`)는 추천 카드 목록에는 넣지 않는다
  - 미달 유형 개수에 따른 노출(v1.2.1, 70점 미만이 미달). 추천 우선순위는 신체 > 경제 > 정서 > 사회
    - 4개 모두 미달: 우선순위 상위 3개 유형(신체·경제·정서)에서 1건씩
    - 3개 미달: 우선순위 순으로 유형마다 1건씩
    - 2개 미달: 점수가 더 낮은 유형 2건 + 다른 유형 1건(동점이면 우선순위가 높은 유형을 2건)
    - 1개 미달: 그 유형에서만 3건
    - 미달 없음: 추천 대신 안내 문구
  - 규칙은 `packages/common` 의 `planRecommendations`·`pickRecommendedPolicies` 한 곳에 있고, 테스트는 `be/src/services/selfcheck/__tests__/recommendationPlan.test.ts`
  - 결과 카드는 건수에 따라 1~3건이면 한 줄, 4건이면 2×2 로 배치한다

### 3. 정책 정보
- **정책 목록**: 자립 지원 정책 리스트
- **기관 정보**: 자립 지원 기관 정보
- **시설 정보**: 자립 지원 시설 정보

## 🔧 기술 스택

### 프론트엔드
- **React 18**: UI 라이브러리
- **TypeScript**: 타입 안전성
- **Vite**: 빌드 도구
- **React Router**: 라우팅
- **CSS3**: 스타일링

### 백엔드
- **Node.js**: 런타임 환경
- **TypeScript**: 타입 안전성
- **Express**: 웹 프레임워크

### 공통
- **Monorepo**: 단일 저장소 관리
- **TypeScript**: 타입 공유
- **ESLint**: 코드 품질 관리
- **Prettier**: 코드 포맷팅

## 📚 API 문서

### API 구조
- **Base URL**: `/api/v1`
- **데이터 API**: `/api/v1/data/*`
- **자가진단 API**: `/api/v1/selfcheck/*`
- **공통 API**: `/api/v1/health`, `/api/v1/version`

### 주요 엔드포인트

#### 데이터 API
- `GET /api/v1/data/summary/latest` - 최신 데이터 리스트
- `GET /api/v1/data/counts/themes` - 테마별 데이터 건수
- `GET /api/v1/data/search` - 데이터 검색
- `GET /api/v1/data/themes` - 테마 목록
- `GET /api/v1/data/types` - 데이터 유형 목록
- `GET /api/v1/data/themes/{theme}/items` - 테마별 데이터 목록
- `GET /api/v1/data/types/{type}/items` - 유형별 데이터 목록
- `GET /api/v1/data/{id}` - 데이터 상세 정보
- `GET /api/v1/data/{id}/preview` - 데이터 미리보기

#### 자가진단 API
- `GET /api/v1/selfcheck/recommendations` - 추천 정책
- `GET /api/v1/selfcheck/policies` - 정책 목록
- `GET /api/v1/selfcheck/providers` - 기관 목록
- `GET /api/v1/selfcheck/facilities` - 시설 목록

## 🎨 UI/UX

### 디자인 시스템
- **Figma**: 디자인 도구
- **컴포넌트 기반**: 재사용 가능한 UI 컴포넌트
- **반응형 디자인**: 모바일/데스크톱 대응
- **접근성**: 장애인 접근성 고려

### 주요 페이지
- **홈**: 메인 대시보드
- **데이터 목록**: 데이터 탐색
- **데이터 검색**: 통합 검색
- **데이터 상세**: 데이터 정보
- **자가진단**: 자가진단 프로세스
- **정보**: 플랫폼 정보

## 🔧 BE 고급 기능

### API_MAPPING 기반 파라미터 변환
- **자동 타입 변환**: `req.params`의 string → number 자동 변환
- **Enum 검증**: Common 패키지의 enum 타입 자동 검증
- **API_MAPPING 활용**: 중앙 집중식 API 타입 관리

### 암호화된 환경변수 지원
- **AES-256-CBC 암호화**: `DB_PASSWORD=ENC(암호화된문자열)` 형태 지원
- **복호화 키**: `ENC_SECRET` 환경변수로 암호화/복호화 키 관리
- **자동 복호화**: 환경변수 로딩 시 자동 복호화
- **보안 강화**: 민감한 정보 암호화 저장

### Common enum 완전 활용
- **하드코딩 제거**: 모든 enum 값을 common 패키지에서 관리
- **타입 안전성**: TypeScript로 enum 타입 보장
- **일관성**: FE/BE 간 동일한 enum 값 사용

### 환경변수 암호화 도구
- **스크립트**: `be/script/encrypt-env.js`로 민감한 환경변수 암호화
  ```bash
  # 사용법
  cd be
  ENC_SECRET=your_secret_key node script/encrypt-env.js
  ```
- **ENC() 형식**: `DB_PASSWORD=ENC(암호화된문자열)` 형태로 저장
- **자동 복호화**: BE에서 `getDecryptedEnv()` 함수로 자동 복호화
- **주의**: `ENC_SECRET` 값은 `.env` 파일에 반드시 설정 필요

## 🔧 개발 가이드

### 코드 스타일
- **ESLint**: 코드 품질 관리
- **Prettier**: 코드 포맷팅
- **TypeScript**: 엄격한 타입 체크

### 커밋 컨벤션
```
feat: 새로운 기능 추가
fix: 버그 수정
docs: 문서 수정
style: 코드 포맷팅
refactor: 코드 리팩토링
test: 테스트 추가
chore: 빌드 설정 등
```

### 브랜치 전략
- **main**: 프로덕션 브랜치
- **develop**: 개발 브랜치
- **feature/***: 기능 개발 브랜치
- **hotfix/***: 긴급 수정 브랜치

## 📋 요구사항

### 시스템 요구사항
- **Node.js**: 18.0.0 이상
- **npm**: 9.0.0 이상
- **브라우저**: Chrome, Firefox, Safari, Edge 최신 버전

### 개발 환경
- **IDE**: VS Code (권장)
- **확장 프로그램**: TypeScript, ESLint, Prettier
- **Git**: 버전 관리

## 🚀 빠른 시작 (로컬 개발)

### 1. 프로젝트 설정
```bash
# 프로젝트 클론
git clone https://github.com/sweetk-dev/06-IITP-DABT-Platform.git
cd 06-IITP-DABT-Platform

# 전체 패키지 설치
npm install
```

### 2. 데이터베이스 설정
```bash
# PostgreSQL 접속
sudo -u postgres psql

# 데이터베이스 및 사용자 생성
CREATE DATABASE iitp_dabt;
CREATE USER iitp_platform_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE iitp_dabt TO iitp_platform_user;
\q
```

### 3. 환경변수 설정

**Backend (.env 파일 생성):**
```bash
cd be
cp env.sample .env
vi .env  # DB 비밀번호 등 수정
cd ..
```

**Frontend (.env 파일 생성):**
```bash
cd fe
cp env.sample .env
# 로컬 개발은 env.sample 주석 부분 참고
cd ..
```

### 4. 개발 서버 실행
```bash
# Backend + Frontend 동시 실행
npm run dev:all

# 또는 개별 실행
npm run dev:be  # Backend만
npm run dev:fe  # Frontend만
```

**접속:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:33000

---

## 🚀 프로덕션 배포

### 배포 가이드 선택

**상황에 맞는 가이드를 선택하세요:**

| 상황 | 가이드 | 경로 |
|------|--------|------|
| **Platform 단독 설치** | [단독 설치 가이드](./script/README-SERVER-DEPLOYMENT.md) | `/` (루트) |
| **Admin + Platform 공존** | [복합 서비스 가이드](./script/README-MULTI-SERVICE-DEPLOYMENT.md) | `/hub` (서브패스) |

### 배포 요약

#### 초기 설치 (최초 1회)

**빌드 및 배포:**
```bash
npm run build:server        # 전체 빌드
npm run deploy:server       # 전체 배포
npm run deploy:server:ops   # 운영 스크립트 배포 (최초 1회)
```

**상세 가이드 (필독!):**
- [Platform 단독 설치 가이드](./script/README-SERVER-DEPLOYMENT.md) ← 전체 설치 프로세스
- [복합 서비스 설치 가이드](./script/README-MULTI-SERVICE-DEPLOYMENT.md) ← Admin과 공존 시

---

#### 업데이트 배포 (일상 운영) ⭐

**전체 배포:**
```bash
git pull
npm run build:server        # 전체 빌드
npm run deploy:server       # 전체 배포
npm run restart:server:be   # Backend 재시작
npm run restart:server:fe   # Frontend 재시작 (Nginx reload)
```

**개별 배포 (빠른 배포):**
```bash
git pull
npm run build:server:be     # Backend만 빌드
npm run deploy:server:be    # Backend만 배포
npm run restart:server:be   # Backend 재시작
```

**상세 가이드:**
- [섹션 3: 업데이트 배포](./script/README-SERVER-DEPLOYMENT.md#3-업데이트-배포-일상-운영) ← 전체/개별 배포 옵션 및 시나리오

## 📚 문서

### 개발 문서
- [프론트엔드 문서](./fe/README.md)
- [백엔드 문서](./be/README.md)
- [공통 패키지 문서](./packages/common/README.md)

### 서버 배포 문서 ⭐ **프로덕션 필독**
- [Platform 단독 설치 가이드](./script/README-SERVER-DEPLOYMENT.md) ← Platform만 설치 시
- [복합 서비스 설치 가이드](./script/README-MULTI-SERVICE-DEPLOYMENT.md) ← Admin + Platform 공존 시

### 참고 자료
- [API 스펙](./01.references/openapi-v0.0.3.yaml)
- [Figma 디자인](./01.references/figma_designs/)

## 🤝 기여하기

1. 이슈를 생성하거나 기존 이슈에 댓글을 남겨주세요
2. 포크를 생성하고 브랜치를 만드세요
3. 변경사항을 커밋하세요
4. 풀 리퀘스트를 생성하세요

## 📄 라이선스

이 프로젝트는 MIT 라이선스로 배포됩니다. 전문은 [LICENSE](LICENSE) 파일을 참고하십시오.

본 연구는 정부(과학기술정보통신부)의 재원으로 정보통신기획평가원의 지원을 받아 수행된 연구입니다.
(연구개발과제번호 RS-2024-003976, 데이터 기반 장애인 데이터 탐색·활용 해결기술 개발)

## 📞 문의

프로젝트 관련 문의사항이 있으시면 이슈를 생성해주세요.
