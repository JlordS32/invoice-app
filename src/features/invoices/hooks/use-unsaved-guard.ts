import { useEffect, useState } from "react";
import { useBlocker } from "react-router-dom";

export const useUnsavedGuard = (isDirty: boolean, onClose: () => void) => {
  const [isAsking, setIsAsking] = useState(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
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
