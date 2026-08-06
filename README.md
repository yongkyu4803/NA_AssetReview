# 국회의원 재산공개 대시보드

2026년 국회의원 정기재산공개 자료를 탐색하는 Next.js 정적 대시보드입니다. 기존 Streamlit·Pandas 앱과 Python PDF 파서를 Next.js 16, React 19, TypeScript 기반으로 마이그레이션했습니다.

## 주요 기능

- 전체 신고 재산·중앙값·평균·순증감 대시보드
- 의원 287명 이름 검색, 정렬, 정적 상세 페이지
- 의원별 자산 구성·관계인별 신고액·상세 재산 원장
- 부동산·주식·자동차·채무·배우자·해외자산 분석
- 원본 CSV 다운로드와 데이터 산정 기준 안내
- PDF → CSV TypeScript 파서
- CSV → 정적 JSON 빌드 파이프라인

## 기술 구조

```text
원본 PDF
  └─ scripts/parse-pdf.ts
       └─ data/source/재산공개_파싱.csv
            └─ scripts/build-data.ts
                 └─ src/data/generated/*.json
                      └─ Next.js App Router 정적 페이지
```

PDF 파서는 Vercel 요청 중 실행하지 않습니다. 새 공보가 들어왔을 때 로컬에서 CSV를 갱신하고, Vercel 빌드는 CSV로부터 정적 JSON과 287개 의원 상세 페이지를 생성합니다. 운영 환경변수나 데이터베이스가 필요하지 않습니다.

## 로컬 실행

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속합니다. 3000번 포트가 사용 중이면 Next.js가 다른 포트를 안내합니다.

## 데이터 갱신

원본 PDF를 CSV로 변환합니다.

```bash
npm run data:parse -- \
  --input "/path/to/국회공보.pdf" \
  --output "data/source/재산공개_파싱.csv"
```

메타데이터의 기준연도와 자료명을 갱신합니다.

```text
data/source/metadata.json
```

정적 분석 데이터를 다시 생성합니다.

```bash
npm run data:build
```

`npm run dev`와 `npm run build`는 실행 전에 `data:build`를 자동 호출합니다.

### PDF 파서 검증 주의

PDF 표는 공보 발행 형식에 따라 열 위치와 줄바꿈이 달라질 수 있습니다. 새 PDF를 파싱한 뒤 다음을 반드시 확인하세요.

- CSV 원본 행 수
- 국회의원·국회의장·국회부의장 행 수
- ‘총 계’ 행과 의원 수 일치 여부
- 임의 의원의 원문·CSV 금액 대조
- 긴 주소·변동사유가 다음 행으로 잘못 분리되지 않았는지 확인

현재 저장소에는 원본 PDF가 포함되어 있지 않아, 파서의 좌표 복원 로직은 단위 테스트와 기존 CSV 스키마를 기준으로 마이그레이션했습니다.

## 검증

```bash
npm run test:data
npm run lint
npx tsc --noEmit
npm run build
```

프로덕션 빌드는 홈·분석·의원 목록·데이터 안내와 의원 상세 287개를 정적으로 생성합니다.

## Vercel 배포

1. 이 저장소를 GitHub에 푸시합니다.
2. Vercel에서 저장소를 Import합니다.
3. Framework Preset은 `Next.js`, Build Command는 기본값을 사용합니다.
4. 환경변수 없이 배포합니다.

`prebuild`가 정적 데이터를 생성하므로 `data/source/재산공개_파싱.csv`와 `data/source/metadata.json`은 저장소에 포함되어야 합니다.

## 데이터 해석

- 금액 저장 단위는 천원입니다.
- 의원 총재산은 원문의 `총 계` 현재가액을 사용합니다.
- 주식 순위는 한 신고 행에 여러 종목이 묶이는 문제를 피하기 위해 종목별 금액 대신 보유 의원 수를 표시합니다.
- 자동차·해외자산·보험 분석은 명세 문자열 기반 보조 분석이므로 공식 공보 원문과 함께 확인해야 합니다.
