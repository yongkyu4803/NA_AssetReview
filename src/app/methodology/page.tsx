import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownToLine, Braces, Database, FileScan, ShieldCheck } from "lucide-react";
import { dashboard } from "@/lib/data/static-data";

export const metadata: Metadata = {
  title: "데이터 안내",
  description: "국회의원 재산공개 데이터 출처, PDF 파싱 방법, 산정 기준과 분석 한계",
};

const pipeline = [
  {
    number: "01",
    title: "PDF 텍스트 추출",
    description: "pdf.js로 페이지의 문자와 좌표를 읽고 같은 y축의 문자를 표 행으로 재구성합니다.",
    icon: FileScan,
  },
  {
    number: "02",
    title: "열·의원 정보 복원",
    description: "소속·직위·성명 문맥과 8개 재산 표 열을 추적해 CSV 스키마로 변환합니다.",
    icon: Braces,
  },
  {
    number: "03",
    title: "정적 분석 생성",
    description: "빌드 전에 CSV를 정규화하고 의원·재산 구분·관계인별 JSON을 생성합니다.",
    icon: Database,
  },
  {
    number: "04",
    title: "정적 페이지 배포",
    description: "Next.js가 대시보드와 의원 상세 경로를 미리 생성해 Vercel에서 빠르게 제공합니다.",
    icon: ShieldCheck,
  },
];

export default function MethodologyPage() {
  const { meta } = dashboard;
  return (
    <main className="page-main shell methodology-page">
      <header className="page-header methodology-header">
        <span>DATA & METHODOLOGY</span>
        <h1>숫자를 읽는 기준을 공개합니다.</h1>
        <p>이 대시보드는 공식 원문을 대체하지 않습니다. 분석값은 아래 파싱·분류 기준으로 재구성했습니다.</p>
      </header>

      <section className="source-ledger">
        <div>
          <span>DATA SOURCE</span>
          <h2>{meta.sourceName}</h2>
          <p>{meta.label} · 금액 단위 {meta.unit}</p>
        </div>
        <dl>
          <div><dt>원본 행</dt><dd>{meta.rawRowCount.toLocaleString("ko-KR")}</dd></div>
          <div><dt>국회의원 관련 행</dt><dd>{meta.lawmakerRowCount.toLocaleString("ko-KR")}</dd></div>
          <div><dt>분석 의원</dt><dd>{meta.memberCount.toLocaleString("ko-KR")}</dd></div>
        </dl>
        <Link href="/downloads/재산공개_파싱.csv" download className="download-link">
          CSV 내려받기 <ArrowDownToLine size={17} />
        </Link>
      </section>

      <section className="pipeline-section">
        <div className="section-intro">
          <span>STATIC PIPELINE</span>
          <h2>PDF부터 화면까지</h2>
        </div>
        <div className="pipeline-grid">
          {pipeline.map(({ number, title, description, icon: Icon }) => (
            <article key={number}>
              <div><span>{number}</span><Icon size={20} /></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="method-grid">
        <article>
          <span>AMOUNT</span>
          <h2>금액 산정</h2>
          <ul>
            <li>데이터 저장 단위는 천원이며 화면에서 원·만원·억원·조원으로 변환합니다.</li>
            <li>의원 총재산은 원문의 ‘총 계’ 행 현재가액을 사용합니다.</li>
            <li>순증감은 증가액에서 감소액을 뺀 값입니다.</li>
            <li>재산 구성은 총계 행을 제외한 개별 신고 항목을 합산합니다.</li>
          </ul>
        </article>
        <article>
          <span>CLASSIFICATION</span>
          <h2>분류 기준</h2>
          <ul>
            <li>수도권 아파트는 본인·배우자 명의의 아파트 중 서울·경기·인천 표기를 찾습니다.</li>
            <li>자동차는 연식·차종·배기량 조합을 우선 식별자로 사용합니다.</li>
            <li>주식 순위는 종목별 금액 대신 보유 의원 수를 사용합니다.</li>
            <li>해외자산과 보험은 명세 문자열의 국가명·보험사 키워드에 따른 보조 분석입니다.</li>
          </ul>
        </article>
      </section>

      <section className="caution-box">
        <span>READ WITH CAUTION</span>
        <div>
          <h2>주의해서 해석해야 하는 항목</h2>
          <p>
            신고가액은 시장가치와 다를 수 있으며, 고지거부·등록제외 항목이 존재합니다. 문자열 기반의
            주식·자동차·해외자산 탐지는 원문 표기 차이 때문에 누락이나 오탐이 생길 수 있습니다.
            중요한 판단에는 반드시 공식 공보 원문을 함께 확인하세요.
          </p>
        </div>
      </section>
    </main>
  );
}
