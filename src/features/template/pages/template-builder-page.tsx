import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import type { Settings, TemplateSettings } from "@shared/contract";
import {
  ErrorState,
  LeaveGuard,
  PageHeader,
  SaveConfirmDialog,
  SaveDiscardBar,
  SkeletonBlocks,
} from "@/components/data-table";
import { PageFrame } from "@/components/layout/page-frame";
import { Button } from "@/components/ui/button";
import { useSaveSettings, useSettings } from "@/features/settings";
import { showApiError } from "@/lib/api-error";
import { TemplateCanvas } from "../components/template-canvas";
import { TemplateControls } from "../components/template-controls";
import { TemplatePreviewArea } from "../components/template-preview-area";
import { TEMPLATE_DEFAULTS } from "../constants/template";
import type { UpdateTemplate } from "../types/template";
import { buildTemplateDiffs } from "../utils/template-diff";

export function TemplateBuilderPage() {
  const { data, isPending, error, refetch } = useSettings();
  if (data) return <TemplateBuilder settings={data} />;
  return (
    <PageFrame>
      <PageHeader eyebrow="Invoice paper" title="Template" />
      {isPending ? (
        <SkeletonBlocks label="Loading your template" count={1} blockClassName="h-[60vh]" />
      ) : (
        <ErrorState error={error} onRetry={refetch} />
      )}
    </PageFrame>
  );
}

function TemplateBuilder({ settings }: { settings: Settings }) {
  const save = useSaveSettings();
  const [edits, setEdits] = useState<Partial<TemplateSettings>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const draft = { ...settings.template, ...edits };
  const diffs = buildTemplateDiffs(settings.template, draft);
  const hasChanges = diffs.length > 0;
  const update: UpdateTemplate = (key, value) => setEdits((prev) => ({ ...prev, [key]: value }));
  const discard = () => setEdits({});

  const saveDraft = async () => {
    try {
      await save.mutateAsync({ template: draft });
      setEdits({});
      toast.success("Template saved");
      return true;
    } catch (error) {
      showApiError(error);
      return false;
    } finally {
      setConfirmOpen(false);
    }
  };

  return (
    <>
      <PageFrame className="screen-only">
        <PageHeader
          eyebrow="Invoice paper"
          title="Template"
          subtitle="Choose how your invoices look. Saving changes every invoice, including ones you already sent."
          actions={
            <>
              <Button variant="ghost" onClick={() => setEdits(TEMPLATE_DEFAULTS)}>
                Reset to default
              </Button>
              <Button onClick={() => window.print()}>
                <Download aria-hidden />
                Export sample PDF
              </Button>
            </>
          }
        />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          <TemplateControls cfg={draft} update={update} />
          <TemplatePreviewArea cfg={draft} settings={settings} />
        </div>
      </PageFrame>

      <div className="print-only">
        <TemplateCanvas cfg={draft} settings={settings} mode="print" />
      </div>

      <SaveDiscardBar
        visible={hasChanges}
        changeCount={diffs.length}
        onSave={() => setConfirmOpen(true)}
        onDiscard={discard}
        saving={save.isPending}
      />
      <SaveConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        diffs={diffs}
        onConfirm={saveDraft}
        saving={save.isPending}
      />
      <LeaveGuard when={hasChanges} diffs={diffs} onSave={saveDraft} onDiscard={discard} />
    </>
  );
}
