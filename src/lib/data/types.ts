export const CSV_COLUMNS = [
  "소속",
  "직위",
  "성명",
  "본인과의 관계",
  "재산 구분",
  "재산의 종류",
  "소재지 면적 등 권리의 명세",
  "종전가액(천원)",
  "증가액(천원)",
  "감소액(천원)",
  "현재가액(천원)",
  "변동사유",
] as const;

export type CsvColumn = (typeof CSV_COLUMNS)[number];
export type RawCsvRow = Record<CsvColumn, string>;

export type AssetRecord = {
  rowNo: number;
  affiliation: string;
  position: string;
  name: string;
  relation: string;
  category: string;
  type: string;
  description: string;
  previous: number;
  increase: number;
  decrease: number;
  current: number;
  reason: string;
};

export type CategoryAmount = {
  category: string;
  amount: number;
  count: number;
};

export type MemberSummary = {
  id: string;
  rank: number;
  name: string;
  position: string;
  totalPrevious: number;
  totalIncrease: number;
  totalDecrease: number;
  totalCurrent: number;
  netChange: number;
  assetCount: number;
  relationCount: number;
  categories: CategoryAmount[];
};

export type MemberDetail = {
  summary: MemberSummary;
  records: AssetRecord[];
  relationBreakdown: Array<{ relation: string; amount: number; count: number }>;
};

export type RankingItem = {
  id: string;
  name: string;
  amount: number;
  count?: number;
  ratio?: number;
};

export type DashboardData = {
  meta: {
    sourceYear: number;
    label: string;
    sourceName: string;
    unit: string;
    notes: string;
    rawRowCount: number;
    lawmakerRowCount: number;
    memberCount: number;
  };
  overview: {
    totalWealth: number;
    averageWealth: number;
    medianWealth: number;
    totalNetChange: number;
    positiveChangeMembers: number;
    negativeChangeMembers: number;
  };
  categoryDistribution: CategoryAmount[];
  rankings: {
    wealth: RankingItem[];
    deposits: RankingItem[];
    land: RankingItem[];
    debt: RankingItem[];
  };
  analyses: {
    apartments: RankingItem[];
    stocks: Array<{ company: string; holdingCount: number; holderCount: number }>;
    vehicles: RankingItem[];
    spouses: RankingItem[];
    overseas: RankingItem[];
    insurance: RankingItem[];
  };
};
