import { useMemo, useState } from "react";

interface UseBulkSelectionResult {
  selected: Set<string>;
  toggleSelect: (id: string) => void;
  toggleAll: () => void;
  clearSelection: () => void;
  allSelected: boolean;
  someSelected: boolean;
}

export function useBulkSelection<T>(
  items: T[],
  idKey: (item: T) => string,
): UseBulkSelectionResult {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const visibleIds = useMemo(() => items.map(idKey), [items, idKey]);
  const selected = useMemo(
    () => new Set(visibleIds.filter((id) => picked.has(id))),
    [visibleIds, picked],
  );

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    setPicked(next);
  };

  const allSelected = visibleIds.length > 0 && selected.size === visibleIds.length;

  return {
    selected,
    toggleSelect,
    toggleAll: () => setPicked(allSelected ? new Set() : new Set(visibleIds)),
    clearSelection: () => setPicked(new Set()),
    allSelected,
    someSelected: !allSelected && selected.size > 0,
  };
}
