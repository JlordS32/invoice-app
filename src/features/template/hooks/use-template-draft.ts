import { useCallback, useMemo, useState } from "react";
import type { SaveDiff } from "@/components/data-table";
import type { TemplateConfig } from "../types/template";
import { buildTemplateDiffs } from "../utils/template-diff";
import { useTemplateConfig } from "./use-template-config";

export interface UseTemplateDraftResult {
  draft: TemplateConfig;
  persisted: TemplateConfig;
  update: <K extends keyof TemplateConfig>(key: K, value: TemplateConfig[K]) => void;
  discard: () => void;
  save: () => void;
  diffs: SaveDiff[];
  hasChanges: boolean;
}

export function useTemplateDraft(): UseTemplateDraftResult {
  const { value: persisted, setValue } = useTemplateConfig();

  const [draft, setDraft] = useState<TemplateConfig>(persisted);
  const [baseline, setBaseline] = useState<TemplateConfig>(persisted);

  if (baseline !== persisted) {
    setBaseline(persisted);
    setDraft(persisted);
  }

  const update = useCallback(
    <K extends keyof TemplateConfig>(key: K, value: TemplateConfig[K]) => {
      setDraft((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const discard = useCallback(() => setDraft(persisted), [persisted]);
  const save = useCallback(() => setValue(draft), [draft, setValue]);

  const diffs = useMemo(
    () => buildTemplateDiffs(persisted, draft),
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
