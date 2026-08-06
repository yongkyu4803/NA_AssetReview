import assert from "node:assert/strict";
import test from "node:test";
import {
  extractCarId,
  extractStockNames,
  isForeignAsset,
  parseNumeric,
} from "./analysis";

test("천원 단위 숫자를 정규화한다", () => {
  assert.equal(parseNumeric("1,234,500"), 1234500);
  assert.equal(parseNumeric("-50"), -50);
  assert.equal(parseNumeric(""), 0);
});

test("주식 종목명을 추출한다", () => {
  assert.deepEqual(extractStockNames("삼성전자 120주, NVIDIA 3.5주"), [
    "삼성전자",
    "NVIDIA",
  ]);
});

test("차량 설명을 안정적인 식별자로 변환한다", () => {
  assert.equal(
    extractCarId("2024년식 그랜저 배기량(2,497cc)", "row-1"),
    "2024_그랜저_2497",
  );
  assert.equal(extractCarId("정보 없음", "row-1"), "row-1");
});

test("해외 자산 패턴을 판별한다", () => {
  assert.equal(isForeignAsset("미국 캘리포니아주 소재 주택"), true);
  assert.equal(isForeignAsset("중국은행 예금"), false);
});
