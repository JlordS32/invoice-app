import { useCallback } from "react";
import { useLocalStorage } from "@/lib/use-local-storage";
import {
  DEFAULT_BANKING,
  DEFAULT_BUSINESS,
  DEFAULT_DEFAULTS,
  DEFAULT_EMAIL,
  DEFAULT_PROFILE,
  LS_KEYS,
} from "../constants/settings";
import type {
  BankingSettings,
  BusinessSettings,
  DefaultsSettings,
  EmailSettings,
  ProfileSettings,
} from "../types/settings";

export function useProfileSettings() {
  const [value, setValue] = useLocalStorage<ProfileSettings>(
    LS_KEYS.profile,
    DEFAULT_PROFILE,
  );
  const reset = useCallback(() => setValue(DEFAULT_PROFILE), [setValue]);
  return { value, setValue, reset };
}

export function useBusinessSettings() {
  const [value, setValue] = useLocalStorage<BusinessSettings>(
    LS_KEYS.business,
    DEFAULT_BUSINESS,
  );
  const reset = useCallback(() => setValue(DEFAULT_BUSINESS), [setValue]);
  return { value, setValue, reset };
}

export function useBankingSettings() {
  const [value, setValue] = useLocalStorage<BankingSettings>(
    LS_KEYS.banking,
    DEFAULT_BANKING,
  );
  const reset = useCallback(() => setValue(DEFAULT_BANKING), [setValue]);
  return { value, setValue, reset };
}

export function useDefaultsSettings() {
  const [value, setValue] = useLocalStorage<DefaultsSettings>(
    LS_KEYS.defaults,
    DEFAULT_DEFAULTS,
  );
  const reset = useCallback(() => setValue(DEFAULT_DEFAULTS), [setValue]);
  return { value, setValue, reset };
}

export function useEmailSettings() {
  const [value, setValue] = useLocalStorage<EmailSettings>(
    LS_KEYS.email,
    DEFAULT_EMAIL,
  );
  const reset = useCallback(() => setValue(DEFAULT_EMAIL), [setValue]);
  return { value, setValue, reset };
}
