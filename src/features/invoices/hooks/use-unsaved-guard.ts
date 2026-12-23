import { useEffect, useState } from "react";
import { useBlocker } from "react-router-dom";

const MAIL_LINK = 'a[href^="mailto:"]';
const MAIL_OPEN_MS = 1_000;

export const useUnsavedGuard = (isDirty: boolean, onClose: () => void) => {
  const [isAsking, setIsAsking] = useState(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!isDirty) return;
    let mailOpenedAt = -Infinity;
    const noteMailLink = ({ target, timeStamp }: MouseEvent) => {
      if (target instanceof Element && target.closest(MAIL_LINK)) mailOpenedAt = timeStamp;
    };
    const warn = (event: BeforeUnloadEvent) => {
      if (event.timeStamp - mailOpenedAt > MAIL_OPEN_MS) event.preventDefault();
    };
    window.addEventListener("click", noteMailLink, true);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("click", noteMailLink, true);
      window.removeEventListener("beforeunload", warn);
    };
  }, [isDirty]);

  return {
    requestClose: () => (isDirty ? setIsAsking(true) : onClose()),
    dialog: {
      open: isAsking || blocker.state === "blocked",
      onOpenChange: (open: boolean) => {
        if (open) return;
        setIsAsking(false);
        blocker.reset?.();
      },
      onConfirm: () => {
        setIsAsking(false);
        if (blocker.state === "blocked") blocker.proceed();
        else onClose();
      },
    },
  };
};
