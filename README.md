# 방긋 (Bang_Gusuok) - QR코드 스티커 기반 목표달성 앱

## 앱 개요

**방긋**은 물리적 QR코드 스티커와 디지털 목표 추적을 결합한 습관 형성 앱입니다.
냉장고, 헬스기구, 책상, 물병 등 일상 공간에 QR 스티커를 붙이고, 스캔할 때마다 목표 달성을 기록합니다.

### 핵심 아이디어

```
목표 생성 → QR코드 출력 → 스티커 부착 → 스캔으로 체크인 → 진행상황 시각화
```

- **물리적 트리거**: 스티커가 눈에 보이는 곳에 있어 자연스럽게 행동을 유도
- **즉각적 피드백**: 스캔 즉시 달성 확인 + 스트릭 표시
- **마찰 최소화**: 앱 실행 없이 카메라 스캔만으로 체크인 완료

---

## 빠른 시작

```bash
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) 에서 확인

---

## 주요 기능

### 1. 목표 관리
- 목표 생성 (이름, 설명, 아이콘, 색상, 반복 주기)
- 반복 주기: 매일 / 주N회 / 특정 요일 / 단발성
- 목표별 고유 QR코드 자동 생성
- 목표 편집 및 삭제

### 2. QR코드 스티커
- 목표별 고유 URL 기반 QR코드 생성
- 다양한 크기/스타일의 QR코드 출력 지원
- 스티커 시트 형태로 여러 목표 한 번에 출력

### 3. 체크인 시스템
- QR 스캔 → 즉시 체크인 (로그인 불필요)
- 하루 1회 체크인 제한 (중복 방지)
- 체크인 성공 시 애니메이션 + 스트릭 현황 표시
- 오프라인 체크인 지원 (PWA)

### 4. 진행상황 대시보드
- 오늘의 목표 현황
- 연속 달성 스트릭
- 월간 캘린더 히트맵
- 목표별 달성률 통계

### 5. 성취/뱃지 시스템
- 스트릭 마일스톤 뱃지 (3일, 7일, 30일, 100일)
- 목표 유형별 특별 뱃지
- 소셜 공유 기능

---

## 기술 스택

### Frontend
- **Next.js 14** (App Router) - SSR + API Routes
- **TypeScript** - 타입 안정성
- **Tailwind CSS** - 스타일링
- **Framer Motion** - 체크인 애니메이션
- **QRCode.js** - QR코드 생성
- **html5-qrcode** - QR코드 스캔 (카메라)

### Backend (Next.js API Routes)
- **Prisma ORM** - 데이터베이스 추상화
- **PostgreSQL** - 메인 데이터베이스
- **NextAuth.js** - 인증 (Google, Kakao OAuth)
- **Zod** - 입력 검증

### 인프라
- **Vercel** - 배포
- **Supabase** - PostgreSQL 호스팅
- **Cloudinary** - 이미지 업로드 (프로필, 아이콘)

---

## 데이터 모델

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  image     String?
  goals     Goal[]
  createdAt DateTime @default(now())
}

model Goal {
  id          String      @id @default(cuid())
  userId      String
  user        User        @relation(fields: [userId], references: [id])
  title       String
  description String?
  icon        String      @default("🎯")
  color       String      @default("#6366f1")
  frequency   Frequency   @default(DAILY)
  targetDays  Int[]       // 특정 요일 (0=일 ~ 6=토)
  qrToken     String      @unique @default(cuid())
  isActive    Boolean     @default(true)
  checkIns    CheckIn[]
  createdAt   DateTime    @default(now())
}

model CheckIn {
  id        String   @id @default(cuid())
  goalId    String
  goal      Goal     @relation(fields: [goalId], references: [id])
  checkedAt DateTime @default(now())
  note      String?

  @@unique([goalId, checkedAt]) // 같은 날 중복 체크인 방지
}

enum Frequency {
  DAILY
  WEEKLY
  SPECIFIC_DAYS
  ONE_TIME
}
```

---

## 화면 구성

### 1. 랜딩 페이지 `/`
- 앱 소개 + 사용 방법 애니메이션
- 로그인/회원가입 CTA

### 2. 대시보드 `/dashboard`
- 오늘의 목표 카드 목록
- 전체 스트릭 현황
- 최근 활동 피드

### 3. 목표 상세 `/goals/[id]`
- 달성률 차트
- 월간 히트맵
- 체크인 히스토리

### 4. QR코드 페이지 `/goals/[id]/qr`
- QR코드 미리보기
- 다운로드/인쇄 버튼
- 스티커 레이아웃 선택

### 5. 체크인 페이지 `/check/[qrToken]`
- QR 스캔 후 이동하는 페이지
- 로그인 없이도 동작 (링크된 계정으로 기록)
- 체크인 성공/이미 완료/실패 상태 표시

### 6. QR 스캐너 `/scan`
- 앱 내 카메라 스캐너

---

## 사용 흐름

### 첫 사용자
1. 앱 접속 → 구글/카카오 로그인
2. "목표 만들기" → 이름, 아이콘, 반복 주기 설정
3. QR코드 생성 → 출력/다운로드
4. 스티커 부착 (냉장고, 헬스기구, 책상 등)

### 매일 사용
1. 목표 장소에서 스마트폰 카메라로 QR 스캔
2. 체크인 완료 페이지 표시 (스트릭 +1)
3. 대시보드에서 진행 상황 확인

---

## 차별화 포인트

| 기존 습관 앱 | 방긋 |
|---|---|
| 앱 열고 수동 체크 | QR 스캔으로 즉시 체크인 |
| 디지털만 존재 | 물리적 스티커로 현실 연결 |
| 알림에 의존 | 스티커가 자연스러운 트리거 |
| 추상적 목표 | 공간과 연결된 구체적 행동 |

---

## 개발 로드맵

### v0.1 - MVP
- [x] 기획 및 설계
- [x] 프로젝트 초기화 (Next.js + TypeScript + Tailwind)
- [ ] Prisma + DB 연동
- [ ] 기본 인증 (Google OAuth)
- [ ] 목표 CRUD
- [ ] QR코드 생성
- [ ] 체크인 페이지
- [ ] 대시보드

### v0.2 - 핵심 기능 완성
- [ ] 스트릭 계산 로직
- [ ] 월간 히트맵
- [ ] QR 스티커 인쇄 레이아웃
- [ ] PWA 지원

### v0.3 - 성장 기능
- [ ] 뱃지/성취 시스템
- [ ] 소셜 공유
- [ ] 푸시 알림
- [ ] 통계 고도화
