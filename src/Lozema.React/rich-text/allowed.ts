/** What a text can hold. Everything else in a pasted or a saved text is left out when it is read. The server must allow the same and no more.
    No underline: nothing in Lozema is underlined. */
export const allowedHtml = {
  p: ['dir', 'data-align'], br: [], h2: ['dir', 'data-align'], h3: ['dir', 'data-align'], strong: [], em: [], a: ['href', 'rel', 'target'],
  ul: ['dir'], ol: ['dir', 'start', 'type'], li: [], table: ['dir'], tbody: [], tr: [], th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'],
  /* Only where the page takes pictures, and only with an address of its own files. */
  img: ['src', 'alt', 'data-size', 'data-place'],
} as const;

/** The attributes that hold one of a few words. No free sizes: a text fits every screen, and needs no style attribute, which a page may refuse. */
export const allowedChoices = {
  'data-align': ['start', 'center', 'end'], 'data-size': ['small', 'medium', 'large', 'full'], 'data-place': ['start', 'center', 'end'],
} as const;
