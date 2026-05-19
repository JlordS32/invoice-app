import { useState } from "react";
import type { InvoiceLayout } from "../types/layout";

export const useLayout = (initial: InvoiceLayout = "list") => {
  const [layout, setLayout] = useState<InvoiceLayout>(initial);
  return { layout, setLayout };
};
