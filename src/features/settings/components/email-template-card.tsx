import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EMAIL_VARIABLES } from "../constants/settings";
import { SettingsCard } from "./settings-card";
import { SettingsField } from "./settings-field";

interface EmailTemplateCardProps {
  subject: string;
  body: string;
  signature: string;
  onSubjectChange: (next: string) => void;
  onBodyChange: (next: string) => void;
  onSignatureChange: (next: string) => void;
}

export function EmailTemplateCard({
  subject,
  body,
  signature,
  onSubjectChange,
  onBodyChange,
  onSignatureChange,
}: EmailTemplateCardProps) {
  const insertVar = (variable: string) => onBodyChange(`${body} ${variable}`);

  return (
    <SettingsCard
      title="Default email template"
      hint="Used when you click 'Send' on any invoice. Variables in braces fill in automatically."
    >
      <SettingsField label="Subject" wide>
        <Input value={subject} onChange={(e) => onSubjectChange(e.target.value)} />
      </SettingsField>
      <SettingsField label="Body" wide>
        <Textarea rows={6} value={body} onChange={(e) => onBodyChange(e.target.value)} />
      </SettingsField>
      <div>
        <div className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
          Insert
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {EMAIL_VARIABLES.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => insertVar(v)}
              className="rounded-md border border-hairline bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground hover:bg-surface-hover"
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <SettingsField label="Signature" wide>
        <Textarea rows={3} value={signature} onChange={(e) => onSignatureChange(e.target.value)} />
      </SettingsField>
    </SettingsCard>
  );
}
