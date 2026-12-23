import { useState } from "react";
import type { InvoiceDetail } from "@shared/contract";
import { useInvoice } from "../api/invoices";

export const useOpenedInvoice = (id: string | undefined) => {
  const detail = useInvoice(id);
  const [opened, setOpened] = useState<InvoiceDetail | undefined>();
  const [round, setRound] = useState(0);
  if (!opened && detail.data && !detail.isFetching) setOpened(detail.data);

  const reload = async () => {
    const { data } = await detail.refetch();
    if (!data) return;
    setOpened(data);
    setRound((current) => current + 1);
  };
  return { detail, opened, round, reload: () => void reload() };
};
