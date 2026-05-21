import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { SaveDiff } from "@/components/data-table";
import type { SettingsDraft } from "../types/settings";
import {
  useBankingSettings,
  useBusinessSettings,
  useDefaultsSettings,
  useEmailSettings,
  useProfileSettings,
} from "./use-settings";
import { buildSettingsDiffs } from "../utils/settings-diff";

export interface UseSettingsDraftResult {
  draft: SettingsDraft;
  persisted: SettingsDraft;
  update: <K extends keyof SettingsDraft>(section: K, patch: Partial<SettingsDraft[K]>) => void;
  discard: () => void;
  save: () => void;
  diffs: SaveDiff[];
  hasChanges: boolean;
}

function deepMerge<T>(base: T, patch: Partial<T>): T {
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const key of Object.keys(patch) as Array<keyof T>) {
    const next = patch[key];
    const prev = (base as Record<string, unknown>)[key as string];
    if (
      next !== null &&
      typeof next === "object" &&
      !Array.isArray(next) &&
      prev !== null &&
      typeof prev === "object" &&
      !Array.isArray(prev)
    ) {
      out[key as string] = deepMerge(
        prev as Record<string, unknown>,
        next as Record<string, unknown>,
      );
    } else {
      out[key as string] = next as unknown;
    }
  }
  return out as T;
}

export function useSettingsDraft(): UseSettingsDraftResult {
  const profile = useProfileSettings();
  const business = useBusinessSettings();
  const banking = useBankingSettings();
  const defaults = useDefaultsSettings();
  const email = useEmailSettings();

  const persisted = useMemo<SettingsDraft>(
    () => ({
      profile: profile.value,
      business: business.value,
      banking: banking.value,
      defaults: defaults.value,
      email: email.value,
    }),
    [profile.value, business.value, banking.value, defaults.value, email.value],
  );

  const [draft, setDraft] = useState<SettingsDraft>(persisted);
  const [baseline, setBaseline] = useState<SettingsDraft>(persisted);

  if (baseline !== persisted) {
    setBaseline(persisted);
    setDraft(persisted);
  }

  const update = useCallback(
    <K extends keyof SettingsDraft>(section: K, patch: Partial<SettingsDraft[K]>) => {
      setDraft((prev) => ({
        ...prev,
        [section]: deepMerge(prev[section], patch),
      }));
    },
    [],
  );

  const discard = useCallback(() => setDraft(persisted), [persisted]);

  const save = useCallback(() => {
    profile.setValue(draft.profile);
    business.setValue(draft.business);
    banking.setValue(draft.banking);
    defaults.setValue(draft.defaults);
    email.setValue(draft.email);
  }, [draft, profile, business, banking, defaults, email]);

  const diffs = useMemo(
    () => buildSettingsDiffs(persisted, draft),
    [persisted, draft],
  );

  return {
    draft,
    persisted,
    update,
    discard,
    save,
    diffs,
    hasChanges: diffs.length > 0,
  };
}

const SettingsDraftContext = createContext<UseSettingsDraftResult | null>(null);

export const SettingsDraftProvider = SettingsDraftContext.Provider;

export function useSettingsDraftContext(): UseSettingsDraftResult {
  const ctx = useContext(SettingsDraftContext);
  if (!ctx) {
    throw new Error("useSettingsDraftContext must be used inside SettingsDraftProvider");
  }
  return ctx;
}
