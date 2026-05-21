import { useMemo } from "react";
import { useLocalStorage } from "./use-local-storage";
import type { ArchiveBucket } from "@/components/data-table";

interface ArchivableItem {
  archived?: boolean;
}

interface UseBucketedItemsResult<T> {
  bucket: ArchiveBucket;
  setBucket: (next: ArchiveBucket) => void;
  bucketed: T[];
  activeCount: number;
  archivedCount: number;
}

export function useBucketedItems<T extends ArchivableItem>(
  storageKey: string,
  items: T[],
): UseBucketedItemsResult<T> {
  const [bucket, setBucket] = useLocalStorage<ArchiveBucket>(storageKey, "active");

  const { active, archived } = useMemo(() => {
    const a: T[] = [];
    const z: T[] = [];
    for (const item of items) {
      if (item.archived) z.push(item);
      else a.push(item);
    }
    return { active: a, archived: z };
  }, [items]);

  const bucketed = bucket === "archived" ? archived : active;

  return {
    bucket,
    setBucket,
    bucketed,
    activeCount: active.length,
    archivedCount: archived.length,
  };
}
