import { useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import type { InvoiceDetail, Settings } from "@shared/contract";
import { EmptyState, ErrorState } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { PRINT_DIALOG_PARAM, useInvoice } from "@/features/invoices";
import { isNotFound } from "@/lib/api-error";
import { useSettings } from "@/features/settings";
import { TemplateCanvas } from "@/features/template";
import { usePrintReady } from "../hooks/use-print-ready";

export function PrintPage() {
  const { id } = useParams<{ id: string }>();
  const invoice = useInvoice(id);
  const settings = useSettings();
  const hasBoth = Boolean(invoice.data && settings.data);
  const error = invoice.error ?? settings.error;

  if (error && !hasBoth) {
    const isMissing = isNotFound(error);
    const retry = () => {
      void invoice.refetch();
      void settings.refetch();
    };
    return (
      <main data-print-error="true" className="mx-auto max-w-xl p-8">
        {isMissing ? (
          <EmptyState
            title="This invoice is not here"
            body="It may have been deleted, or the link may be old."
            action={
              <Button asChild>
                <Link to="/invoices">Back to invoices</Link>
              </Button>
            }
          />
        ) : (
          <ErrorState error={error} onRetry={retry} />
        )}
      </main>
    );
  }
  if (!invoice.data || !settings.data) {
    return (
      <main className="p-12 text-center text-sm text-muted-foreground" role="status">
        Preparing the invoice...
      </main>
    );
  }
  return <PrintSheet invoice={invoice.data} settings={settings.data} />;
}

function PrintSheet({ invoice, settings }: { invoice: InvoiceDetail; settings: Settings }) {
  const [params] = useSearchParams();
  const { ref, ready } = usePrintReady(true);
  const opensDialog = params.has(PRINT_DIALOG_PARAM);
  const title = `${invoice.number ?? "Draft"} ${invoice.client.name}`;

  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    if (ready && opensDialog) window.print();
  }, [ready, opensDialog]);

  return (
    <main ref={ref} data-print-ready={ready ? "true" : undefined} className="overflow-x-auto print:overflow-visible">
      <TemplateCanvas mode="print" cfg={settings.template} invoice={invoice} settings={settings} />
    </main>
  );
}
