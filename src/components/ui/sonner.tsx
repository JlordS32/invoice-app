import { Toaster as SonnerToaster, type ToasterProps } from "sonner";
import { TOAST_MS } from "@/lib/toast-time";
import { useIsNarrow } from "@/lib/use-media";

export function Toaster(props: ToasterProps) {
  const isNarrow = useIsNarrow();
  return (
    <SonnerToaster
      position={isNarrow ? "bottom-center" : "bottom-right"}
      offset={{ bottom: "var(--toast-bottom)", right: 16 }}
      mobileOffset={{ bottom: "var(--toast-bottom)", left: 12, right: 12 }}
      visibleToasts={2}
      closeButton
      toastOptions={{ duration: TOAST_MS }}
      {...props}
    />
  );
}
