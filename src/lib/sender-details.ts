import type { BusinessSettings, Sender } from "@shared/contract";

export const missingSenderDetails = ({
  address,
  email,
}: Pick<Sender | BusinessSettings, "address" | "email">): string | null => {
  const hasAddress = Object.values(address).some(Boolean);
  if (hasAddress) return email ? null : "email is";
  return email ? "address is" : "address and email are";
};
