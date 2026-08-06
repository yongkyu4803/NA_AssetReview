import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parsePdf, rowsToCsv } from "./lib/pdf-parser";

function readOption(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main() {
  const input = readOption("--input");
  const output = readOption("--output") ?? "data/source/재산공개_파싱.csv";

  if (!input) {
    console.error(
      "사용법: npm run data:parse -- --input <원본.pdf> [--output data/source/재산공개_파싱.csv]",
    );
    process.exit(1);
  }

  const outputPath = path.resolve(output);
  await mkdir(path.dirname(outputPath), { recursive: true });
  const rows = await parsePdf(path.resolve(input));
  await writeFile(outputPath, rowsToCsv(rows), "utf8");
  console.log(`PDF 파싱 완료: ${rows.length.toLocaleString("ko-KR")}행 → ${outputPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
