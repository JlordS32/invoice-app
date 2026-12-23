import { useSettings } from "@/features/settings";
import { taxIdLabel } from "@/lib/region";

export const useClientTaxLabel = (country: string | null): string => {
  const { data: settings } = useSettings();
  return settings ? taxIdLabel(country, settings.business.currency) : "Tax ID";
};
