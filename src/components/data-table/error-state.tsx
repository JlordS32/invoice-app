import { CloudOff, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { describeError } from "@/lib/api-error";

interface ErrorStateProps {
  error: unknown;
  onRetry: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  const { message, hint } = describeError(error);
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[14px] border border-status-overdue/25 bg-card px-6 py-14 text-center"
    >
      <div className="grid size-14 place-items-center rounded-2xl bg-status-overdue-bg text-status-overdue-fg">
        <CloudOff className="size-6" aria-hidden />
      </div>
      <h2 className="mt-5 text-xl font-medium tracking-tight">{message}</h2>
      {hint && <p className="mt-2 max-w-sm text-sm text-muted-foreground">{hint}</p>}
      <Button variant="outline" className="mt-6 gap-2" onClick={onRetry}>
        <RotateCw className="size-4" aria-hidden />
        Try again
      </Button>
    </div>
  );
}
