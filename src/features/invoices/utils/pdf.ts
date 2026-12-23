import { toast } from "sonner";
import { describeError, parseApiError } from "@/lib/api-error";
import { TOAST_WITH_ACTION_MS } from "@/lib/toast-time";
import { invoicePdfUrl } from "../api/invoices";

export const PRINT_DIALOG_PARAM = "dialog";
const DEFAULT_FILE_NAME = "invoice.pdf";
const RELEASE_DELAY_MS = 60_000;

export const paperUrl = (id: string) => `/print/${encodeURIComponent(id)}`;

export const openPaper = (id: string) => window.open(paperUrl(id), "_blank", "noopener");

export const openPrintPage = (id: string) =>
  window.open(`${paperUrl(id)}?${PRINT_DIALOG_PARAM}=1`, "_blank", "noopener");

export const fileNameFrom = (disposition: string | null): string =>
  /filename="?([^";]+)"?/i.exec(disposition ?? "")?.[1] ?? DEFAULT_FILE_NAME;

const saveFile = (file: Blob, name: string) => {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), RELEASE_DELAY_MS);
};

export const savePdf = async (id: string): Promise<void> => {
  const res = await fetch(invoicePdfUrl(id), { credentials: "same-origin" });
  if (!res.ok) throw await parseApiError(res);
  saveFile(await res.blob(), fileNameFrom(res.headers.get("content-disposition")));
};

export const downloadInvoice = async (id: string, hasPdf: boolean): Promise<void> => {
  if (!hasPdf) {
    openPrintPage(id);
    return;
  }
  const progress = toast.loading("Making the PDF...");
  try {
    await savePdf(id);
    toast.success("PDF downloaded.", { id: progress });
  } catch (error) {
    toast.error(describeError(error).message, {
      id: progress,
      description: "You can print it to a PDF from your browser instead.",
      duration: TOAST_WITH_ACTION_MS,
      action: { label: "Print", onClick: () => openPrintPage(id) },
    });
  }
};
