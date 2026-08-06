import Link from "next/link";
import { BookOpenText, ChartNoAxesColumnIncreasing, Search } from "lucide-react";

const navigation = [
  { href: "/", label: "대시보드" },
  { href: "/members", label: "의원 찾기", icon: Search },
  { href: "/analysis", label: "자산 분석", icon: ChartNoAxesColumnIncreasing },
  { href: "/methodology", label: "데이터 안내", icon: BookOpenText },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link href="/" className="brand" aria-label="재산공개 홈">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>
            <strong>재산공개</strong>
            <small>ASSET LEDGER 2026</small>
          </span>
        </Link>
        <nav aria-label="주요 메뉴" className="top-nav">
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              {Icon ? <Icon size={15} aria-hidden="true" /> : null}
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
