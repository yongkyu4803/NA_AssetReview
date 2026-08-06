import { createHash } from "node:crypto";
import type {
  AssetRecord,
  CategoryAmount,
  DashboardData,
  MemberDetail,
  MemberSummary,
  RankingItem,
  RawCsvRow,
} from "./types";

const INCLUDED_POSITIONS = new Set(["국회의원", "국회의장", "국회부의장"]);
const NOISE_NAME_PATTERN = /공지사|공개목|공고|공직자윤리법|국회공직자윤리위원/;
const CAPITAL_KEYWORDS = ["서울", "경기", "인천"];
const INSURANCE_KEYWORDS = ["생명보험", "손해보험", "화재보험"];
const FOREIGN_PATTERNS = [
  /(미국|캐나다|호주|영국|프랑스|독일|일본|중국|싱가포르|홍콩)\s+([\p{L}\p{N}_]+(?:주|도|성|현|시))/u,
  /\((미국|캐나다|호주|영국|일본|중국)\)/,
  /[A-Z][a-z]+\s+of\s+[A-Z]/,
];

export function parseNumeric(value: string | number | undefined): number {
  const cleaned = String(value ?? "").replace(/[^\d-]/g, "");
  if (!cleaned || cleaned === "-") return 0;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function normalizeRows(rows: RawCsvRow[]): AssetRecord[] {
  return rows
    .map((row, index) => ({
      rowNo: index + 1,
      affiliation: String(row["소속"] ?? "").trim(),
      position: String(row["직위"] ?? "").trim(),
      name: String(row["성명"] ?? "").trim(),
      relation: String(row["본인과의 관계"] ?? "").trim(),
      category: String(row["재산 구분"] ?? "").trim(),
      type: String(row["재산의 종류"] ?? "").trim(),
      description: String(row["소재지 면적 등 권리의 명세"] ?? "").trim(),
      previous: parseNumeric(row["종전가액(천원)"]),
      increase: parseNumeric(row["증가액(천원)"]),
      decrease: parseNumeric(row["감소액(천원)"]),
      current: parseNumeric(row["현재가액(천원)"]),
      reason: String(row["변동사유"] ?? "").trim(),
    }))
    .filter(
      (row) =>
        row.name &&
        !NOISE_NAME_PATTERN.test(row.name) &&
        INCLUDED_POSITIONS.has(row.position),
    );
}

export function createMemberId(name: string, position: string): string {
  return createHash("sha1").update(`${name}|${position}`).digest("hex").slice(0, 10);
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Math.round((sorted[middle - 1] + sorted[middle]) / 2)
    : sorted[middle];
}

function groupCategory(records: AssetRecord[]): CategoryAmount[] {
  const grouped = new Map<string, CategoryAmount>();
  for (const record of records) {
    if (!record.category) continue;
    const current = grouped.get(record.category) ?? {
      category: record.category,
      amount: 0,
      count: 0,
    };
    current.amount += record.current;
    current.count += 1;
    grouped.set(record.category, current);
  }
  return [...grouped.values()].sort((a, b) => b.amount - a.amount);
}

function groupMemberAmounts(
  records: AssetRecord[],
  predicate: (record: AssetRecord) => boolean,
): RankingItem[] {
  const grouped = new Map<string, { name: string; amount: number; count: number }>();
  for (const record of records.filter(predicate)) {
    const id = createMemberId(record.name, record.position);
    const current = grouped.get(id) ?? { name: record.name, amount: 0, count: 0 };
    current.amount += record.current;
    current.count += 1;
    grouped.set(id, current);
  }
  return [...grouped.entries()]
    .map(([id, value]) => ({ id, ...value }))
    .sort((a, b) => b.amount - a.amount);
}

export function extractStockNames(text: string): string[] {
  return text
    .split(",")
    .map((part) => part.trim().match(/^([가-힣A-Za-z0-9&()]+)\s+[\d.]+주/)?.[1]?.trim())
    .filter((name): name is string => Boolean(name && name.length > 1));
}

export function extractCarId(description: string, fallback: string): string {
  const year = description.match(/(\d{4})년식/)?.[1];
  const model = description.match(/년식\s+([^\s]+)/)?.[1];
  const cc = description.match(/배기량\(([0-9,]+)cc\)/)?.[1]?.replaceAll(",", "");
  if (!year && !model && !cc) return fallback;
  return `${year ?? "unknown"}_${model ?? "unknown"}_${cc ?? "unknown"}`;
}

export function isForeignAsset(description: string): boolean {
  const matched = FOREIGN_PATTERNS.some((pattern) => pattern.test(description));
  if (description.includes("은행") && !matched) return false;
  return matched;
}

export function buildStaticDataset(
  rawRows: RawCsvRow[],
  sourceMeta: DashboardData["meta"],
): {
  dashboard: DashboardData;
  members: MemberSummary[];
  memberDetails: Record<string, MemberDetail>;
} {
  const allLawmakerRows = normalizeRows(rawRows);
  const totals = allLawmakerRows.filter((row) => row.relation === "총 계");
  const records = allLawmakerRows.filter((row) => row.relation !== "총 계");

  const summaries = totals
    .map((total) => {
      const memberRecords = records.filter((record) => record.name === total.name);
      return {
        id: createMemberId(total.name, total.position),
        rank: 0,
        name: total.name,
        position: total.position,
        totalPrevious: total.previous,
        totalIncrease: total.increase,
        totalDecrease: total.decrease,
        totalCurrent: total.current,
        netChange: total.increase - total.decrease,
        assetCount: memberRecords.length,
        relationCount: new Set(memberRecords.map((record) => record.relation)).size,
        categories: groupCategory(memberRecords),
      } satisfies MemberSummary;
    })
    .sort((a, b) => b.totalCurrent - a.totalCurrent)
    .map((member, index) => ({ ...member, rank: index + 1 }));

  const memberByName = new Map(summaries.map((member) => [member.name, member]));
  const memberDetails = Object.fromEntries(
    summaries.map((summary) => {
      const memberRecords = records
        .filter((record) => record.name === summary.name)
        .sort((a, b) => b.current - a.current);
      const relations = new Map<string, { relation: string; amount: number; count: number }>();
      for (const record of memberRecords) {
        const current = relations.get(record.relation) ?? {
          relation: record.relation,
          amount: 0,
          count: 0,
        };
        current.amount += record.current;
        current.count += 1;
        relations.set(record.relation, current);
      }
      return [
        summary.id,
        {
          summary,
          records: memberRecords,
          relationBreakdown: [...relations.values()].sort((a, b) => b.amount - a.amount),
        },
      ];
    }),
  );

  const wealth = summaries.slice(0, 15).map((member) => ({
    id: member.id,
    name: member.name,
    amount: member.totalCurrent,
  }));
  const deposits = groupMemberAmounts(records, (record) => record.category === "예금").slice(0, 15);
  const land = groupMemberAmounts(records, (record) => record.category === "토지").slice(0, 15);
  const debt = groupMemberAmounts(records, (record) => record.category.includes("채무")).slice(0, 15);

  const apartments = groupMemberAmounts(
    records,
    (record) =>
      record.type === "아파트" &&
      ["본인", "배우자"].includes(record.relation) &&
      CAPITAL_KEYWORDS.some((keyword) => record.description.includes(keyword)),
  ).sort((a, b) => (b.count ?? 0) - (a.count ?? 0) || b.amount - a.amount);

  const stockMap = new Map<string, { holdingCount: number; holders: Set<string> }>();
  for (const record of records.filter((item) => item.category === "증권")) {
    for (const company of extractStockNames(record.description)) {
      const current = stockMap.get(company) ?? { holdingCount: 0, holders: new Set<string>() };
      current.holdingCount += 1;
      current.holders.add(record.name);
      stockMap.set(company, current);
    }
  }
  const stocks = [...stockMap.entries()]
    .map(([company, data]) => ({
      company,
      holdingCount: data.holdingCount,
      holderCount: data.holders.size,
    }))
    .sort((a, b) => b.holderCount - a.holderCount || b.holdingCount - a.holdingCount)
    .slice(0, 20);

  const vehicleMap = new Map<string, { name: string; position: string; amount: number; ids: Set<string> }>();
  for (const record of records.filter((item) => item.type === "자동차" && item.current > 0)) {
    const key = `${record.name}|${record.position}`;
    const current = vehicleMap.get(key) ?? {
      name: record.name,
      position: record.position,
      amount: 0,
      ids: new Set<string>(),
    };
    current.amount += record.current;
    current.ids.add(extractCarId(record.description, `row-${record.rowNo}`));
    vehicleMap.set(key, current);
  }
  const vehicles = [...vehicleMap.values()]
    .filter((item) => item.ids.size >= 3)
    .map((item) => ({
      id: createMemberId(item.name, item.position),
      name: item.name,
      amount: item.amount,
      count: item.ids.size,
    }))
    .sort((a, b) => (b.count ?? 0) - (a.count ?? 0) || b.amount - a.amount);

  const selfAssets = new Map<string, number>();
  const spouseAssets = new Map<string, number>();
  for (const record of records) {
    if (record.relation === "본인") selfAssets.set(record.name, (selfAssets.get(record.name) ?? 0) + record.current);
    if (record.relation === "배우자") spouseAssets.set(record.name, (spouseAssets.get(record.name) ?? 0) + record.current);
  }
  const spouses = [...new Set([...selfAssets.keys(), ...spouseAssets.keys()])]
    .map((name) => {
      const self = selfAssets.get(name) ?? 0;
      const spouse = spouseAssets.get(name) ?? 0;
      const total = self + spouse;
      return {
        id: memberByName.get(name)?.id ?? createMemberId(name, "국회의원"),
        name,
        amount: spouse,
        ratio: total > 0 ? Math.round((spouse / total) * 1000) / 10 : 0,
      };
    })
    .filter((item) => item.amount > (selfAssets.get(item.name) ?? 0))
    .sort((a, b) => (b.ratio ?? 0) - (a.ratio ?? 0));

  const overseas = groupMemberAmounts(records, (record) => record.current > 0 && isForeignAsset(record.description)).slice(0, 15);
  const insurance = groupMemberAmounts(
    records,
    (record) => record.category === "예금" && INSURANCE_KEYWORDS.some((word) => record.description.includes(word)),
  ).slice(0, 15);

  const currentValues = summaries.map((member) => member.totalCurrent);
  const dashboard: DashboardData = {
    meta: {
      ...sourceMeta,
      rawRowCount: rawRows.length,
      lawmakerRowCount: allLawmakerRows.length,
      memberCount: summaries.length,
    },
    overview: {
      totalWealth: sum(currentValues),
      averageWealth: Math.round(sum(currentValues) / Math.max(currentValues.length, 1)),
      medianWealth: median(currentValues),
      totalNetChange: sum(summaries.map((member) => member.netChange)),
      positiveChangeMembers: summaries.filter((member) => member.netChange > 0).length,
      negativeChangeMembers: summaries.filter((member) => member.netChange < 0).length,
    },
    categoryDistribution: groupCategory(records).filter((item) => item.amount > 0),
    rankings: { wealth, deposits, land, debt },
    analyses: {
      apartments: apartments.slice(0, 15),
      stocks,
      vehicles: vehicles.slice(0, 15),
      spouses: spouses.slice(0, 15),
      overseas,
      insurance,
    },
  };

  return { dashboard, members: summaries, memberDetails };
}
