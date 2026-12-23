import { useSyncExternalStore } from "react";

const NARROW_QUERY = "(max-width: 767px)";

const narrowMedia = () => window.matchMedia?.(NARROW_QUERY);

const subscribe = (onChange: () => void) => {
  const media = narrowMedia();
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
};

export const useIsNarrow = (): boolean =>
  useSyncExternalStore(subscribe, () => narrowMedia()?.matches ?? false);
