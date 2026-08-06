import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { parse } from "csv-parse/sync";
import { buildStaticDataset } from "../src/lib/data/analysis";
import type { DashboardData, RawCsvRow } from "../src/lib/data/types";

async function main() {
  const root = process.cwd();
  const sourceCsv = path.join(root, "data/source/재산공개_파싱.csv");
  const sourceMetadata = path.join(root, "data/source/metadata.json");
  const outputDirectory = path.join(root, "src/data/generated");

  const [csvBuffer, metadataBuffer] = await Promise.all([
    readFile(sourceCsv),
    readFile(sourceMetadata, "utf8"),
  ]);

  const rows = parse(csvBuffer, {
    bom: true,
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
    trim: true,
  }) as RawCsvRow[];

  const metadata = JSON.parse(metadataBuffer) as Omit<
    DashboardData["meta"],
    "rawRowCount" | "lawmakerRowCount" | "memberCount"
  >;

  const dataset = buildStaticDataset(rows, {
    ...metadata,
    rawRowCount: 0,
    lawmakerRowCount: 0,
    memberCount: 0,
  });

  await mkdir(outputDirectory, { recursive: true });
  await Promise.all([
    writeFile(
      path.join(outputDirectory, "dashboard.json"),
      `${JSON.stringify(dataset.dashboard, null, 2)}\n`,
    ),
    writeFile(
      path.join(outputDirectory, "members.json"),
      `${JSON.stringify(dataset.members, null, 2)}\n`,
    ),
    writeFile(
      path.join(outputDirectory, "member-details.json"),
      `${JSON.stringify(dataset.memberDetails)}\n`,
    ),
  ]);

  console.log(
    `정적 데이터 생성 완료: 의원 ${dataset.members.length.toLocaleString("ko-KR")}명, ` +
      `원본 ${rows.length.toLocaleString("ko-KR")}행`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
