import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Settings } from "@shared/contract";
import { focusFirstError } from "@/components/form";
import { ApiError, showApiError } from "@/lib/api-error";
import { useSaveSettings } from "../api/settings";
import type { FieldErrors, SettingsDraft, SettingsFormApi } from "../types/form";
import { tidyDays } from "../utils/reminder-days";
import { listChanges, toSaveDiffs, toSettingsPatch } from "../utils/settings-diff";
import { serverFieldErrors, validateSettings } from "../utils/validate";

const toDraft = ({ business, banking, invoicing, email }: Settings): SettingsDraft => ({
  business,
  banking,
  invoicing,
  email,
});

const tidy = (draft: SettingsDraft): SettingsDraft => ({
  ...draft,
  email: { ...draft.email, reminderDays: tidyDays(draft.email.reminderDays) },
});

const readServerErrors = (error: unknown): FieldErrors => {
  if (!(error instanceof ApiError)) return {};
  if (error.code === "currency_locked") return { "business.currency": error.userMessage };
  return serverFieldErrors(error.fieldErrors());
};

const without = (errors: FieldErrors, prefixes: string[]): FieldErrors =>
  Object.fromEntries(
    Object.entries(errors).filter(([path]) => !prefixes.some((p) => path.startsWith(p))),
  );

export const useSettingsForm = (settings: Settings, onInvalid: (path: string) => void) => {
  const saveSettings = useSaveSettings();
  const [saved, setSaved] = useState(settings);
  const [draft, setDraft] = useState(() => toDraft(settings));
  const [errors, setErrors] = useState<FieldErrors>({});

  if (saved !== settings) {
    setSaved(settings);
    setDraft(toDraft(settings));
    setErrors({});
  }

  const changes = useMemo(() => listChanges(toDraft(saved), draft), [saved, draft]);
  const diffs = useMemo(() => toSaveDiffs(changes), [changes]);

  const update: SettingsFormApi["update"] = (section, patch) => {
    setDraft((prev) => ({ ...prev, [section]: { ...prev[section], ...patch } }));
    setErrors((prev) =>
      without(
        prev,
        Object.keys(patch).map((field) => `${section}.${field}`),
      ),
    );
  };

  const reject = (found: FieldErrors): boolean => {
    const [first] = Object.keys(found);
    if (!first) return false;
    setErrors(found);
    onInvalid(first);
    focusFirstError();
    return true;
  };

  const check = () => !reject(validateSettings(draft));

  const save = async (): Promise<boolean> => {
    if (!check()) return false;
    try {
      const tidied = listChanges(toDraft(saved), tidy(draft));
      if (tidied.length === 0) setDraft(toDraft(saved));
      else await saveSettings.mutateAsync(toSettingsPatch(tidied));
      toast.success("Settings saved");
      return true;
    } catch (error) {
      reject(readServerErrors(error));
      showApiError(error);
      return false;
    }
  };

  const discard = () => {
    setDraft(toDraft(saved));
    setErrors({});
  };

  return { draft, errors, update, diffs, check, save, discard, saving: saveSettings.isPending };
};
