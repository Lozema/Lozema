import type { Extensions } from '@tiptap/core';
import { Bold } from '@tiptap/extension-bold';
import { Document } from '@tiptap/extension-document';
import { HardBreak } from '@tiptap/extension-hard-break';
import { Heading } from '@tiptap/extension-heading';
import { Italic } from '@tiptap/extension-italic';
import { Link } from '@tiptap/extension-link';
import { BulletList, ListItem, ListKeymap, OrderedList } from '@tiptap/extension-list';
import { Paragraph } from '@tiptap/extension-paragraph';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import { Text } from '@tiptap/extension-text';
import { Underline } from '@tiptap/extension-underline';
import { UndoRedo } from '@tiptap/extensions';
import { Direction } from './direction';
import { readLink } from './link';

/** What a text can hold. Everything else in a pasted or a saved text is left out when it is read. The server must allow the same and no more. */
export const allowedHtml = {
  p: ['dir'], br: [], h2: ['dir'], h3: ['dir'], strong: [], em: [], u: [], a: ['href', 'rel', 'target'],
  ul: ['dir'], ol: ['dir', 'start', 'type'], li: [], table: ['dir'], tbody: [], tr: [], th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'],
} as const;

export const extensions = (): Extensions => [
  Direction, Document, Paragraph, Text, HardBreak, Bold, Italic, Underline, UndoRedo, ListKeymap,
  Heading.configure({ levels: [2, 3] }),
  BulletList, OrderedList, ListItem,
  /* Pressing a link while writing must not leave the page. */
  Link.configure({ openOnClick: false, defaultProtocol: 'https', isAllowedUri: url => readLink(url) !== null, HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: '_blank' } }),
  /* Without the widths that it would write into the text: a page may refuse styles there. */
  Table.extend({ renderHTML: ({ HTMLAttributes }) => ['table', HTMLAttributes, ['tbody', 0]] }).configure({ resizable: false }), TableRow, TableHeader, TableCell,
];
