import type { Metadata } from "next";
import { MemberSearch } from "@/components/member-search";
import { members } from "@/lib/data/static-data";
import { shortCategory } from "@/lib/data/format";

export const metadata: Metadata = {
  title: "의원 찾기",
  description: "국회의원별 신고 재산 총액과 구성을 검색하고 비교합니다.",
};

export default function MembersPage() {
  const searchItems = members.map((member) => ({
    id: member.id,
    rank: member.rank,
    name: member.name,
    totalCurrent: member.totalCurrent,
    netChange: member.netChange,
    assetCount: member.assetCount,
    topCategory: shortCategory(member.categories[0]?.category ?? ""),
  }));

  return (
    <main className="page-main shell">
      <header className="page-header page-header-wide">
        <span>MEMBER INDEX · 287</span>
        <h1>의원별 재산을 찾아보세요.</h1>
        <p>이름으로 검색하고 재산 총액·증가액·가나다순으로 정렬할 수 있습니다.</p>
      </header>
      <MemberSearch items={searchItems} />
    </main>
  );
}
