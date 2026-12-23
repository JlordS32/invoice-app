import { useQuery } from "@tanstack/react-query";
import type { ReportSummary } from "@shared/contract";
import { http } from "@/lib/http";
import { keys } from "@/lib/query-keys";

export type ReportMonths = 6 | 12;

export const useReportSummary = (months: ReportMonths = 6) =>
  useQuery({
    queryKey: [...keys.reports, months],
    queryFn: () => http.get<ReportSummary>("/reports/summary", { months }),
  });
