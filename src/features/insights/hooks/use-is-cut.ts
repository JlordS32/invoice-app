import { useEffect, useRef, useState } from "react";

export const useIsCut = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  const [isCut, setIsCut] = useState(false);

  useEffect(() => {
    const frame = ref.current;
    if (!frame || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setIsCut(frame.scrollWidth > frame.clientWidth + 1));
    observer.observe(frame);
    if (frame.firstElementChild) observer.observe(frame.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return { ref, isCut };
};
