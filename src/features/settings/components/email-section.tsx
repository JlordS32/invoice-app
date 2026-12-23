import { ParsedField, SwitchField, TextField } from "@/components/form";
import type { SettingsFormApi } from "../types/form";
import { parseDays, printDays } from "../utils/reminder-days";
import { EmailStatusCard } from "./email-status-card";
import { EmailTextCard } from "./email-text-card";
import { SettingsCard } from "./settings-card";

export function EmailSection({ draft, errors, update }: SettingsFormApi) {
  const { email } = draft;

  return (
    <>
      <EmailStatusCard suggestedTo={email.replyTo || draft.business.email} />

      <SettingsCard title="Sending" hint="You can change these each time you send.">
        <TextField
          label="Reply-to address"
          hint="Where replies from clients go."
          input={{ type: "email" }}
          value={email.replyTo}
          error={errors["email.replyTo"]}
          onChange={(replyTo) => update("email", { replyTo })}
        />
        <div>
          <SwitchField
            label="Attach the PDF"
            hint="Adds the invoice to the email as a file."
            checked={email.attachPdf}
            onChange={(attachPdf) => update("email", { attachPdf })}
          />
          <SwitchField
            label="Send yourself a copy"
            hint="Clients can't see that you were copied in."
            checked={email.bccSelf}
            onChange={(bccSelf) => update("email", { bccSelf })}
          />
        </div>
      </SettingsCard>

      <EmailTextCard
        title="Invoice email"
        hint="The text you start with when you send an invoice."
        subject={email.subject}
        body={email.body}
        subjectError={errors["email.subject"]}
        bodyError={errors["email.body"]}
        onSubject={(subject) => update("email", { subject })}
        onBody={(body) => update("email", { body })}
      />

      <EmailTextCard
        title="Reminder email"
        hint="The text you start with when you send a reminder. Automatic reminders use it too."
        subject={email.reminderSubject}
        body={email.reminderBody}
        subjectError={errors["email.reminderSubject"]}
        bodyError={errors["email.reminderBody"]}
        onSubject={(reminderSubject) => update("email", { reminderSubject })}
        onBody={(reminderBody) => update("email", { reminderBody })}
      />

      <SettingsCard
        title="Automatic reminders"
        hint="Sent while Invoice App is running, and only when email is set up."
      >
        <SwitchField
          label="Remind clients about overdue invoices"
          checked={email.autoReminders}
          onChange={(autoReminders) => update("email", { autoReminders })}
        />
        {email.autoReminders && (
          <>
          <p className="text-sm text-muted-foreground">
            Sent between 8 am and 8 pm. After you save, every invoice already past one of these
            days gets one reminder.
          </p>
          <ParsedField
            label="Days after the due date"
            hint="Separate days with commas, such as 3, 7, 14."
            value={email.reminderDays}
            parse={parseDays}
            print={printDays}
            error={errors["email.reminderDays"]}
            onChange={(reminderDays) => update("email", { reminderDays })}
          />
          </>
        )}
      </SettingsCard>
    </>
  );
}
