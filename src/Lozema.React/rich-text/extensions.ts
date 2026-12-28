/* Each part by its own address. The common ones bring along parts that no text here uses. */
import type { Extensions } from '@tiptap/core';
import { Bold } from '@tiptap/extension-bold';
import { Document } from '@tiptap/extension-document';
import { HardBreak } from '@tiptap/extension-hard-break';
import { Heading } from '@tiptap/extension-heading';
import { Italic } from '@tiptap/extension-italic';
import { Link } from '@tiptap/extension-link';
import { BulletList } from '@tiptap/extension-list/bullet-list';
import { ListItem } from '@tiptap/extension-list/item';
import { ListKeymap } from '@tiptap/extension-list/keymap';
import { OrderedList } from '@tiptap/extension-list/ordered-list';
import { Paragraph } from '@tiptap/extension-paragraph';
import { TableCell } from '@tiptap/extension-table/cell';
import { TableHeader } from '@tiptap/extension-table/header';
import { TableRow } from '@tiptap/extension-table/row';
import { Table } from '@tiptap/extension-table/table';
import { Text } from '@tiptap/extension-text';
import { UndoRedo } from '@tiptap/extensions/undo-redo';
import { Direction } from './direction';
import { readLink } from './link';
import { Picture } from './pictures';

export const extensions = (): Extensions => [
  Direction, Document, Paragraph, Text, HardBreak, Bold, Italic, UndoRedo, ListKeymap,
  Heading.configure({ levels: [2, 3] }),
  BulletList, OrderedList, ListItem,
  /* Pressing a link while writing must not leave the page. */
  Link.configure({ openOnClick: false, defaultProtocol: 'https', isAllowedUri: url => readLink(url) !== null, HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: '_blank' } }),
  /* Without the widths that it would write into the text: a page may refuse styles there. */
  Table.extend({ renderHTML: ({ HTMLAttributes }) => ['table', HTMLAttributes, ['tbody', 0]] }).configure({ resizable: false }), TableRow, TableHeader, TableCell, Picture,
];
