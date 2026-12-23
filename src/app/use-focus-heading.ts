import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const GIVE_UP_MS = 5000;

const hasOpenDialog = () =>
  document.querySelector('[role="dialog"], [role="alertdialog"]') !== null;

const focusHeading = (main: HTMLElement): boolean => {
  const heading = main.querySelector("h1");
  if (!heading) return false;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  return true;
};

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
