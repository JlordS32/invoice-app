import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  LeaveGuard,
  PageHeader,
  SaveConfirmDialog,
  SaveDiscardBar,
} from "@/components/data-table";
import { TemplateCanvas } from "../components/template-canvas";
import { TemplateControls } from "../components/template-controls";
import { TemplatePreviewArea } from "../components/template-preview-area";
import { useTemplateConfig } from "../hooks/use-template-config";
import { useTemplateDraft } from "../hooks/use-template-draft";

export function TemplateBuilderPage() {
  const { reset } = useTemplateConfig();
  const { draft, update, discard, save, diffs, hasChanges } = useTemplateDraft();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleConfirmSave = () => {
    save();
    setConfirmOpen(false);
  };

  return (
    <>
      <div className="screen-only mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pt-[clamp(24px,3.4vw,48px)] pb-14">
        <PageHeader
          eyebrow="DOCUMENT · INVOICE PAPER"
          title="Template"
          subtitle="Customise the look of every invoice your clients receive. Review the floating bar to save or discard changes."
          actions={
            <>
              <Button variant="ghost" onClick={reset} disabled={hasChanges}>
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
          <TemplateControls cfg={draft} update={update} />
          <TemplatePreviewArea cfg={draft} />
        </div>
      </div>

      <div className="print-only fixed inset-0 z-[1] overflow-hidden bg-white">
        <TemplateCanvas cfg={draft} />
      </div>

      <SaveDiscardBar
        visible={hasChanges}
        changeCount={diffs.length}
        onSave={() => setConfirmOpen(true)}
        onDiscard={discard}
      />
      <SaveConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        diffs={diffs}
        onConfirm={handleConfirmSave}
      />
      <LeaveGuard
        when={hasChanges}
        diffs={diffs}
        onSave={save}
        onDiscard={discard}
      />
    </>
  );
}
