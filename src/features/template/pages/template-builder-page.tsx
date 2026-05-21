import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/data-table";
import { TemplateCanvas } from "../components/template-canvas";
import { TemplateControls } from "../components/template-controls";
import { TemplatePreviewArea } from "../components/template-preview-area";
import { useTemplateConfig } from "../hooks/use-template-config";

export function TemplateBuilderPage() {
  const { value: cfg, update, reset } = useTemplateConfig();

  return (
    <>
      <div className="screen-only mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pt-[clamp(24px,3.4vw,48px)] pb-14">
        <PageHeader
          eyebrow="DOCUMENT · INVOICE PAPER"
          title="Template"
          subtitle="Customise the look of every invoice your clients receive. Changes save automatically and apply to every invoice you send."
          actions={
            <>
              <Button variant="ghost" onClick={reset}>
                Reset to default
              </Button>
              <Button variant="default" onClick={() => window.print()}>
                <Download />
                Export sample PDF
              </Button>
            </>
          }
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
          <TemplateControls cfg={cfg} update={update} />
          <TemplatePreviewArea cfg={cfg} />
        </div>
      </div>

      <div className="print-only fixed inset-0 z-[1] overflow-hidden bg-white">
        <TemplateCanvas cfg={cfg} />
      </div>
    </>
  );
}
