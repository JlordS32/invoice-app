import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEmailSettings } from "../hooks/use-settings";
import { useOAuthActions } from "../hooks/use-oauth-actions";
import type { EmailSettings, MailProviderId } from "../types/settings";
import { EmailTemplateCard } from "./email-template-card";
import { EmailToggleRow } from "./email-toggle-row";
import { OAuthProviderCard } from "./oauth-provider-card";
import { SecurityBanner } from "./security-banner";
import { SettingsCard } from "./settings-card";
import { FieldGrid, SettingsField } from "./settings-field";
import { SettingsFormFooter } from "./settings-form-footer";

export function EmailSection() {
  const { value, setValue, reset } = useEmailSettings();
  const { connect, disconnect } = useOAuthActions(setValue);

  const update = <K extends keyof EmailSettings>(key: K, next: EmailSettings[K]) =>
    setValue((prev) => ({ ...prev, [key]: next }));

  const connectedList = Object.values(value.connections).filter((c) => c.connected);
  const anyConnected = connectedList.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <SecurityBanner
        title="Mail accounts connect via OAuth 2.0"
        description="We only ever request send-on-your-behalf scope. Your password never touches our servers, and you can revoke access at any time from your provider's account page."
      />

      <SettingsCard
        title="Mail accounts"
        hint="Send invoices and reminders from your own inbox so replies come straight back to you."
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {Object.values(value.connections).map((c) => (
            <OAuthProviderCard
              key={c.id}
              provider={c}
              isPrimary={value.primaryProvider === c.id}
              onConnect={() => connect(c.id)}
              onDisconnect={() => disconnect(c.id)}
              onMakePrimary={() => update("primaryProvider", c.id)}
            />
          ))}
        </div>
      </SettingsCard>

      <SettingsCard
        title="Sending"
        hint="How outgoing email behaves."
        footer={<SettingsFormFooter onDiscard={reset} />}
      >
        <FieldGrid>
          <SettingsField
            label="Primary sender"
            wide
            hint="Used by default for every outgoing invoice email."
          >
            <Select
              value={value.primaryProvider ?? ""}
              disabled={!anyConnected}
              onValueChange={(v) => update("primaryProvider", v as MailProviderId)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="No accounts connected" />
              </SelectTrigger>
              <SelectContent>
                {connectedList.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} · {c.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SettingsField>
          <SettingsField label="Reply-to" hint="Override for client replies">
            <Input value={value.replyTo} onChange={(e) => update("replyTo", e.target.value)} />
          </SettingsField>
        </FieldGrid>

        <div className="rounded-xl border border-hairline bg-muted/30 px-4">
          <EmailToggleRow
            label="Attach invoice as PDF"
            hint="Always include a PDF copy of the invoice."
            checked={value.attachPdf}
            onChange={(v) => update("attachPdf", v)}
          />
          <EmailToggleRow
            label="BCC myself"
            hint="Keep a paper trail in your own inbox."
            checked={value.bccSelf}
            onChange={(v) => update("bccSelf", v)}
          />
          <EmailToggleRow
            label="Track when a client opens the email"
            hint="Adds a tiny invisible pixel."
            checked={value.trackOpens}
            onChange={(v) => update("trackOpens", v)}
          />
        </div>
      </SettingsCard>

      <EmailTemplateCard
        subject={value.subject}
        body={value.body}
        signature={value.signature}
        onSubjectChange={(v) => update("subject", v)}
        onBodyChange={(v) => update("body", v)}
        onSignatureChange={(v) => update("signature", v)}
      />
    </div>
  );
}
