import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { showApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { useRestoreBackup } from "../api/system";

interface RestoreBackupProps {
  label?: string;
  variant?: "outline" | "link";
}

export function RestoreBackup({ label = "Restore a backup", variant = "outline" }: RestoreBackupProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const restore = useRestoreBackup();

  const confirm = async () => {
    if (!file) return;
    try {
      await restore.mutateAsync(file);
      toast.success("Backup restored");
    } catch (error) {
      showApiError(error);
    }
    setFile(null);
  };

  return (
    <>
      <Button
        variant={variant}
        className={cn(variant === "link" && "h-auto px-0")}
        onClick={() => inputRef.current?.click()}>
        {variant !== "link" && <Upload aria-hidden />}
        {label}
      </Button>
      <input
        ref={inputRef}
        type="file"
        hidden
        aria-label="Backup file"
        onChange={(e) => {
          setFile(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />
      <ConfirmDialog
        open={file !== null}
        onOpenChange={(open) => !open && setFile(null)}
        title="Restore this backup?"
        body={
          <>
            Everything in Invoice App now will be replaced with what is in{" "}
            <strong className="font-medium text-foreground wrap-anywhere">{file?.name}</strong>. Invoice
            numbers used since that backup won't be used again, so your next number can skip some.
          </>
        }
        confirmLabel="Replace everything"
        destructive
        pending={restore.isPending}
        onConfirm={confirm}
      />
    </>
  );
}
