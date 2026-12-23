import { normalize } from '@lozema/core';
import type { Framework } from './framework.ts';

export const ARABIC = /[٠-٩۰-۹٫٬]/;
/* decimalQ and integerQ take one key at a time and refuse every key that is not 0 to 9; int64 is a plain field. */
const GUARDED = '.decimalQ, .integerQ';
const NUMBERS = `${GUARDED}, .int64`;

/** `١٬٢٥٠٫٥` as the fields of the framework write it. */
export function latin(typed: string, decimalSeparator: string): string {
  return ARABIC.test(typed) ? normalize(typed.replaceAll('٬', '').replaceAll('٫', decimalSeparator)) : typed;
}

/** Lets a number be typed or pasted in Arabic digits. */
export function readArabicNumbers(root: Document, { Culture }: Framework): void {
  const field = (e: Event) => (e.target instanceof HTMLInputElement && e.target.matches(NUMBERS) && !e.target.readOnly ? e.target : null);

  /* The field gets the same key with its Latin digit, so its own rules for limits and places still count. */
  root.addEventListener('keypress', e => {
    if (!field(e)?.matches(GUARDED) || !ARABIC.test(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    const key = latin(e.key, Culture.decimalSeparator);
    if (key) e.target!.dispatchEvent(new KeyboardEvent('keypress', { key, charCode: key.charCodeAt(0), keyCode: key.charCodeAt(0), bubbles: true, cancelable: true }));
  }, true);

  /* A pasted text, and the keyboard of a phone, which sends no keys. */
  const repair = (e: Event) => {
    const input = field(e);
    if (!input || (e as InputEvent).isComposing || !ARABIC.test(input.value)) return;
    const before = latin(input.value.slice(0, input.selectionStart ?? input.value.length), Culture.decimalSeparator).length;
    input.value = latin(input.value, Culture.decimalSeparator);
    if (e.type === 'input') input.setSelectionRange(before, before);
  };
  for (const type of ['input', 'compositionend', 'focusout']) root.addEventListener(type, repair, true);
}
