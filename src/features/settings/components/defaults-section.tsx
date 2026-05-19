import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  NET_TERM_OPTIONS,
  NUMBER_FORMAT_OPTIONS,
  REMINDER_OPTIONS,
} from "../constants/settings";
import { useDefaultsSettings } from "../hooks/use-settings";
import type {
  DefaultsSettings,
  NetTerms,
  NumberFormat,
  ReminderCadence,
} from "../types/settings";
import { SettingsCard } from "./settings-card";
import { FieldGrid, SettingsField } from "./settings-field";
import { SettingsFormFooter } from "./settings-form-footer";

export function DefaultsSection() {
  const { value, setValue, reset } = useDefaultsSettings();

  const update = <K extends keyof DefaultsSettings>(key: K, next: DefaultsSettings[K]) =>
    setValue((prev) => ({ ...prev, [key]: next }));

  return (
    <SettingsCard
      title="Invoice defaults"
      hint="Used when you click 'New invoice'."
      footer={<SettingsFormFooter onDiscard={reset} />}
    >
      <FieldGrid>
        <SettingsField label="Number format">
          <Select
            value={value.numberFormat}
            onValueChange={(v) => update("numberFormat", v as NumberFormat)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {NUMBER_FORMAT_OPTIONS.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingsField>
        <SettingsField label="Next number">
          <Input
            className="font-mono"
            value={value.nextNumber}
            onChange={(e) => update("nextNumber", e.target.value)}
          />
        </SettingsField>
        <SettingsField label="Default terms">
          <Select
            value={value.defaultTerms}
            onValueChange={(v) => update("defaultTerms", v as NetTerms)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {NET_TERM_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingsField>
        <SettingsField label="Reminder cadence">
          <Select
            value={value.reminderCadence}
            onValueChange={(v) => update("reminderCadence", v as ReminderCadence)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REMINDER_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingsField>
        <SettingsField label="Default notes" wide>
          <Textarea
            rows={4}
            value={value.defaultNotes}
            onChange={(e) => update("defaultNotes", e.target.value)}
          />
        </SettingsField>
      </FieldGrid>
    </SettingsCard>
  );
}
