import { useState } from "react";
import { Check, Mail } from "lucide-react";
import { toast } from "sonner";
import { TextField } from "@/components/form";
import { Button } from "@/components/ui/button";
import { useSystem, useTestEmail } from "@/features/system";
import { EMAIL_GUIDE_URL } from "../constants/email";
import { SettingsCard } from "./settings-card";

export function EmailStatusCard({ suggestedTo }: { suggestedTo: string }) {
  const { data: system } = useSystem();
  if (!system) return null;
  return system.email.configured ? (
    <EmailReady from={system.email.from} suggestedTo={suggestedTo} />
  ) : (
    <EmailMissing />
  );
}

function EmailReady({ from, suggestedTo }: { from: string | null; suggestedTo: string }) {
  const [edited, setEdited] = useState<string | null>(null);
  const testEmail = useTestEmail();
  const to = edited ?? suggestedTo;

  const send = () =>
    testEmail.mutate(to, { onSuccess: () => toast.success(`Test email sent to ${to}`) });

  return (
    <SettingsCard
      title="Email is set up"
      hint={
        <span className="inline-flex items-center gap-1.5">
          <Check className="size-4 text-status-paid-fg" aria-hidden />
          {from ? `Emails go out from ${from}.` : "Emails can be sent."}
        </span>
      }
    >
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <TextField
          label="Send a test to"
          className="flex-1 basis-60"
          input={{ type: "email", required: true }}
          value={to}
          onChange={setEdited}
        />
        <Button type="submit" variant="outline" disabled={!to} busy={testEmail.isPending}>
          {testEmail.isPending ? "Sending..." : "Send test email"}
        </Button>
      </form>
    </SettingsCard>
  );
}

function EmailMissing() {
  return (
    <SettingsCard
      title="Email is not set up yet"
      hint="Everything else works without it. You can still download the PDF and send it yourself."
    >
      <div className="flex items-start gap-4">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-status-pending-bg text-status-pending-fg">
          <Mail className="size-5" aria-hidden />
        </div>
        <ol className="flex list-decimal flex-col gap-1.5 pl-4 text-sm">
          <li>Find the outgoing mail (SMTP) details from your email provider.</li>
          <li>
            Add them to the <code className="text-xs">.env</code> file in the Invoice App folder. The{" "}
            <a
              href={EMAIL_GUIDE_URL}
              target="_blank"
              rel="noopener"
              className="font-medium text-primary underline underline-offset-4"
            >
              email setup guide
            </a>{" "}
            shows how.
          </li>
          <li>Restart Invoice App, then come back here to send a test.</li>
        </ol>
      </div>
    </SettingsCard>
  );
}
