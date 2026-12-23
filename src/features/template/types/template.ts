import type { TemplateSettings } from "@shared/contract";

export type HeaderStyleId = TemplateSettings["headerStyle"];

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
}

export type UpdateTemplate = <K extends keyof TemplateSettings>(
  key: K,
  value: TemplateSettings[K],
) => void;
