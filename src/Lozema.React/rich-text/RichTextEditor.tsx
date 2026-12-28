/** @jsxImportSource react */
import { Editor } from '@tiptap/core';
import { Fragment, useEffect, useEffectEvent, useId, useImperativeHandle, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { Button, Field, MenuButton, PopoverButton, Select, TextInput, Tooltip, useFieldLink } from '../index';
import { useRoving } from '../shared/useRoving';
import type { TextAlign } from './direction';
import { extensions } from './extensions';
import { holds } from './holds';
import type { TextTarget } from './target';
import { readLink } from './link';
import type { PictureControl, TextPictures } from './picture-types';
import { useWords } from './words';

/** A value that is filled in later, such as the name of the customer in a message. */
export interface TextPlaceholder {
  /** Stands in the text between two braces: `{{customer}}`. */
  name: string;
  text: string;
}
const TOOLS = ['style', 'bold', 'italic', 'bullets', 'numbers', 'align', 'rtl', 'ltr', 'link', 'picture', 'table', 'placeholder', 'undo', 'redo'] as const;
export type TextTool = (typeof TOOLS)[number];
export interface RichTextEditorProps {
  /** HTML, as `allowedHtml` names it. Empty when nothing is written. Anything else in it is left out. */
  value: string;
  onChange?: ((value: string) => void) | undefined;
  /** Shows the text without tools. It can be selected and copied. */
  readOnly?: boolean | undefined;
  disabled?: boolean | undefined;
  /** For templates of messages: a menu puts one of them where the cursor stands. The server fills them in. */
  placeholders?: readonly TextPlaceholder[] | undefined;
  /** Lets people add pictures: `textPictures({ upload })` of `@lozema/react/rich-text-pictures`. Without it those that a text has stay as they are. */
  pictures?: TextPictures | undefined;
  /** The tools and their order. It only chooses what is shown: the keys, such as Ctrl B, and pasted text stay as they are. `picture` shows with `pictures`, `placeholder` with `placeholders`. */
  tools?: readonly TextTool[] | undefined;
  /** Filled in by the editor: a way for a tool of the page to read the marked part and to write into it, such as `AiWritingAssistant`. */
  target?: RefObject<TextTarget | null> | undefined;
  /** The name, when there is no `Field` around it. */
  'aria-label'?: string | undefined;
  /** Something of the page that helps while people write, such as a list of names after an @. It is drawn again with every change in the text. */
  renderHelper?: ((props: TextHelperProps) => ReactNode) | undefined;
}
/** What a helper may do with the text. It names no part of the editor below, so a page needs no package of its own for it. */
export interface TextHandle {
  isFocused: boolean;
  state: { selection: { empty: boolean; from: number; $from: { parentOffset: number; parent: { textBetween: (from: number, to: number, block?: string, leaf?: string) => string } } } };
  chain: () => { focus: () => { insertContentAt: (place: { from: number; to: number }, content: { type: 'text'; text: string }) => { run: () => boolean } } };
  on: (event: 'focus' | 'blur', tell: () => void) => TextHandle;
  off: (event: 'focus' | 'blur', tell: () => void) => TextHandle;
}
export interface TextHelperProps {
  editor: TextHandle;
  /** The box around the text. */
  anchor: RefObject<HTMLElement | null>;
  /** Gives the text more attributes, such as `aria-activedescendant`. */
  onNames: (names: Record<string, string>) => void;
}

/* These signs are used here only, so they are not in the set of icons that every page loads. */
const signs = {
  bold: 'M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z',
  italic: 'M10 5h8M6 19h8M14 5l-4 14',
  bullets: 'M9 6h11M9 12h11M9 18h11M4.5 6v.1M4.5 12v.1M4.5 18v.1',
  numbers: 'M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 14.5c0-2 3-2 3 0 0 1.500-3 2.500-3 4h3',
  rtl: 'M13 4v12M17 4v12M19 4h-8.500a3.500 3.500 0 0 0 0 7H13M20 20H4M7 17l-3 3 3 3',
  ltr: 'M13 4v12M17 4v12M19 4h-8.500a3.500 3.500 0 0 0 0 7H13M4 20h16M17 17l3 3-3 3',
  undo: 'M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3',
  redo: 'M16 5l4 4-4 4M20 9H10a5 5 0 0 0 0 10h3',
  picture: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9v.1',
} as const;
type Sign = keyof typeof signs;

interface ToolProps {
  sign: Sign;
  label: string;
  /** Only for what is on or off. */
  pressed?: boolean | undefined;
  off?: boolean | undefined;
  onPress: () => void;
}
function Tool({ sign, label, pressed, off, onPress }: ToolProps) {
  return (
    <Tooltip text={label}>
      <Button variant="quiet" className="lz-btn-icon" aria-label={label} aria-pressed={pressed} aria-disabled={off || undefined} onClick={() => !off && onPress()}>
        <svg className={`lz-icon${sign === 'bullets' || sign === 'numbers' ? ' lz-flip' : ''}`} viewBox="0 0 24 24" aria-hidden="true"><path d={signs[sign]} /></svg>
      </Button>
    </Tooltip>
  );
}

function LinkForm({ editor, onDone }: { editor: Editor; onDone: () => void }) {
  const words = useWords();
  const current = editor.getAttributes('link')['href'] as string | undefined;
  const [address, setAddress] = useState(current ?? '');
  const [error, setError] = useState<string | null>(null);
  const save = () => {
    const href = readLink(address);
    if (href === null) {
      setError(words.badLink);
      return;
    }
    const chain = editor.chain().extendMarkRange('link');
    if (current === undefined && editor.state.selection.empty) chain.insertContent({ type: 'text', text: address.trim(), marks: [{ type: 'link', attrs: { href } }] }).run();
    else chain.setLink({ href }).run();
    onDone();
  };
  /* Not a form element: this panel stands inside the form of the page. */
  return (
    <div className="lz-rich-link">
      <Field label={words.address} hint={current === undefined && editor.state.selection.empty ? words.linkText : words.addressHint} error={error}>
        <TextInput dir="ltr" inputMode="url" value={address} onChange={text => {
          setAddress(text);
          setError(null);
        }} onKeyDown={event => {
          if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
          event.preventDefault();
          save();
        }} />
      </Field>
      <div className="lz-page-actions">
        <Button variant="main" onClick={save}>{words.saveLink}</Button>
        {current === undefined ? null : <Button onClick={() => {
          editor.chain().extendMarkRange('link').unsetLink().run();
          onDone();
        }}>{words.removeLink}</Button>}
      </div>
    </div>
  );
}

const IN_TABLE = [['rowAfter', 'addRowAfter'], ['columnAfter', 'addColumnAfter'], ['headRow', 'toggleHeaderRow'], ['removeRow', 'deleteRow'], ['removeColumn', 'deleteColumn'], ['removeTable', 'deleteTable']] as const;

function Tools({ editor, id, placeholders, tools, onPicture }: { editor: Editor; id: string; placeholders: readonly TextPlaceholder[]; tools: readonly TextTool[]; onPicture: (() => void) | undefined }) {
  const words = useWords();
  const bar = useRef<HTMLDivElement>(null);
  const roving = useRoving(bar);
  const run = () => editor.chain().focus();
  const direction = editor.state.selection.$from.parent.attrs['dir'] as string | null;
  const shown = direction === 'rtl' || direction === 'ltr' ? direction : null;
  const inTable = editor.isActive('table');
  const mark = (name: 'bold' | 'italic' | 'bullets' | 'numbers', kind: string, toggle: () => void) => <Tool sign={name} label={words[name]} pressed={editor.isActive(kind)} onPress={toggle} />;
  const step = (name: 'undo' | 'redo') => <Tool sign={name} label={words[name]} off={!editor.can()[name]()} onPress={() => run()[name]().run()} />;
  const turn = (to: 'rtl' | 'ltr') => (
    /* A second press gives the choice back to the first letter of the paragraph. */
    <Tool sign={to} label={words[to]} pressed={shown === to} onPress={() => run().setDirection(shown === to ? 'auto' : to).run()} />
  );
  const align = (editor.state.selection.$from.parent.attrs['align'] as TextAlign | null) ?? 'start';
  const all: Record<TextTool, ReactNode> = {
    style: (
      <Select id={`${id}-style`} aria-label={words.style} aria-describedby={undefined} value={editor.isActive('heading', { level: 2 }) ? 'title' : editor.isActive('heading', { level: 3 }) ? 'smallTitle' : 'text'} items={[{ value: 'text', text: words.text }, { value: 'title', text: words.title }, { value: 'smallTitle', text: words.smallTitle }]}
        onChange={next => {
          /* The focus stays here, because the arrow keys change the value at once. */
          if (next === 'text') editor.chain().setParagraph().run();
          else if (next) editor.chain().setHeading({ level: next === 'title' ? 2 : 3 }).run();
        }}
      />
    ),
    bold: mark('bold', 'bold', () => run().toggleBold().run()),
    italic: mark('italic', 'italic', () => run().toggleItalic().run()),
    bullets: mark('bullets', 'bulletList', () => run().toggleBulletList().run()),
    numbers: mark('numbers', 'orderedList', () => run().toggleOrderedList().run()),
    align: <MenuButton variant="quiet" label={words.align} items={(['start', 'center', 'end'] as const).map(one => ({ text: words[one], choice: 'one', checked: align === one, onSelect: () => run().setAlign(one).run() }))} />,
    rtl: turn('rtl'),
    ltr: turn('ltr'),
    link: (
      <PopoverButton variant="quiet" id={`${id}-link`} aria-describedby={undefined} label={words.link} aria-pressed={editor.isActive('link')}>
        {close => <LinkForm editor={editor} onDone={() => {
          close();
          editor.commands.focus();
        }} />}
      </PopoverButton>
    ),
    picture: onPicture && <Tool sign="picture" label={words.picture} onPress={onPicture} />,
    table: (
      <MenuButton variant="quiet" label={words.table} items={inTable ? IN_TABLE.map(([name, change]) => ({ text: words[name], onSelect: () => run()[change]().run() })) : [{ text: words.addTable, onSelect: () => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() }]} />
    ),
    placeholder: (placeholders.length ? <MenuButton variant="quiet" label={words.placeholder} items={placeholders.map(({ name, text }) => ({ text, onSelect: () => run().insertContent({ type: 'text', text: `{{${name}}}` }).run() }))} /> : null),
    undo: step('undo'),
    redo: step('redo'),
  };
  return (
    <div ref={bar} {...roving} role="toolbar" aria-label={words.tools} aria-controls={id} className="lz-rich-tools">
      {tools.map(tool => <Fragment key={tool}>{all[tool]}</Fragment>)}
    </div>
  );
}

/** So many reports are remembered while a page does not answer. Nobody types more letters in the time that a page needs to draw. */
const MOST_TOLD = 100;

const Helper = ({ render, ...props }: TextHelperProps & { render: (props: TextHelperProps) => ReactNode }) => render(props);

const htmlOf = (editor: Editor) => (editor.isEmpty ? '' : editor.getHTML());

const propsOf = (names: string, picture: RefObject<PictureControl | null>) => ({
  attributes: JSON.parse(names) as Record<string, string>,
  handlePaste: (_: unknown, event: ClipboardEvent) => picture.current?.take(event.clipboardData, null) ?? false,
  /* What is dragged inside the text moves as before. */
  handleDrop: (view: Editor['view'], event: DragEvent, _: unknown, isMoved: boolean) => !isMoved && (picture.current?.take(event.dataTransfer, view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos ?? view.state.selection.to) ?? false),
});

/** A text with titles, lists, links and tables, in Arabic and English. Each paragraph follows the direction of its first letter, or the one that was chosen for it. */
export function RichTextEditor({ value, onChange, readOnly = false, disabled = false, placeholders = [], pictures, tools = TOOLS, target, renderHelper, 'aria-label': label }: RichTextEditorProps): ReactNode {
  const newId = useId();
  const { aria, field } = useFieldLink();
  const id = aria.id ?? newId;
  const place = useRef<HTMLDivElement>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [, redraw] = useState(0);
  const picture = useRef<PictureControl>(null);
  /* What the page holds or is about to give back: the newest is last. */
  const told = useRef([value]);
  const isEditable = !readOnly && !disabled;
  const [more, setMore] = useState<Record<string, string>>();
  const changed = useEffectEvent((html: string) => {
    if (html === told.current.at(-1)) return;
    told.current = [...told.current, html].slice(-MOST_TOLD);
    onChange?.(html);
  });
  /* The part that is written in belongs to the editor, so its names are set there. */
  const names: Record<string, string | undefined> = {
    'id': id, 'class': 'lz-rich-text', 'role': isEditable || disabled ? 'textbox' : 'document', 'aria-multiline': isEditable || disabled ? 'true' : undefined, 'aria-label': label, 'aria-labelledby': label === undefined ? field?.labelId : undefined, 'aria-describedby': aria['aria-describedby'],
    'aria-invalid': aria['aria-invalid'] ? 'true' : undefined, 'aria-required': aria['aria-required'] ? 'true' : undefined, 'aria-disabled': disabled ? 'true' : undefined, 'tabindex': disabled ? undefined : '0', ...more,
  };
  const key = JSON.stringify(names);
  const first = useEffectEvent(() => ({ content: value, editable: isEditable, editorProps: propsOf(key, picture) }));

  useEffect(() => {
    const made = new Editor({
      ...first(),
      element: place.current,
      extensions: extensions(),
      /* Its own style sheet turns the joined letters of Arabic off. Ours is rich-text.css. */
      injectCSS: false,
      onUpdate: ({ editor: now }) => changed(htmlOf(now)),
      onTransaction: () => redraw(count => count + 1),
    });
    setEditor(made);
    return () => {
      setEditor(null);
      made.destroy();
    };
  }, []);
  useEffect(() => {
    editor?.setEditable(isEditable, false);
  }, [editor, isEditable]);
  /* A new value from the page, such as another record. What the editor itself reported is not written back, also when people have written on meanwhile. */
  useEffect(() => {
    if (!editor) return;
    const at = told.current.lastIndexOf(value);
    if (at >= 0) {
      told.current = told.current.slice(at);
      return;
    }
    told.current = [value];
    picture.current?.stop();
    editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);
  useEffect(() => {
    editor?.setOptions({ editorProps: propsOf(key, picture) });
  }, [editor, key]);
  /* A label leads the pointer only to the fields of the browser. */
  const labelId = field?.labelId;
  useEffect(() => {
    const name = labelId === undefined ? null : document.getElementById(labelId);
    if (!editor || !name) return undefined;
    const focus = () => editor.commands.focus();
    name.addEventListener('click', focus);
    return () => name.removeEventListener('click', focus);
  }, [editor, labelId]);

  useImperativeHandle<TextTarget | null, TextTarget | null>(target, () => editor && holds(editor), [editor]);

  const toTools = (event: KeyboardEvent<HTMLDivElement>) => {
    /* Tab moves through the cells of a table and leaves the text elsewhere, so the tools have a key of their own. */
    if (event.key !== 'F10' || !event.altKey) return;
    event.preventDefault();
    event.currentTarget.querySelector<HTMLElement>('[role="toolbar"] [tabindex="0"]')?.focus();
  };
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- one more key for the text inside
    <div className="lz-rich" onKeyDown={toTools}>
      {editor && isEditable ? <Tools editor={editor} id={id} placeholders={placeholders} tools={tools} onPicture={pictures && (() => picture.current?.open())} /> : null}
      <div ref={place} />
      {editor && isEditable && renderHelper ? <Helper render={renderHelper} editor={editor} anchor={place} onNames={setMore} /> : null}
      {editor && isEditable && pictures ? <pictures.Panel {...pictures.options} editor={editor} control={picture} /> : null}
    </div>
  );
}
