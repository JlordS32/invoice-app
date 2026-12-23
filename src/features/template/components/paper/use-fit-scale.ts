import { useEffect, useRef, useState } from "react";

export const useFitScale = (naturalWidth: number) => {
  const ref = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(naturalWidth);

  useEffect(() => {
    const frame = ref.current;
    if (!frame || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  return { ref, scale: available > 0 ? Math.min(1, available / naturalWidth) : 1 };
};
