import type { TemplateSettings } from "@shared/contract";

export type HeaderStyleId = TemplateSettings["headerStyle"];

export type UpdateTemplate = <K extends keyof TemplateSettings>(
  key: K,
  value: TemplateSettings[K],
) => void;
