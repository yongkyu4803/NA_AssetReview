import dashboardJson from "@/data/generated/dashboard.json";
import memberDetailsJson from "@/data/generated/member-details.json";
import membersJson from "@/data/generated/members.json";
import type { DashboardData, MemberDetail, MemberSummary } from "./types";

export const dashboard = dashboardJson as DashboardData;
export const members = membersJson as MemberSummary[];
export const memberDetails = memberDetailsJson as Record<string, MemberDetail>;

export function getMember(id: string): MemberDetail | undefined {
  return memberDetails[id];
}
