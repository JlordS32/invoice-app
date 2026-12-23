import { useState } from "react";

export const useSelection = (visibleIds: string[], pageIds: string[]) => {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const selected = new Set(visibleIds.filter((id) => picked.has(id)));
  const pageCount = pageIds.filter((id) => selected.has(id)).length;
  const isPageSelected = pageIds.length > 0 && pageCount === pageIds.length;

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    setPicked(next);
  };
  const togglePage = () => {
    const next = new Set(selected);
    pageIds.forEach((id) => (isPageSelected ? next.delete(id) : next.add(id)));
    setPicked(next);
  };

  return {
    selected,
    toggle,
    togglePage,
    isPageSelected,
    isPagePartial: pageCount > 0 && !isPageSelected,
    selectAll: () => setPicked(new Set(visibleIds)),
    clear: () => setPicked(new Set()),
  };
};

export type Selection = ReturnType<typeof useSelection>;
