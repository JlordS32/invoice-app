import type { Settings } from "@shared/contract";
import type { DraftSection } from "../constants/labels";

export type SettingsDraft = Pick<Settings, DraftSection>;
export type FieldErrors = Record<string, string>;

export interface SettingsFormApi {
  draft: SettingsDraft;
  errors: FieldErrors;
  update: <S extends DraftSection>(section: S, patch: Partial<SettingsDraft[S]>) => void;
}
