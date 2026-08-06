import assert from "node:assert/strict";
import test from "node:test";
import { extractPersonContext, groupTextLines, rowsToCsv } from "./pdf-parser";

test("의원 메타데이터 행을 파싱한다", () => {
  assert.deepEqual(extractPersonContext("소속 국회 직위 국회의원 성명 홍길동"), {
    affiliation: "국회",
    position: "국회의원",
    name: "홍길동",
  });
});

test("가까운 y 좌표의 텍스트를 같은 줄로 묶는다", () => {
  const lines = groupTextLines([
    { text: "성명", x: 20, y: 100 },
    { text: "홍길동", x: 60, y: 101 },
    { text: "다음 줄", x: 20, y: 80 },
  ]);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].text, "성명 홍길동");
});

test("CSV는 Excel 호환 BOM과 헤더를 포함한다", () => {
  const csv = rowsToCsv([]);
  assert.ok(csv.startsWith("\uFEFF소속,직위,성명"));
});
