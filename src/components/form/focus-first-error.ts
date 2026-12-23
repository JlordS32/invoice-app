const focusSoon = (selector: string) =>
  requestAnimationFrame(() => document.querySelector<HTMLElement>(selector)?.focus());

export const focusFirstError = () => focusSoon('[aria-invalid="true"]');

export const focusField = (name: string) => focusSoon(`:is(input, textarea)[name="${name}"]`);
