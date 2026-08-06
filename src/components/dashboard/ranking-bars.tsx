import Link from "next/link";
import type { RankingItem } from "@/lib/data/types";
import { formatKoreanCurrency } from "@/lib/data/format";

type RankingBarsProps = {
  data: RankingItem[];
  limit?: number;
  valueLabel?: (item: RankingItem) => string;
  linkMembers?: boolean;
  tone?: "ink" | "green" | "rust" | "blue";
};

export function RankingBars({
  data,
  limit = 10,
  valueLabel = (item) => formatKoreanCurrency(item.amount),
  linkMembers = true,
  tone = "ink",
}: RankingBarsProps) {
  const visible = data.slice(0, limit);
  const max = Math.max(...visible.map((item) => item.amount), 1);
  return (
    <ol className={`ranking-bars bars-${tone}`}>
      {visible.map((item, index) => {
        const content = (
          <>
            <span className="rank-number">{String(index + 1).padStart(2, "0")}</span>
            <span className="rank-body">
              <span className="rank-label-row">
                <strong>{item.name}</strong>
                <span>{valueLabel(item)}</span>
              </span>
              <span className="bar-track" aria-hidden="true">
                <span style={{ width: `${Math.max((item.amount / max) * 100, 2)}%` }} />
              </span>
            </span>
          </>
        );
        return (
          <li key={`${item.id}-${item.name}`}>
            {linkMembers && item.id ? (
              <Link href={`/members/${item.id}`}>{content}</Link>
            ) : (
              <div>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
