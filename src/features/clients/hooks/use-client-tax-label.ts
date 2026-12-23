import { useSettings } from "@/features/settings";
import { isAustralian } from "@/lib/format";

export const useClientTaxLabel = (country: string): string => {
  const { data: settings } = useSettings();
  if (!settings) return "Tax ID";
  return isAustralian(country, settings.business.currency) ? "ABN" : "Tax ID";
};
