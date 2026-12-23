import { useSyncExternalStore } from "react";

const mediaOf = (query: string) => window.matchMedia?.(query);

export const useMedia = (query: string): boolean =>
  useSyncExternalStore(
    (onChange) => {
      const media = mediaOf(query);
      media?.addEventListener("change", onChange);
      return () => media?.removeEventListener("change", onChange);
    },
    () => mediaOf(query)?.matches ?? false,
  );

const NARROW_QUERY = "(max-width: 767px)";

export const useIsNarrow = (): boolean => useMedia(NARROW_QUERY);
