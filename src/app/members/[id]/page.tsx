import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FileText, Layers3, UsersRound, WalletCards } from "lucide-react";
import { CategoryComposition } from "@/components/dashboard/category-composition";
import { RankingBars } from "@/components/dashboard/ranking-bars";
import { SectionHeading } from "@/components/dashboard/section-heading";
import {
  categoryColor,
  formatExactWon,
  formatKoreanCurrency,
  formatSignedCurrency,
  shortCategory,
} from "@/lib/data/format";
import { getMember, members } from "@/lib/data/static-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return members.map((member) => ({ id: member.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const member = getMember(id);
  return member
    ? {
        title: `${member.summary.name} 의원 재산`,
        description: `${member.summary.name} 의원의 신고 재산 총액, 구성, 관계인별 상세 내역`,
      }
    : { title: "의원 정보를 찾을 수 없음" };
}

export default async function MemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const member = getMember(id);
  if (!member) notFound();
  const { summary, records, relationBreakdown } = member;
  const categoryRanking = summary.categories.map((item) => ({
    id: item.category,
    name: shortCategory(item.category),
    amount: item.amount,
    count: item.count,
  }));

  return (
    <main className="member-detail-page">
      <section className="member-detail-hero">
        <div className="shell">
          <Link href="/members" className="back-link">
            <ArrowLeft size={16} /> 의원 목록
          </Link>
          <div className="member-title-row">
            <div>
              <span className="member-position">{summary.position} · 재산 순위 {summary.rank}위</span>
              <h1>{summary.name}</h1>
            </div>
            <div className="member-hero-total">
              <span>신고 재산 총액</span>
              <strong>{formatKoreanCurrency(summary.totalCurrent)}</strong>
              <small className={summary.netChange >= 0 ? "value-positive" : "value-negative"}>
                {formatSignedCurrency(summary.netChange)}
              </small>
            </div>
          </div>
          <div className="member-fingerprint" aria-label={`${summary.name} 의원 자산 구성`}>
            {summary.categories.slice(0, 8).map((category) => (
              <span
                key={category.category}
                style={{
                  width: `${Math.max((category.amount / Math.max(summary.totalCurrent, 1)) * 100, 0.8)}%`,
                  background: categoryColor(category.category),
                }}
                title={`${shortCategory(category.category)} ${formatKoreanCurrency(category.amount)}`}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="shell member-detail-body">
        <section className="detail-metrics">
          <article>
            <WalletCards size={18} />
            <span>종전가액</span>
            <strong>{formatKoreanCurrency(summary.totalPrevious)}</strong>
          </article>
          <article>
            <ArrowUpRight size={18} />
            <span>증가액</span>
            <strong>{formatKoreanCurrency(summary.totalIncrease)}</strong>
          </article>
          <article>
            <Layers3 size={18} />
            <span>신고 항목</span>
            <strong>{summary.assetCount.toLocaleString("ko-KR")}건</strong>
          </article>
          <article>
            <UsersRound size={18} />
            <span>관계인</span>
            <strong>{summary.relationCount.toLocaleString("ko-KR")}명</strong>
          </article>
        </section>

        <section className="detail-split">
          <article className="panel">
            <SectionHeading eyebrow="ASSET PROFILE" title="재산 구분별 구성" />
            <CategoryComposition data={summary.categories} />
          </article>
          <article className="panel">
            <SectionHeading eyebrow="OWNERSHIP" title="명의별 신고액" />
            <RankingBars
              data={relationBreakdown.map((item) => ({
                id: item.relation,
                name: item.relation,
                amount: item.amount,
                count: item.count,
              }))}
              limit={8}
              linkMembers={false}
              tone="green"
              valueLabel={(item) => `${formatKoreanCurrency(item.amount)} · ${item.count}건`}
            />
          </article>
        </section>

        <section className="panel detail-category-panel">
          <SectionHeading eyebrow="CATEGORY VALUE" title="자산 유형별 보유액" />
          <RankingBars
            data={categoryRanking}
            limit={12}
            linkMembers={false}
            tone="blue"
            valueLabel={(item) => `${formatKoreanCurrency(item.amount)} · ${item.count}건`}
          />
        </section>

        <section className="asset-register">
          <SectionHeading
            eyebrow="DISCLOSURE REGISTER"
            title="상세 재산 원장"
            action={<span className="record-count"><FileText size={15} /> {records.length}건</span>}
          />
          <div className="asset-table-wrap">
            <table className="asset-table">
              <thead>
                <tr>
                  <th>명의</th>
                  <th>재산 구분</th>
                  <th>종류·권리 명세</th>
                  <th>현재가액</th>
                  <th>변동사유</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.rowNo}>
                    <td>{record.relation}</td>
                    <td>
                      <span className="category-tag">
                        <i style={{ background: categoryColor(record.category) }} />
                        {shortCategory(record.category)}
                      </span>
                    </td>
                    <td>
                      <strong>{record.type || "상세 내역"}</strong>
                      <span>{record.description || "—"}</span>
                    </td>
                    <td className="numeric-cell">{formatExactWon(record.current)}</td>
                    <td>{record.reason || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
