import { useEffect, useState } from "react";
import { DEFAULT_PAGE_SIZE } from "../constants/pagination";

export const usePagination = (totalDep: unknown) => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeRaw] = useState<number>(DEFAULT_PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [totalDep]);

  const setPageSize = (size: number) => {
    setPageSizeRaw(size);
    setPage(1);
  };

  const paginate = <T>(items: T[]): T[] => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  };

  return { page, setPage, pageSize, setPageSize, paginate };
};
