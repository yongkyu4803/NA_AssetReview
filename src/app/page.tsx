import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  Building2,
  Landmark,
  Scale,
  TrendingUp,
  UsersRound,
  WalletCards,
} from "lucide-react";
import { CategoryComposition } from "@/components/dashboard/category-composition";
import { MetricCard } from "@/components/dashboard/metric-card";
import { RankingBars } from "@/components/dashboard/ranking-bars";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { dashboard } from "@/lib/data/static-data";
import {
  formatKoreanCurrency,
  formatNumber,
  formatSignedCurrency,
} from "@/lib/data/format";

const analysisCards = [
  {
    title: "부동산",
    subtitle: "수도권 아파트와 토지",
    detail: `${dashboard.analyses.apartments.length}명의 주요 보유 현황`,
    icon: Building2,
    anchor: "real-estate",
    tone: "ochre",
  },
  {
    title: "주식",
    subtitle: "가장 많이 보유한 종목",
    detail: `${dashboard.analyses.stocks.length}개 상위 종목`,
    icon: TrendingUp,
    anchor: "stocks",
    tone: "navy",
  },
  {
    title: "채무",
    subtitle: "신고 채무 규모",
    detail: `상위 ${dashboard.rankings.debt.length}명 비교`,
    icon: Scale,
    anchor: "debt",
    tone: "rust",
  },
  {
    title: "가족·해외",
    subtitle: "배우자 비중과 해외자산",
    detail: "명의와 소재지 기준 분석",
    icon: Landmark,
    anchor: "family",
    tone: "green",
  },
];

export default function Home() {
  const { meta, overview } = dashboard;
  const changeTotal = overview.positiveChangeMembers + overview.negativeChangeMembers;
  const increaseRatio = Math.round((overview.positiveChangeMembers / changeTotal) * 100);

  return (
    <main>
      <section className="hero-ledger">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <div className="eyebrow-row">
              <span className="eyebrow">PUBLIC ASSET LEDGER</span>
              <span className="data-year">DATA {meta.sourceYear}</span>
            </div>
            <h1>
              숫자 너머의
              <br />
              <em>재산 구조</em>를 읽습니다.
            </h1>
            <p>
              국회의원 {formatNumber(meta.memberCount)}명의 공개 재산을 부동산·예금·증권·채무와
              가족 명의까지 하나의 흐름으로 살펴보세요.
            </p>
            <div className="hero-actions">
              <Link href="/members" className="button-primary">
                의원 찾아보기 <ArrowRight size={17} />
              </Link>
              <Link href="/methodology" className="button-quiet">
                데이터 기준 확인
              </Link>
            </div>
          </div>
          <div className="hero-ledger-card">
            <div className="ledger-card-header">
              <span>신고 재산 합계</span>
              <WalletCards size={20} strokeWidth={1.6} />
            </div>
            <strong>{formatKoreanCurrency(overview.totalWealth)}</strong>
            <div className="ledger-divider" />
            <dl>
              <div>
                <dt>원본 데이터</dt>
                <dd>{formatNumber(meta.rawRowCount)}행</dd>
              </div>
              <div>
                <dt>국회의원 관련</dt>
                <dd>{formatNumber(meta.lawmakerRowCount)}행</dd>
              </div>
              <div>
                <dt>공개 기준</dt>
                <dd>{meta.sourceYear} 정기공개</dd>
              </div>
            </dl>
            <span className="ledger-stamp">STATIC VERIFIED</span>
          </div>
        </div>
      </section>

      <div className="shell dashboard-body">
        <section className="metric-grid" aria-label="핵심 지표">
          <MetricCard
            label="분석 의원"
            value={`${formatNumber(meta.memberCount)}명`}
            note="국회의장·부의장 포함"
            icon={UsersRound}
          />
          <MetricCard
            label="재산 중앙값"
            value={formatKoreanCurrency(overview.medianWealth)}
            note="극단값 영향을 줄인 대표값"
            icon={Banknote}
            tone="green"
          />
          <MetricCard
            label="평균 재산"
            value={formatKoreanCurrency(overview.averageWealth)}
            note="전체 신고 재산 기준"
            icon={WalletCards}
            tone="blue"
          />
          <MetricCard
            label="전체 순증감"
            value={formatSignedCurrency(overview.totalNetChange)}
            note={`${overview.positiveChangeMembers}명 증가 · ${overview.negativeChangeMembers}명 감소`}
            icon={TrendingUp}
            tone="rust"
          />
        </section>

        <section className="dashboard-split">
          <article className="panel panel-large">
            <SectionHeading
              eyebrow="WEALTH RANKING"
              title="재산 총액 상위 의원"
              action={<Link href="/members">전체 보기 <ArrowRight size={15} /></Link>}
            />
            <RankingBars data={dashboard.rankings.wealth} limit={10} tone="ink" />
          </article>

          <div className="dashboard-side-stack">
            <article className="panel">
              <SectionHeading eyebrow="ASSET MIX" title="전체 재산 구성" />
              <CategoryComposition data={dashboard.categoryDistribution} />
            </article>
            <article className="panel change-panel">
              <SectionHeading eyebrow="YEARLY MOVEMENT" title="재산 증감 방향" />
              <div className="change-figure">
                <div
                  className="change-ring"
                  style={{ "--increase": `${increaseRatio * 3.6}deg` } as React.CSSProperties}
                >
                  <strong>{increaseRatio}%</strong>
                  <span>증가</span>
                </div>
                <dl>
                  <div>
                    <dt><span className="dot dot-up" />증가 의원</dt>
                    <dd>{overview.positiveChangeMembers}명</dd>
                  </div>
                  <div>
                    <dt><span className="dot dot-down" />감소 의원</dt>
                    <dd>{overview.negativeChangeMembers}명</dd>
                  </div>
                </dl>
              </div>
            </article>
          </div>
        </section>

        <section className="analysis-entry">
          <SectionHeading
            eyebrow="DEEP DIVE"
            title="어떤 재산을 들여다볼까요?"
            action={<Link href="/analysis">모든 분석 <ArrowRight size={15} /></Link>}
          />
          <div className="analysis-card-grid">
            {analysisCards.map(({ title, subtitle, detail, icon: Icon, anchor, tone }) => (
              <Link href={`/analysis#${anchor}`} className={`analysis-card tone-${tone}`} key={title}>
                <span className="analysis-icon"><Icon size={22} strokeWidth={1.6} /></span>
                <div>
                  <span>{subtitle}</span>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </div>
                <ArrowRight className="analysis-arrow" size={18} />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
