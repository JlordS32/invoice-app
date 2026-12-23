import { useRef } from "react";
import { TextAreaField, TextField } from "@/components/form";
import { EMAIL_PLACEHOLDERS } from "../constants/email";
import { SettingsCard } from "./settings-card";

interface EmailTextCardProps {
  title: string;
  hint: string;
  subject: string;
  body: string;
  subjectError?: string;
  bodyError?: string;
  onSubject: (value: string) => void;
  onBody: (value: string) => void;
}

export function EmailTextCard({
  title,
  hint,
  subject,
  body,
  subjectError,
  bodyError,
  onSubject,
  onBody,
}: EmailTextCardProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const insert = (token: string) => {
    const start = bodyRef.current?.selectionStart ?? body.length;
    const end = bodyRef.current?.selectionEnd ?? start;
    onBody(body.slice(0, start) + token + body.slice(end));
    requestAnimationFrame(() => {
      bodyRef.current?.focus();
      bodyRef.current?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  return (
    <SettingsCard title={title} hint={hint}>
      <TextField label="Subject" value={subject} error={subjectError} onChange={onSubject} />
      <TextAreaField
        label="Message"
        textarea={{ rows: 7, ref: bodyRef }}
        value={body}
        error={bodyError}
        onChange={onBody}
      />
      <div role="group" aria-label="Add to the message">
        <p className="text-xs text-muted-foreground">
          These fill in by themselves when you send. Press one to add it to the message.
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {EMAIL_PLACEHOLDERS.map(({ token, meaning }) => (
            <button
              key={token}
              type="button"
              title={`Adds the ${meaning}`}
              aria-label={`Add ${token}, the ${meaning}`}
              onClick={() => insert(token)}
              className="min-h-7 cursor-pointer rounded-md border border-border bg-muted px-2 font-mono text-[11px] text-ink-2 hover:bg-surface-hover pointer-coarse:min-h-11 pointer-coarse:px-3"
            >
              {token}
            </button>
          ))}
        </div>
      </div>
    </SettingsCard>
  );
}
