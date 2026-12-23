import { useRef } from "react";
import { recentOpeners, returnFocus } from "./focus";

interface FocusHandlers {
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
}

export const useReturnFocus = ({ onOpenAutoFocus, onCloseAutoFocus }: FocusHandlers) => {
  const openers = useRef<HTMLElement[]>([]);
  return {
    onOpenAutoFocus: (event: Event) => {
      openers.current = recentOpeners();
      onOpenAutoFocus?.(event);
    },
    onCloseAutoFocus: (event: Event) => {
      onCloseAutoFocus?.(event);
      if (event.defaultPrevented) return;
      event.preventDefault();
      returnFocus(openers.current);
    },
  };
};
