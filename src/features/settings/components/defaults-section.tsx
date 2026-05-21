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
import { useSettingsDraftContext } from "../hooks/use-settings-draft";
import type {
  NetTerms,
  NumberFormat,
  ReminderCadence,
} from "../types/settings";
import { SettingsCard } from "./settings-card";
import { FieldGrid, SettingsField } from "./settings-field";

export function DefaultsSection() {
  const { draft, update } = useSettingsDraftContext();
  const defaults = draft.defaults;

  return (
    <SettingsCard
      title="Invoice defaults"
      hint="Used when you click 'New invoice'."
    >
      <FieldGrid>
        <SettingsField label="Number format">
          <Select
            value={defaults.numberFormat}
            onValueChange={(v) => update("defaults", { numberFormat: v as NumberFormat })}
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
            value={defaults.nextNumber}
            onChange={(e) => update("defaults", { nextNumber: e.target.value })}
          />
        </SettingsField>
        <SettingsField label="Default terms">
          <Select
            value={defaults.defaultTerms}
            onValueChange={(v) => update("defaults", { defaultTerms: v as NetTerms })}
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
            value={defaults.reminderCadence}
            onValueChange={(v) => update("defaults", { reminderCadence: v as ReminderCadence })}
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
            value={defaults.defaultNotes}
            onChange={(e) => update("defaults", { defaultNotes: e.target.value })}
          />
        </SettingsField>
      </FieldGrid>
    </SettingsCard>
  );
}
