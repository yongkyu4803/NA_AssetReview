"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDownUp, ArrowUpRight, Search, X } from "lucide-react";
import { formatKoreanCurrency, formatSignedCurrency } from "@/lib/data/format";

export type MemberSearchItem = {
  id: string;
  rank: number;
  name: string;
  totalCurrent: number;
  netChange: number;
  assetCount: number;
  topCategory: string;
};

export function MemberSearch({ items }: { items: MemberSearchItem[] }) {
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<"wealth" | "name" | "change">("wealth");
  const [visibleCount, setVisibleCount] = useState(30);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("ko-KR");
    const result = normalized
      ? items.filter((item) => item.name.toLocaleLowerCase("ko-KR").includes(normalized))
      : [...items];
    return result.sort((a, b) => {
      if (order === "name") return a.name.localeCompare(b.name, "ko-KR");
      if (order === "change") return b.netChange - a.netChange;
      return b.totalCurrent - a.totalCurrent;
    });
  }, [items, order, query]);

  const visible = filtered.slice(0, visibleCount);

  return (
    <div className="member-search-panel">
      <div className="member-toolbar">
        <label className="search-field">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">의원 이름 검색</span>
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(30);
            }}
            placeholder="의원 이름을 입력하세요"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} aria-label="검색어 지우기">
              <X size={16} />
            </button>
          ) : null}
        </label>
        <label className="sort-field">
          <ArrowDownUp size={16} aria-hidden="true" />
          <span className="sr-only">정렬 기준</span>
          <select value={order} onChange={(event) => setOrder(event.target.value as typeof order)}>
            <option value="wealth">재산 많은 순</option>
            <option value="change">증가액 많은 순</option>
            <option value="name">가나다순</option>
          </select>
        </label>
      </div>

      <div className="result-summary">
        <p>
          검색 결과 <strong>{filtered.length.toLocaleString("ko-KR")}</strong>명
        </p>
        <span>금액은 신고 현재가액 기준</span>
      </div>

      {visible.length ? (
        <div className="member-grid">
          {visible.map((member) => (
            <Link href={`/members/${member.id}`} key={member.id} className="member-card">
              <div className="member-card-head">
                <span className="member-rank">{member.rank}위</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </div>
              <h2>{member.name}</h2>
              <strong className="member-total">{formatKoreanCurrency(member.totalCurrent)}</strong>
              <dl>
                <div>
                  <dt>주요 자산</dt>
                  <dd>{member.topCategory || "기타"}</dd>
                </div>
                <div>
                  <dt>순증감</dt>
                  <dd className={member.netChange >= 0 ? "value-positive" : "value-negative"}>
                    {formatSignedCurrency(member.netChange)}
                  </dd>
                </div>
                <div>
                  <dt>신고 항목</dt>
                  <dd>{member.assetCount.toLocaleString("ko-KR")}건</dd>
                </div>
              </dl>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={24} />
          <strong>일치하는 의원이 없습니다.</strong>
          <p>이름의 일부만 입력해 다시 찾아보세요.</p>
        </div>
      )}

      {visibleCount < filtered.length ? (
        <button
          type="button"
          className="load-more"
          onClick={() => setVisibleCount((count) => count + 30)}
        >
          의원 더 보기
        </button>
      ) : null}
    </div>
  );
}
