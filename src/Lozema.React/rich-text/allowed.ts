/** What a text can hold. Everything else in a pasted or a saved text is left out when it is read. The server must allow the same and no more. */
export const allowedHtml = {
  p: ['dir'], br: [], h2: ['dir'], h3: ['dir'], strong: [], em: [], u: [], a: ['href', 'rel', 'target'],
  ul: ['dir'], ol: ['dir', 'start', 'type'], li: [], table: ['dir'], tbody: [], tr: [], th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'],
} as const;
