import { useCallback, useEffect, useMemo, useState } from "react";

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
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filteredIds = useMemo(() => items.map(idKey), [items, idKey]);

  const filteredIdSet = useMemo(() => new Set(filteredIds), [filteredIds]);

  useEffect(() => {
    setSelected((prev) => {
      let mutated = false;
      const next = new Set<string>();
      prev.forEach((id) => {
        if (filteredIdSet.has(id)) next.add(id);
        else mutated = true;
      });
      return mutated ? next : prev;
    });
  }, [filteredIdSet]);

  const toggleSelect = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const allSelected =
    filteredIds.length > 0 && filteredIds.every((id) => selected.has(id));
  const someSelected = !allSelected && filteredIds.some((id) => selected.has(id));

  const toggleAll = useCallback(() => {
    setSelected((prev) => {
      const everySelected =
        filteredIds.length > 0 && filteredIds.every((id) => prev.has(id));
      return everySelected ? new Set() : new Set(filteredIds);
    });
  }, [filteredIds]);

  const clearSelection = useCallback(() => setSelected(new Set()), []);

  return {
    selected,
    toggleSelect,
    toggleAll,
    clearSelection,
    allSelected,
    someSelected,
  };
}
