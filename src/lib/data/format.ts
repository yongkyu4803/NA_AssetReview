export function formatKoreanCurrency(thousandWon: number): string {
  const won = Math.round(thousandWon * 1000);
  if (won === 0) return "0원";
  const sign = won < 0 ? "-" : "";
  let remaining = Math.abs(won);
  const trillion = Math.floor(remaining / 1_000_000_000_000);
  remaining %= 1_000_000_000_000;
  const billion = Math.floor(remaining / 100_000_000);
  remaining %= 100_000_000;
  const tenThousand = Math.floor(remaining / 10_000);
  const parts: string[] = [];
  if (trillion) parts.push(`${trillion.toLocaleString("ko-KR")}조`);
  if (billion) parts.push(`${billion.toLocaleString("ko-KR")}억`);
  if (tenThousand && parts.length < 2) {
    parts.push(`${tenThousand.toLocaleString("ko-KR")}만`);
  }
  if (!parts.length) parts.push(Math.abs(won).toLocaleString("ko-KR"));
  return `${sign}${parts.join(" ")}원`;
}

export function formatSignedCurrency(thousandWon: number): string {
  if (thousandWon === 0) return "변동 없음";
  return `${thousandWon > 0 ? "+" : ""}${formatKoreanCurrency(thousandWon)}`;
}

export function formatExactWon(thousandWon: number): string {
  return `${Math.round(thousandWon * 1000).toLocaleString("ko-KR")}원`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("ko-KR");
}

export function shortCategory(category: string): string {
  if (category.includes("자동차")) return "자동차·기타 권리";
  if (category.includes("정치자금")) return "정치자금 계좌";
  if (category.includes("고지거부")) return "고지거부·제외";
  if (category.includes("부동산에 관한")) return "자동차·선박";
  return category;
}

export function categoryColor(category: string): string {
  if (category.includes("건물")) return "var(--asset-building)";
  if (category.includes("토지")) return "var(--asset-land)";
  if (category.includes("예금")) return "var(--asset-cash)";
  if (category.includes("증권") || category.includes("주식")) return "var(--asset-stock)";
  if (category.includes("채무")) return "var(--asset-debt)";
  if (category.includes("자동차")) return "var(--asset-vehicle)";
  if (category.includes("가상자산")) return "var(--asset-crypto)";
  return "var(--asset-other)";
}
