import { useCallback } from "react";
import { useLocalStorage } from "@/lib/use-local-storage";
import { TEMPLATE_DEFAULTS, TEMPLATE_LS_KEY } from "../constants/template";
import type { TemplateConfig } from "../types/template";

export function useTemplateConfig() {
  const [value, setValue] = useLocalStorage<TemplateConfig>(
    TEMPLATE_LS_KEY,
    TEMPLATE_DEFAULTS,
  );

  const update = useCallback(
    <K extends keyof TemplateConfig>(key: K, next: TemplateConfig[K]) => {
      setValue((prev) => ({ ...prev, [key]: next }));
    },
    [setValue],
  );

  const reset = useCallback(() => setValue(TEMPLATE_DEFAULTS), [setValue]);

  return { value, setValue, update, reset };
}
