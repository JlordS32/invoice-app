import { Button } from "@/components/ui/button";
import { describeError, isChangedElsewhere } from "@/lib/api-error";

interface ProblemNoteProps {
  error: unknown;
  onReload?: () => void;
}

export function ProblemNote({ error, onReload }: ProblemNoteProps) {
  if (!error) return null;
  if (onReload && isChangedElsewhere(error)) return <ChangedNote onReload={onReload} />;
  const { message, hint } = describeError(error);
  return (
    <div role="alert" className="w-full rounded-xl bg-status-overdue-bg px-4 py-2.5 text-[13px]">
      <p className="font-medium text-status-overdue-fg">{message}</p>
      {hint && <p className="text-ink-2">{hint}</p>}
    </div>
  );
}

function ChangedNote({ onReload }: { onReload: () => void }) {
  return (
    <div
      role="alert"
      className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-status-pending-bg px-4 py-2.5 text-[13px]"
    >
      <div className="min-w-0 flex-1 basis-56">
        <p className="font-medium text-status-pending-fg">This was changed somewhere else.</p>
        <p className="text-ink-2">
          What you typed is still here, but not saved. Reloading replaces it with the newest version.
        </p>
      </div>
      <Button variant="outline" onClick={onReload}>
        Reload it
      </Button>
    </div>
  );
}
