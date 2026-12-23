import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { InvoiceDetail, InvoiceInput } from "@shared/contract";
import { useCreateInvoice, useIssueInvoice, useUpdateInvoice } from "../api/invoices";

export type SaveMode = "draft" | "email" | "issue";

const savedMessage = (saved: InvoiceDetail, mode: SaveMode): string => {
  if (mode === "issue") return `${saved.number ?? "Invoice"} is marked as sent.`;
  return saved.status === "draft" ? "Draft saved." : `${saved.number ?? "Invoice"} saved.`;
};

export const useSaveInvoice = (existing: InvoiceDetail | undefined) => {
  const navigate = useNavigate();
  const create = useCreateInvoice();
  const update = useUpdateInvoice();
  const issue = useIssueInvoice();

  const write = async (body: InvoiceInput, mode: SaveMode): Promise<InvoiceDetail> => {
    if (!existing) return create.mutateAsync({ ...body, issue: mode === "issue" });
    const { clientId, ...rest } = body;
    const isDraft = existing.status === "draft";
    const updated = await update.mutateAsync({
      id: existing.id,
      body: isDraft ? { ...rest, clientId } : rest,
    });
    return mode === "issue" ? issue.mutateAsync(updated.id) : updated;
  };

  const save = async (body: InvoiceInput, mode: SaveMode): Promise<InvoiceDetail> => {
    const saved = await write(body, mode);
    const open = { label: "Open", onClick: () => void navigate(`/invoices/${saved.id}`) };
    toast.success(savedMessage(saved, mode), { action: existing ? undefined : open });
    return saved;
  };

  return { save, isSaving: create.isPending || update.isPending || issue.isPending };
};
