import { useEffect, useEffectEvent } from "react";
import { useNavigate } from "react-router-dom";

interface ShortcutHandlers {
  onSearch: () => void;
  onHelp: () => void;
}

const TYPING_SELECTOR = 'input, textarea, select, [contenteditable="true"]';
const DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]';

const isTyping = (target: EventTarget | null) =>
  target instanceof Element && target.closest(TYPING_SELECTOR) !== null;

const isDialogOpen = () => document.querySelector(DIALOG_SELECTOR) !== null;

const isAsking = () => document.querySelector('[role="alertdialog"]') !== null;

const focusPageSearch = (): boolean => {
  const input = document.querySelector<HTMLInputElement>("[data-page-search]");
  input?.focus();
  return input !== null;
};

export const useShortcuts = ({ onSearch, onHelp }: ShortcutHandlers) => {
  const navigate = useNavigate();

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.repeat) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (!isAsking()) onSearch();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
    if (isDialogOpen()) return;
    if (event.key === "n") {
      event.preventDefault();
      navigate("/invoices?new=1");
    } else if (event.key === "/") {
      event.preventDefault();
      if (!focusPageSearch()) onSearch();
    } else if (event.key === "?") {
      event.preventDefault();
      onHelp();
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
};
