import { Illustration } from "@/components/illustration";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import type { RecurringDto } from "@shared/contract";
import { EmptyState, ErrorState, PageHeader, SkeletonBlocks } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { PageFrame } from "@/components/layout/page-frame";
import { showApiError } from "@/lib/api-error";
import { useSettings } from "@/features/settings";
import { useSystem } from "@/features/system";
import { useDeleteRecurring, useRecurring, useUpdateRecurring } from "../api/recurring";
import { RepeatCard } from "../components/repeat-card";
import { RepeatConfirm, type PendingConfirm } from "../components/repeat-confirm";
import { RepeatDrawer } from "../components/repeat-drawer";
import { withDrafts } from "../utils/next-date";

const SOURCE_PARAM = "from";
const GRID = "grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3";

export function RecurringPage() {
  const recurring = useRecurring();
  const settings = useSettings();
  const { data: system } = useSystem();
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState<RecurringDto | "new" | null>(null);
  const [confirming, setConfirming] = useState<PendingConfirm | null>(null);
  const update = useUpdateRecurring();
  const remove = useDeleteRecurring();
  const sourceId = params.get(SOURCE_PARAM) ?? undefined;
  const error = recurring.error ?? settings.error;
  const repeats = recurring.data;
  const currency = settings.data?.business.currency;

  const closeDrawer = () => {
    setEditing(null);
    if (sourceId) setParams({}, { replace: true });
  };
  const reload = async () => {
    const { data } = await recurring.refetch();
    const latest = editing !== "new" && data?.find((repeat) => repeat.id === editing?.id);
    if (latest) setEditing(latest);
    else closeDrawer();
  };
  const setActive = ({ id, clientId, version }: RecurringDto, active: boolean) =>
    update.mutate(
      { id, clientId, body: { version, active } },
      {
        onSuccess: ({ draftsMade }) =>
          toast.success(
            withDrafts(active ? "Repeat invoice resumed." : "Repeat invoice paused.", draftsMade),
          ),
        onError: showApiError,
        onSettled: () => setConfirming(null),
      },
    );
  const toggle = (repeat: RecurringDto) => {
    const hasMissed = !repeat.active && system !== undefined && repeat.nextDate <= system.today;
    if (hasMissed) setConfirming({ kind: "resume", repeat });
    else setActive(repeat, !repeat.active);
  };
  const confirm = () => {
    if (!confirming) return;
    if (confirming.kind === "resume") return setActive(confirming.repeat, true);
    remove.mutate(confirming.repeat.id, {
      onSuccess: () => toast.success("Repeat invoice deleted."),
      onError: showApiError,
      onSettled: () => setConfirming(null),
    });
  };
  const newButton = (
    <Button onClick={() => setEditing("new")}>
      <Plus aria-hidden />
      New repeat invoice
    </Button>
  );

  return (
    <PageFrame>
      <PageHeader
        title="Repeat invoices"
        subtitle="They prepare drafts for you to check. Nothing is sent until you send it."
        actions={newButton}
      />
      {repeats && currency ? (
        repeats.length === 0 ? (
          <EmptyState
            illustration={<Illustration name="noInvoices" />}
            title="No repeat invoices yet"
            body="Set one up for work you bill again and again. You can also start from an invoice: open it, then choose More and Repeat this invoice."
            action={newButton}
          />
        ) : (
          <ul className={GRID}>
            {repeats.map((repeat) => (
              <RepeatCard
                key={repeat.id}
                repeat={repeat}
                currency={currency}
                isBusy={update.isPending || remove.isPending}
                onEdit={() => setEditing(repeat)}
                onToggle={() => toggle(repeat)}
                onDelete={() => setConfirming({ kind: "delete", repeat })}
              />
            ))}
          </ul>
        )
      ) : error ? (
        <ErrorState
          error={error}
          onRetry={() => {
            void recurring.refetch();
            void settings.refetch();
          }}
        />
      ) : (
        <SkeletonBlocks
          label="Loading repeat invoices"
          count={3}
          className={GRID}
          blockClassName="h-56"
        />
      )}
      {(editing || sourceId) && (
        <RepeatDrawer
          repeat={editing && editing !== "new" ? editing : undefined}
          invoiceId={editing ? undefined : sourceId}
          onClose={closeDrawer}
          onReload={() => void reload()}
        />
      )}
      {confirming && system && (
        <RepeatConfirm
          confirming={confirming}
          today={system.today}
          isPending={update.isPending || remove.isPending}
          onConfirm={confirm}
          onCancel={() => setConfirming(null)}
        />
      )}
    </PageFrame>
  );
}
