const FIRST_ERROR = '[aria-invalid="true"]';

const MAX_FRAMES = 30;

const focusCentred = (selector: string): boolean => {
  const target = document.querySelector<HTMLElement>(selector);
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: "center" });
  return target !== null;
};

export const focusErrorNow = (): boolean => focusCentred(FIRST_ERROR);

export const focusFirstError = (framesLeft = MAX_FRAMES) =>
  requestAnimationFrame(() => {
    if (!focusErrorNow() && framesLeft > 0) focusFirstError(framesLeft - 1);
  });

export const focusField = (name: string) =>
  requestAnimationFrame(() => focusCentred(`:is(input, textarea)[name="${name}"]`));
