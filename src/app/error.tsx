"use client";

import { RotateCcw } from "lucide-react";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="state-page shell">
      <span>DATA ERROR</span>
      <h1>데이터를 표시하지 못했습니다.</h1>
      <p>잠시 후 다시 시도해 주세요. 문제가 계속되면 정적 데이터 생성 상태를 확인해야 합니다.</p>
      <button type="button" onClick={reset}><RotateCcw size={16} /> 다시 시도</button>
    </main>
  );
}
