import { readFile } from "node:fs/promises";
import { stringify } from "csv-stringify/sync";
import { CSV_COLUMNS, type RawCsvRow } from "../../src/lib/data/types";

type PositionedText = {
  text: string;
  x: number;
  y: number;
};

type ParsedLine = {
  text: string;
  items: PositionedText[];
};

type PersonContext = {
  affiliation: string;
  position: string;
  name: string;
};

const HEADER_MARKERS = [
  "본인과의 관계",
  "재산의 종류",
  "소재지 면적 등 권리의 명세",
  "종전가액",
  "증가액",
  "감소액",
  "현재가액",
  "변동사유",
];

function cleanText(value: unknown): string {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

export function groupTextLines(items: PositionedText[], tolerance = 2.5): ParsedLine[] {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: PositionedText[][] = [];
  for (const item of sorted) {
    const line = lines.find((candidate) => Math.abs(candidate[0].y - item.y) <= tolerance);
    if (line) line.push(item);
    else lines.push([item]);
  }
  return lines
    .map((line) => {
      const ordered = line.sort((a, b) => a.x - b.x);
      return {
        text: cleanText(ordered.map((item) => item.text).join(" ")),
        items: ordered,
      };
    })
    .filter((line) => line.text);
}

export function extractPersonContext(text: string): PersonContext | null {
  const cleaned = cleanText(text);
  const match = cleaned.match(/소속\s+(.+?)\s+직위\s+(.+?)\s+성명\s+(.+)$/);
  if (!match) return null;
  return {
    affiliation: cleanText(match[1]),
    position: cleanText(match[2]),
    name: cleanText(match[3]),
  };
}

function isHeader(text: string): boolean {
  return (
    text.includes("본인과의") ||
    text.includes("단위") ||
    text.includes("공지사항") ||
    HEADER_MARKERS.filter((marker) => text.includes(marker)).length >= 3
  );
}

function columnBoundaries(pageWidth: number): number[] {
  return [0, 0.1, 0.22, 0.54, 0.63, 0.72, 0.81, 0.9].map(
    (ratio) => ratio * pageWidth,
  );
}

function bucketLine(line: ParsedLine, pageWidth: number): string[] {
  const starts = columnBoundaries(pageWidth);
  const cells = Array.from({ length: 8 }, () => [] as string[]);
  for (const item of line.items) {
    let target = 0;
    for (let index = 1; index < starts.length; index += 1) {
      if (item.x >= starts[index]) target = index;
    }
    cells[target].push(item.text);
  }
  return cells.map((cell) => cleanText(cell.join(" ")));
}

function makeRow(
  person: PersonContext,
  category: string,
  cells: string[],
): RawCsvRow {
  return {
    소속: person.affiliation,
    직위: person.position,
    성명: person.name,
    "본인과의 관계": cells[0] ?? "",
    "재산 구분": category,
    "재산의 종류": cells[1] ?? "",
    "소재지 면적 등 권리의 명세": cells[2] ?? "",
    "종전가액(천원)": cells[3] ?? "",
    "증가액(천원)": cells[4] ?? "",
    "감소액(천원)": cells[5] ?? "",
    "현재가액(천원)": cells[6] ?? "",
    변동사유: cells[7] ?? "",
  };
}

function mergeContinuation(target: RawCsvRow, cells: string[]): void {
  if (cells[1]) target["재산의 종류"] = cleanText(`${target["재산의 종류"]} ${cells[1]}`);
  if (cells[2]) {
    target["소재지 면적 등 권리의 명세"] = cleanText(
      `${target["소재지 면적 등 권리의 명세"]} ${cells[2]}`,
    );
  }
  if (cells[7]) target.변동사유 = cleanText(`${target.변동사유} ${cells[7]}`);
}

export async function parsePdf(pdfPath: string): Promise<RawCsvRow[]> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const buffer = await readFile(pdfPath);
  const document = await pdfjs.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
  }).promise;

  const parsedRows: RawCsvRow[] = [];
  let person: PersonContext = { affiliation: "", position: "", name: "" };
  let category = "";

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const positioned = content.items.flatMap((item) => {
      if (!("str" in item) || !item.str.trim()) return [];
      return [
        {
          text: item.str,
          x: item.transform[4],
          y: item.transform[5],
        },
      ];
    });

    for (const line of groupTextLines(positioned)) {
      const foundPerson = extractPersonContext(line.text);
      if (foundPerson) {
        person = foundPerson;
        category = "";
        continue;
      }
      if (isHeader(line.text)) continue;
      if (line.text.startsWith("▶")) {
        category = cleanText(line.text.replace(/^▶/, "").replace("(소계)", ""));
        continue;
      }
      if (!person.name) continue;

      const cells = bucketLine(line, viewport.width);
      const hasNumericValue = cells.slice(3, 7).some((cell) => /[\d-]/.test(cell));
      const startsRecord = Boolean(cells[0] || cells[1] || hasNumericValue);
      if (startsRecord) {
        if (!cells[0] && !cells[1] && !cells[2]) continue;
        parsedRows.push(makeRow(person, category, cells));
      } else if (parsedRows.length) {
        mergeContinuation(parsedRows[parsedRows.length - 1], cells);
      }
    }
    if (pageNumber % 10 === 0 || pageNumber === document.numPages) {
      console.log(`PDF 처리 중: ${pageNumber}/${document.numPages}쪽`);
    }
  }
  return parsedRows;
}

export function rowsToCsv(rows: RawCsvRow[]): string {
  return `\uFEFF${stringify(rows, { header: true, columns: [...CSV_COLUMNS] })}`;
}
