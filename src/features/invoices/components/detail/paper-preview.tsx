import { Suspense, lazy } from "react";
import type { InvoiceDetail } from "@shared/contract";
import { Skeleton } from "@/components/data-table";
import { useSettings } from "@/features/settings";
import { invoiceName } from "../../utils/lifecycle";
import { paperUrl } from "../../utils/pdf";

const TemplateCanvas = lazy(() =>
  import("@/features/template").then((module) => ({ default: module.TemplateCanvas })),
);

export function PaperPreview({ invoice }: { invoice: InvoiceDetail }) {
  const { data: settings } = useSettings();
  const placeholder = <Skeleton className="aspect-[1/1.414] w-full rounded-[4px]" />;
  return (
    <a
      href={paperUrl(invoice.id)}
      target="_blank"
      rel="noopener"
      aria-label={`See ${invoiceName(invoice)} as your client gets it. Opens a new tab.`}
      className="group flex flex-col gap-3 rounded-[14px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div aria-hidden inert className="max-h-[560px] overflow-hidden rounded-[4px]">
        {settings ? (
          <Suspense fallback={placeholder}>
            <TemplateCanvas cfg={settings.template} settings={settings} invoice={invoice} />
          </Suspense>
        ) : (
          placeholder
        )}
      </div>
      <span
        aria-hidden
        className="text-center text-[13px] text-muted-foreground underline-offset-4 group-hover:underline"
      >
        See it as your client gets it
      </span>
    </a>
  );
}
