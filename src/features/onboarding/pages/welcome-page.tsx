import { useState } from "react";
import { ArrowRight, Building2, Eye, type LucideIcon } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { ErrorState, SkeletonBlocks } from "@/components/data-table";
import { useSettings } from "@/features/settings";
import { RestoreBackup, useLoadDemo } from "@/features/system";
import { showApiError } from "@/lib/api-error";
import { usePageTitle } from "@/lib/page-title";
import { SetupFormView } from "../components/setup-form-view";

export function WelcomePage() {
  const [settingUp, setSettingUp] = useState(false);
  usePageTitle(settingUp ? "Set up your business" : "Welcome");

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-10">
      <div className="flex w-full max-w-2xl flex-col gap-7">
        <BrandMark />
        {settingUp ? <Setup onBack={() => setSettingUp(false)} /> : <Choices onSetUp={() => setSettingUp(true)} />}
      </div>
    </main>
  );
}

function Setup({ onBack }: { onBack: () => void }) {
  const { data, isPending, error, refetch } = useSettings();
  if (data) return <SetupFormView settings={data} onBack={onBack} />;
  return isPending ? (
    <SkeletonBlocks label="Loading" count={1} blockClassName="h-60" />
  ) : (
    <ErrorState error={error} onRetry={refetch} />
  );
}

function Choices({ onSetUp }: { onSetUp: () => void }) {
  const loadDemo = useLoadDemo();
  return (
    <>
      <div>
        <h1 className="text-[34px] leading-tight font-medium tracking-tight">
          Welcome to Invoice App
        </h1>
        <p className="mt-2 text-[15px] text-muted-foreground">
          Send invoices, see who owes you, and know when you get paid. Your data stays in
          your own copy of the app.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Choice
          icon={Building2}
          title="Set up my business"
          body="Only the business name is needed to start."
          onClick={onSetUp}
        />
        <Choice
          icon={Eye}
          title={loadDemo.isPending ? "Loading sample data..." : "Look around with sample data"}
          body="A made-up business with clients and invoices. You can clear it at any time."
          disabled={loadDemo.isPending}
          onClick={() => loadDemo.mutate(undefined, { onError: showApiError })}
        />
      </div>
      <p className="flex flex-wrap items-baseline gap-x-1.5 text-sm text-muted-foreground">
        Moving from another computer?
        <RestoreBackup variant="link" />
      </p>
    </>
  );
}

interface ChoiceProps {
  icon: LucideIcon;
  title: string;
  body: string;
  disabled?: boolean;
  onClick: () => void;
}

function Choice({ icon: Icon, title, body, disabled, onClick }: ChoiceProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group flex cursor-pointer flex-col items-start gap-1.5 rounded-2xl border border-border bg-card p-6 text-left shadow-card-sm transition-all outline-none hover:border-primary hover:shadow-card-md focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-wait disabled:opacity-70"
    >
      <span className="mb-3 grid size-11 place-items-center rounded-xl bg-accent-soft text-accent-ink">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="flex items-center gap-1.5 text-base font-medium">
        {title}
        <ArrowRight
          aria-hidden
          className="size-4 text-primary transition-transform group-hover:translate-x-0.5"
        />
      </span>
      <span className="text-sm text-muted-foreground">{body}</span>
    </button>
  );
}
