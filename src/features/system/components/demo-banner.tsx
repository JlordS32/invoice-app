import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/data-table";
import { showApiError } from "@/lib/api-error";
import { useClearDemo, useSystem } from "../api/system";

export function DemoBanner() {
  const { data: system } = useSystem();
  const [open, setOpen] = useState(false);
  const clear = useClearDemo();
  if (!system?.demo) return null;

  const confirm = async () => {
    try {
      await clear.mutateAsync(undefined);
      toast.success("Sample data cleared");
    } catch (error) {
      showApiError(error);
    }
    setOpen(false);
  };

  return (
    <section
      aria-label="Sample data"
      className="no-print flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 border-b border-status-pending/30 bg-status-pending-bg px-4 py-1.5 text-center text-[13px]"
    >
      <span>
        This is sample data<span className="max-sm:hidden">. None of these clients or invoices are real</span>.
      </span>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-6 cursor-pointer font-medium text-primary underline underline-offset-4 pointer-coarse:min-h-11"
      >
        Clear and start for real
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Clear the sample data?"
        body="Every client, invoice and setting here will be removed, including anything you added while looking around. Then you can set up your own business."
        confirmLabel="Clear and start"
        destructive
        pending={clear.isPending}
        onConfirm={confirm}
      />
    </section>
  );
}
