import type { Address } from "@shared/contract";

export const formatRegion = ({ city, country }: Address): string =>
  [city, country].filter(Boolean).join(", ");
