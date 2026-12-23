import { useEffect, useRef, useState } from "react";

const waitForImage = (image: HTMLImageElement): Promise<void> =>
  image.decode().catch(() => undefined);

export const usePrintReady = (hasData: boolean) => {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = ref.current;
    if (!hasData || !root) return;
    let cancelled = false;
    root.getBoundingClientRect();
    const images = [...root.querySelectorAll("img")].map(waitForImage);
    void Promise.all([document.fonts?.ready, ...images]).then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [hasData]);

  return { ref, ready };
};
