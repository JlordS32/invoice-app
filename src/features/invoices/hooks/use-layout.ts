import { useLocalStorage } from "@/lib/use-local-storage";
import type { InvoiceLayout } from "../types/layout";

const STORAGE_KEY = "ledger:invoices:layout";

export const useLayout = (initial: InvoiceLayout = "list") => {
  const [layout, setLayout] = useLocalStorage<InvoiceLayout>(STORAGE_KEY, initial);
  return { layout, setLayout };
};
