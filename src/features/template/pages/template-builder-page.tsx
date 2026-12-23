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
  Skeleton,
} from "@/components/data-table";
import { SegmentControl } from "@/components/form";
import { PageFrame } from "@/components/layout/page-frame";
import { Button } from "@/components/ui/button";
import { useSaveSettings, useSettings } from "@/features/settings";
import { showApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { TemplateCanvas } from "../components/template-canvas";
import { TemplateControls } from "../components/template-controls";
import { TemplatePreviewArea } from "../components/template-preview-area";
import { TEMPLATE_DEFAULTS } from "../constants/template";
import type { UpdateTemplate } from "../types/template";
import { buildTemplateDiffs } from "../utils/template-diff";

type View = "edit" | "preview";

const VIEWS: { id: View; label: string }[] = [
  { id: "edit", label: "Edit" },
  { id: "preview", label: "Preview" },
];

export function TemplateBuilderPage() {
  const { data, isPending, error, refetch } = useSettings();
  if (data) return <TemplateBuilder settings={data} />;
  return (
    <PageFrame>
      <PageHeader title="Template" />
      {isPending ? (
        <TemplateSkeleton />
      ) : (
        <ErrorState error={error} onRetry={refetch} />
      )}
    </PageFrame>
  );
}

function TemplateSkeleton() {
  return (
    <div role="status" className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <span className="sr-only">Loading your template</span>
      <Skeleton className="h-[60vh] rounded-xl" />
      <Skeleton className="h-[60vh] rounded-xl max-lg:hidden" />
    </div>
  );
}

function TemplateBuilder({ settings }: { settings: Settings }) {
  const save = useSaveSettings();
  const [edits, setEdits] = useState<Partial<TemplateSettings>>({});
  const [view, setView] = useState<View>("edit");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const draft = { ...settings.template, ...edits };
  const diffs = buildTemplateDiffs(settings.template, draft);
  const hasChanges = diffs.length > 0;
  const update: UpdateTemplate = (key, value) => setEdits((prev) => ({ ...prev, [key]: value }));
  const discard = () => setEdits({});

  const saveDraft = async () => {
    try {
      await save.mutateAsync({ template: edits });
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
          <div className="lg:hidden">
            <SegmentControl label="Show" value={view} options={VIEWS} onChange={setView} />
          </div>
          <div className={cn(view === "preview" && "max-lg:hidden")}>
            <TemplateControls cfg={draft} update={update} />
          </div>
          <div className={cn("min-w-0", view === "edit" && "max-lg:hidden")}>
            <TemplatePreviewArea cfg={draft} settings={settings} />
          </div>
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
