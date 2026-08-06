import { categoryColor, formatKoreanCurrency, shortCategory } from "@/lib/data/format";
import type { CategoryAmount } from "@/lib/data/types";

export function CategoryComposition({ data }: { data: CategoryAmount[] }) {
  const visible = data.slice(0, 8);
  const total = visible.reduce((sum, item) => sum + item.amount, 0);
  return (
    <div className="composition">
      <div className="composition-strip" aria-label="재산 구분별 보유액 비중">
        {visible.map((item) => (
          <span
            key={item.category}
            title={`${shortCategory(item.category)} ${formatKoreanCurrency(item.amount)}`}
            style={{
              width: `${Math.max((item.amount / total) * 100, 0.7)}%`,
              background: categoryColor(item.category),
            }}
          />
        ))}
      </div>
      <ul className="composition-list">
        {visible.map((item) => (
          <li key={item.category}>
            <span className="legend-dot" style={{ background: categoryColor(item.category) }} />
            <span>{shortCategory(item.category)}</span>
            <strong>{formatKoreanCurrency(item.amount)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
