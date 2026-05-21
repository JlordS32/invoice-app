import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEmailSettings } from "../hooks/use-settings";
import { useSettingsDraftContext } from "../hooks/use-settings-draft";
import { useOAuthActions } from "../hooks/use-oauth-actions";
import type { MailProviderId } from "../types/settings";
import { EmailTemplateCard } from "./email-template-card";
import { EmailToggleRow } from "./email-toggle-row";
import { OAuthProviderCard } from "./oauth-provider-card";
import { SecurityBanner } from "./security-banner";
import { SettingsCard } from "./settings-card";
import { FieldGrid, SettingsField } from "./settings-field";

export function EmailSection() {
  const { draft, update } = useSettingsDraftContext();
  const { setValue: setPersistedEmail } = useEmailSettings();
  const { connect, disconnect } = useOAuthActions(setPersistedEmail);

  const email = draft.email;

  const connectedList = Object.values(email.connections).filter((c) => c.connected);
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
          {Object.values(email.connections).map((c) => (
            <OAuthProviderCard
              key={c.id}
              provider={c}
              isPrimary={email.primaryProvider === c.id}
              onConnect={() => connect(c.id)}
              onDisconnect={() => disconnect(c.id)}
              onMakePrimary={() => update("email", { primaryProvider: c.id })}
            />
          ))}
        </div>
      </SettingsCard>

      <SettingsCard title="Sending" hint="How outgoing email behaves.">
        <FieldGrid>
          <SettingsField
            label="Primary sender"
            wide
            hint="Used by default for every outgoing invoice email."
          >
            <Select
              value={email.primaryProvider ?? ""}
              disabled={!anyConnected}
              onValueChange={(v) => update("email", { primaryProvider: v as MailProviderId })}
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
            <Input
              value={email.replyTo}
              onChange={(e) => update("email", { replyTo: e.target.value })}
            />
          </SettingsField>
        </FieldGrid>

        <div className="rounded-xl border border-hairline bg-muted/30 px-4">
          <EmailToggleRow
            label="Attach invoice as PDF"
            hint="Always include a PDF copy of the invoice."
            checked={email.attachPdf}
            onChange={(v) => update("email", { attachPdf: v })}
          />
          <EmailToggleRow
            label="BCC myself"
            hint="Keep a paper trail in your own inbox."
            checked={email.bccSelf}
            onChange={(v) => update("email", { bccSelf: v })}
          />
          <EmailToggleRow
            label="Track when a client opens the email"
            hint="Adds a tiny invisible pixel."
            checked={email.trackOpens}
            onChange={(v) => update("email", { trackOpens: v })}
          />
        </div>
      </SettingsCard>

      <EmailTemplateCard
        subject={email.subject}
        body={email.body}
        signature={email.signature}
        onSubjectChange={(v) => update("email", { subject: v })}
        onBodyChange={(v) => update("email", { body: v })}
        onSignatureChange={(v) => update("email", { signature: v })}
      />
    </div>
  );
}
