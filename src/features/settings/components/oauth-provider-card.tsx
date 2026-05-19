import { ArrowUpRight, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MailConnection } from "../types/settings";

interface OAuthProviderCardProps {
  provider: MailConnection;
  isPrimary: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onMakePrimary: () => void;
}

export function OAuthProviderCard({
  provider,
  isPrimary,
  onConnect,
  onDisconnect,
  onMakePrimary,
}: OAuthProviderCardProps) {
  const { connected, mark, name, color, email, scopes } = provider;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-card-sm",
        connected && "border-primary/30",
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className="grid size-9 place-items-center rounded-xl text-sm font-semibold text-white"
          style={{ backgroundColor: color }}
        >
          {mark}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium">{name}</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs">
            {connected ? (
              <>
                <span className="size-1.5 rounded-full bg-status-paid" />
                <span className="font-mono text-muted-foreground">{email}</span>
              </>
            ) : (
              <span className="text-muted-foreground">Not connected</span>
            )}
          </div>
        </div>
        {connected && isPrimary && (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
            <Check className="size-3" />
            Primary
          </span>
        )}
      </div>

      {connected ? (
        <ConnectedDetails
          scopes={scopes}
          isPrimary={isPrimary}
          onDisconnect={onDisconnect}
          onMakePrimary={onMakePrimary}
        />
      ) : (
        <EmptyState name={name} onConnect={onConnect} />
      )}
    </div>
  );
}

function ConnectedDetails({
  scopes,
  isPrimary,
  onDisconnect,
  onMakePrimary,
}: {
  scopes: string[];
  isPrimary: boolean;
  onDisconnect: () => void;
  onMakePrimary: () => void;
}) {
  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {scopes.map((s) => (
          <span
            key={s}
            className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
          >
            {s}
          </span>
        ))}
      </div>
      <div className="flex gap-2 pt-1">
        {!isPrimary && (
          <Button variant="outline" size="sm" onClick={onMakePrimary}>
            Make primary
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={onDisconnect}>
          <X className="size-3.5" />
          Disconnect
        </Button>
      </div>
    </>
  );
}

function EmptyState({ name, onConnect }: { name: string; onConnect: () => void }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground">
        Connect to send invoices from <strong>{name}</strong> and have replies land in your inbox.
      </p>
      <Button size="sm" onClick={onConnect} className="self-start">
        <ArrowUpRight className="size-3.5" />
        Connect {name}
      </Button>
    </div>
  );
}
