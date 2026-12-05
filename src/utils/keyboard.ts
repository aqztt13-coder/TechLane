const NON_KEYBOARD_INPUT_TYPES = new Set([
  'checkbox',
  'radio',
  'file',
  'button',
  'submit',
  'reset',
  'range',
  'color',
  'hidden',
]);

export function isKeyboardInputElement(
  target: EventTarget | null
): target is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement {
  if (!target || typeof target !== 'object') return false;
  const el = target as HTMLElement;
  const tagName = el.tagName?.toUpperCase();

  if (tagName === 'TEXTAREA' || tagName === 'SELECT') {
    return !(el as HTMLTextAreaElement | HTMLSelectElement).disabled;
  }

  if (tagName === 'INPUT') {
    const inputEl = el as HTMLInputElement;
    if (inputEl.disabled || inputEl.readOnly) return false;
    const type = (inputEl.type || 'text').toLowerCase();
    return !NON_KEYBOARD_INPUT_TYPES.has(type);
  }

  return false;
}

export function isViewportKeyboardOpen(
  visualHeight: number,
  baselineHeight: number,
  isMobileViewport: boolean
): boolean {
  if (!isMobileViewport) return false;
  if (visualHeight <= 0 || baselineHeight <= 0) return false;
  return visualHeight < baselineHeight * 0.78;
}

let pendingScrollTimer: number | null = null;

export function scrollFocusedFieldIntoView(target: EventTarget | null): void {
  if (typeof window === 'undefined') return;
  if (!isKeyboardInputElement(target)) return;

  if (pendingScrollTimer !== null) {
    window.clearTimeout(pendingScrollTimer);
  }

  pendingScrollTimer = window.setTimeout(() => {
    pendingScrollTimer = null;
    if (typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 120);
}
