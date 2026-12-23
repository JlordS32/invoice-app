import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { focusHeading } from "@/lib/focus";

const GIVE_UP_MS = 5000;

const hasOpenDialog = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') !== null;

export const useFocusHeading = () => {
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const lastPath = useRef(pathname);

  useEffect(() => {
    const main = mainRef.current;
    if (!main || lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (new URLSearchParams(window.location.search).has("new") || focusHeading(main)) return;

    main.focus({ preventScroll: true });
    const observer = new MutationObserver(() => {
      if (document.activeElement !== main || hasOpenDialog() || focusHeading(main)) {
        observer.disconnect();
      }
    });
    observer.observe(main, { childList: true, subtree: true });
    const timer = window.setTimeout(() => observer.disconnect(), GIVE_UP_MS);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return mainRef;
};
