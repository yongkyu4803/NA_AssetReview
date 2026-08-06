import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="state-page shell">
      <span>404 · NOT FOUND</span>
      <h1>요청한 재산 정보를 찾을 수 없습니다.</h1>
      <p>주소가 바뀌었거나 현재 데이터에 포함되지 않은 의원일 수 있습니다.</p>
      <Link href="/members"><ArrowLeft size={16} /> 의원 목록으로</Link>
    </main>
  );
}
