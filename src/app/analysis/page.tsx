import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Building2, CarFront, Globe2, HeartHandshake, Landmark, TrendingUp } from "lucide-react";
import { RankingBars } from "@/components/dashboard/ranking-bars";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { formatKoreanCurrency } from "@/lib/data/format";
import { dashboard } from "@/lib/data/static-data";

export const metadata: Metadata = {
  title: "자산 분석",
  description: "국회의원 부동산, 주식, 차량, 채무, 배우자 및 해외자산 분석",
};

const indexItems = [
  ["real-estate", "부동산", Building2],
  ["stocks", "주식", TrendingUp],
  ["vehicles", "자동차", CarFront],
  ["debt", "채무", Landmark],
  ["family", "가족 명의", HeartHandshake],
  ["overseas", "해외자산", Globe2],
] as const;

export default function AnalysisPage() {
  return (
    <main className="page-main shell analysis-page">
      <header className="page-header analysis-header">
        <span>ASSET DEEP DIVE</span>
        <h1>재산의 모양을 비교합니다.</h1>
        <p>총액만으로 보이지 않는 부동산 집중도, 보유 종목, 가족 명의와 해외자산을 살펴보세요.</p>
      </header>

      <nav className="analysis-index" aria-label="자산 분석 바로가기">
        {indexItems.map(([id, label, Icon]) => (
          <a href={`#${id}`} key={id}>
            <Icon size={17} /> {label}
          </a>
        ))}
      </nav>

      <section className="analysis-section" id="real-estate">
        <div className="analysis-section-copy">
          <span>01 · REAL ESTATE</span>
          <h2>수도권 아파트와 토지</h2>
          <p>본인과 배우자 명의의 서울·경기·인천 아파트를 분리하고, 전체 토지 신고액을 비교했습니다.</p>
        </div>
        <div className="analysis-two-column">
          <article className="panel">
            <SectionHeading eyebrow="CAPITAL APARTMENTS" title="수도권 아파트 보유" />
            <RankingBars
              data={dashboard.analyses.apartments}
              tone="rust"
              valueLabel={(item) => `${item.count}채 · ${formatKoreanCurrency(item.amount)}`}
            />
          </article>
          <article className="panel">
            <SectionHeading eyebrow="LAND VALUE" title="토지 보유액" />
            <RankingBars
              data={dashboard.rankings.land}
              tone="green"
              valueLabel={(item) => `${formatKoreanCurrency(item.amount)} · ${item.count}필지`}
            />
          </article>
        </div>
      </section>

      <section className="analysis-section" id="stocks">
        <div className="analysis-section-copy">
          <span>02 · SECURITIES</span>
          <h2>많이 보유한 주식 종목</h2>
          <p>종목별 금액은 원문 한 행에 여러 종목이 묶일 수 있어, 검증 가능한 보유 의원 수를 우선 표시합니다.</p>
        </div>
        <article className="panel panel-wide">
          <RankingBars
            data={dashboard.analyses.stocks.map((stock) => ({
              id: stock.company,
              name: stock.company,
              amount: stock.holderCount,
              count: stock.holdingCount,
            }))}
            limit={15}
            linkMembers={false}
            tone="blue"
            valueLabel={(item) => `${item.amount}명 · ${item.count}건`}
          />
        </article>
      </section>

      <section className="analysis-section" id="vehicles">
        <div className="analysis-section-copy">
          <span>03 · VEHICLES</span>
          <h2>차량 다수 보유</h2>
          <p>현재가액이 있는 자동차를 연식·차종·배기량으로 식별해 3대 이상 보유 사례를 모았습니다.</p>
        </div>
        <article className="panel panel-wide">
          <RankingBars
            data={dashboard.analyses.vehicles}
            tone="green"
            valueLabel={(item) => `${item.count}대 · ${formatKoreanCurrency(item.amount)}`}
          />
        </article>
      </section>

      <section className="analysis-section" id="debt">
        <div className="analysis-section-copy">
          <span>04 · LIABILITIES</span>
          <h2>신고 채무 규모</h2>
          <p>금융채무와 건물임대채무 등 재산 구분에 ‘채무’가 포함된 항목을 합산했습니다.</p>
        </div>
        <article className="panel panel-wide">
          <RankingBars data={dashboard.rankings.debt} tone="rust" />
        </article>
      </section>

      <section className="analysis-section" id="family">
        <div className="analysis-section-copy">
          <span>05 · FAMILY OWNERSHIP</span>
          <h2>배우자 명의 재산 비중</h2>
          <p>본인 신고액보다 배우자 신고액이 큰 사례를 배우자 비중 순으로 정렬했습니다.</p>
        </div>
        <article className="panel panel-wide">
          <RankingBars
            data={dashboard.analyses.spouses}
            tone="ink"
            valueLabel={(item) => `${item.ratio}% · ${formatKoreanCurrency(item.amount)}`}
          />
        </article>
      </section>

      <section className="analysis-section" id="overseas">
        <div className="analysis-section-copy">
          <span>06 · OVERSEAS</span>
          <h2>해외자산 탐지 결과</h2>
          <p>국가명·행정구역·영문 금융기관 패턴이 명세에 포함된 항목으로, 원문 확인이 필요한 보조 분석입니다.</p>
        </div>
        <div className="analysis-two-column">
          <article className="panel">
            <SectionHeading eyebrow="OVERSEAS ASSETS" title="해외자산 신고액" />
            <RankingBars
              data={dashboard.analyses.overseas}
              tone="rust"
              valueLabel={(item) => `${formatKoreanCurrency(item.amount)} · ${item.count}건`}
            />
          </article>
          <article className="panel">
            <SectionHeading eyebrow="INSURANCE" title="보험상품 추정액" />
            <RankingBars data={dashboard.analyses.insurance} tone="blue" />
          </article>
        </div>
      </section>

      <aside className="methodology-callout">
        <div>
          <span>HOW IT WORKS</span>
          <h2>분석 기준과 한계를 먼저 확인하세요.</h2>
        </div>
        <Link href="/methodology">데이터 안내 <ArrowUpRight size={17} /></Link>
      </aside>
    </main>
  );
}
