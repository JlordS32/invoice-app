import type { RecurringDto } from "@shared/contract";
import { FieldGrid, SelectField, TextField } from "@/components/form";
import { FormSection, type FieldErrors } from "@/features/invoices";
import { FREQUENCY_OPTIONS } from "../constants/frequency";
import { MAX_DRAFTS, draftsText, dueNow } from "../utils/next-date";
import type { RepeatForm } from "../utils/repeat-form";

interface ScheduleFieldsProps {
  form: RepeatForm;
  errors: FieldErrors;
  today: string;
  saved?: RecurringDto;
  onPatch: (changes: Partial<RepeatForm>) => void;
}

const startHint = (form: RepeatForm, today: string, saved?: RecurringDto): string | undefined => {
  const due = dueNow(form, today);
  if (!form.active || due.most === 0) return undefined;
  if (due.most > MAX_DRAFTS) return `That is over ${MAX_DRAFTS} drafts at once. Pick a later date.`;
  const drafts = draftsText(due);
  const goesBack = saved !== undefined && form.nextDate < saved.nextDate;
  return goesBack
    ? `Up to ${drafts} will be made when you save. Dates that already have one are skipped.`
    : `${drafts} will be made when you save${due.most > 1 ? ", one for each date up to today" : ""}.`;
};

export function ScheduleFields({ form, errors, today, saved, onPatch }: ScheduleFieldsProps) {
  return (
    <FormSection title="Schedule">
      <FieldGrid>
        <SelectField
          label="How often"
          wide
          value={form.frequency}
          options={FREQUENCY_OPTIONS}
          onChange={(frequency) => onPatch({ frequency })}
        />
        <TextField
          label="Next date"
          required
          value={form.nextDate}
          error={errors.nextDate}
          hint={startHint(form, today, saved)}
          input={{ type: "date" }}
          onChange={(nextDate) => onPatch({ nextDate })}
        />
        <TextField
          label="End date"
          value={form.endDate}
          error={errors.endDate}
          hint="Leave empty to keep going."
          input={{ type: "date", min: form.nextDate || undefined }}
          onChange={(endDate) => onPatch({ endDate })}
        />
      </FieldGrid>
    </FormSection>
  );
}
