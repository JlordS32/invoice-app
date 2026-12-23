import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { InvoiceDetail, InvoiceInput } from "@shared/contract";
import { TOAST_WITH_ACTION_MS } from "@/lib/toast-time";
import { useCreateInvoice, useIssueInvoice, useUpdateInvoice } from "../api/invoices";

export type SaveMode = "draft" | "email" | "issue";

const savedMessage = (saved: InvoiceDetail, mode: SaveMode): string => {
  if (mode === "issue") return `${saved.number ?? "Invoice"} is marked as sent.`;
  return saved.status === "draft" ? "Draft saved." : `${saved.number ?? "Invoice"} saved.`;
};

export const useSaveInvoice = (opened: InvoiceDetail | undefined) => {
  const navigate = useNavigate();
  const [version, setVersion] = useState(opened?.version ?? 0);
  const create = useCreateInvoice();
  const update = useUpdateInvoice();
  const issue = useIssueInvoice();

  const write = async (body: InvoiceInput, mode: SaveMode): Promise<InvoiceDetail> => {
    if (!opened) return create.mutateAsync({ ...body, issue: mode === "issue" });
    const { clientId, ...rest } = body;
    const isDraft = opened.status === "draft";
    const updated = await update.mutateAsync({
      id: opened.id,
      body: { version, ...rest, ...(isDraft && { clientId }) },
    });
    setVersion(updated.version);
    return mode === "issue" ? issue.mutateAsync(updated.id) : updated;
  };

  const save = async (body: InvoiceInput, mode: SaveMode): Promise<InvoiceDetail> => {
    const saved = await write(body, mode);
    if (mode === "email") return saved;
    const open = { label: "Open", onClick: () => void navigate(`/invoices/${saved.id}`) };
    toast.success(
      savedMessage(saved, mode),
      opened ? undefined : { action: open, duration: TOAST_WITH_ACTION_MS },
    );
    return saved;
  };

  const running = [create, update, issue];
  return {
    save,
    isSaving: running.some((mutation) => mutation.isPending),
    error: running.find((mutation) => mutation.error)?.error ?? null,
  };
};
