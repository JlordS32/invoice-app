import { Download } from "lucide-react";
import type { BackupInfo } from "@shared/contract";
import { ErrorState, Skeleton } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { backupUrl, exportUrl, RestoreBackup, useBackups, useSystem } from "@/features/system";
import { fmtMoment } from "@/lib/moment";
import { SettingsCard } from "./settings-card";

const EXPORTS = [
  { kind: "invoices", label: "Invoices" },
  { kind: "clients", label: "Clients" },
  { kind: "payments", label: "Payments" },
] as const;

const REFRESH_AFTER_DOWNLOAD_MS = 1500;
const BYTES_PER_MB = 1024 * 1024;

export function DataSection() {
  const { data: system, refetch } = useSystem();
  const lastBackup = system?.lastBackupAt;

  return (
    <>
      <SettingsCard
        title="Backup"
        hint="One file with everything: invoices, clients, payments and settings. Keep a copy somewhere other than this computer."
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <Button asChild>
            <a
              href={backupUrl()}
              download
              onClick={() => window.setTimeout(refetch, REFRESH_AFTER_DOWNLOAD_MS)}
            >
              <Download aria-hidden />
              Download backup
            </a>
          </Button>
          <RestoreBackup />
        </div>
        {system && (
          <p className="text-sm text-muted-foreground">
            {lastBackup
              ? `Last backup: ${fmtMoment(lastBackup, system.timezone)}`
              : "No backup has been made yet."}
          </p>
        )}
      </SettingsCard>

      <SettingsCard
        title="Automatic copies"
        hint="Made every day on this computer. They do not help if the computer is lost, so download a backup too."
      >
        <BackupList timezone={system?.timezone} />
      </SettingsCard>

      <SettingsCard title="Export" hint="Files you can open in Excel or send to your accountant.">
        <div className="flex flex-wrap gap-2">
          {EXPORTS.map(({ kind, label }) => (
            <Button key={kind} variant="outline" asChild>
              <a href={exportUrl(kind)} download>
                <Download aria-hidden />
                {label} (CSV)
              </a>
            </Button>
          ))}
        </div>
      </SettingsCard>
    </>
  );
}

function BackupList({ timezone }: { timezone?: string }) {
  const { data, isPending, error, refetch } = useBackups();
  if (isPending) return <Skeleton className="h-16 w-full" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground">There are no automatic copies yet.</p>;
  }
  return (
    <ul className="divide-y divide-hairline text-sm">
      {data.map((backup) => (
        <BackupRow key={backup.name} backup={backup} timezone={timezone} />
      ))}
    </ul>
  );
}

function BackupRow({ backup, timezone }: { backup: BackupInfo; timezone?: string }) {
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5">
      <span className="font-medium">{fmtMoment(backup.createdAt, timezone)}</span>
      <span className="font-mono text-xs text-muted-foreground wrap-anywhere">
        {backup.name} · {(backup.size / BYTES_PER_MB).toFixed(1)} MB
      </span>
    </li>
  );
}
