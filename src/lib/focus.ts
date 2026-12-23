const HISTORY_SIZE = 12;
const FOCUSABLE = "a[href], button, input, select, textarea, [tabindex]";
const DIALOG = '[role="dialog"], [role="alertdialog"]';
const OVERLAY = `${DIALOG}, [role="menu"], [role="listbox"]`;

interface Visit {
  element: HTMLElement;
  isInOverlay: boolean;
}

let history: Visit[] = [];

const remember = (event: Event) => {
  const element = event.target instanceof Element && event.target.closest<HTMLElement>(FOCUSABLE);
  if (!element || history.at(-1)?.element === element) return;
  history = [...history, { element, isInOverlay: element.closest(OVERLAY) !== null }].slice(
    -HISTORY_SIZE,
  );
};

document.addEventListener("focusin", remember, true);
document.addEventListener("pointerdown", remember, true);

export const recentOpeners = (): HTMLElement[] => {
  const newestFirst = history.toReversed();
  const page = newestFirst.findIndex((visit) => !visit.isInOverlay);
  return newestFirst.slice(0, page + 1 || undefined).map((visit) => visit.element);
};

export const focusHeading = (root: ParentNode = document): boolean => {
  const heading = root.querySelector<HTMLElement>("h1");
  if (!heading) return false;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  return true;
};

const canFocus = (element: HTMLElement) =>
  element.isConnected &&
  !element.matches(":disabled, [aria-hidden=true] *, [inert] *") &&
  (element.checkVisibility?.() ?? true);

export const returnFocus = (openers: HTMLElement[]) => {
  const stillOpen = [...document.querySelectorAll(DIALOG)].at(-1);
  const isReachable = (opener: HTMLElement) => canFocus(opener) && (stillOpen?.contains(opener) ?? true);
  const opener = openers.find(isReachable);
  if (opener) opener.focus();
  else if (!stillOpen) focusHeading();
};
