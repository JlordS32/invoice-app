import { useQuery } from "@tanstack/react-query";
import { MOCK_INVOICES } from "../constants/mock-data";
import type { Invoice } from "../types/invoice";

const fetchInvoices = async (): Promise<Invoice[]> => {
  // Swap with real fetch when API is wired. Mock returns immediately.
  return MOCK_INVOICES;
};

export const invoicesKeys = {
  all: ["invoices"] as const,
  list: () => [...invoicesKeys.all, "list"] as const,
};

export const useInvoices = () =>
  useQuery({
    queryKey: invoicesKeys.list(),
    queryFn: fetchInvoices,
    staleTime: 60_000,
  });
