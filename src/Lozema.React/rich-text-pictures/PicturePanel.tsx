/** @jsxImportSource react */
import { formatNumber } from '@lozema/core';
import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { announce, Button, Checkbox, Field, Icon, isAccepted, ProgressBar, Select, TextInput, useReader, useTexts } from '../index';
import type { Editor } from '@tiptap/core';
import type { PictureFacts, PicturePanelProps, PicturePlace, PictureSize } from '../rich-text/picture-types';
import { useWaiting } from './useWaiting';
import { useWords } from './words';

const MB = 1_048_576;
const SIZES = ['small', 'medium', 'large', 'full'] as const;
const PLACES = ['start', 'center', 'end'] as const;
const TEXT_FIELD = 'input:not([type="checkbox"], [type="file"])';

interface FactsProps {
  alt: string;
  isDecoration: boolean;
  isMissing: boolean;
  size: PictureSize;
  place: PicturePlace;
  onAlt: (alt: string, isDecoration: boolean) => void;
  onLook: (look: Partial<Pick<PictureFacts, 'size' | 'place'>>) => void;
}
function Facts({ alt, isDecoration, isMissing, size, place, onAlt, onLook }: FactsProps) {
  const words = useWords();
  return (
    <>
      <Field className="lz-wide" label={words.alt} hint={words.altHint} required={!isDecoration} error={isMissing ? words.altNeeded : null}>
        <TextInput value={alt} disabled={isDecoration} onChange={text => onAlt(text, false)} />
      </Field>
      <div className="lz-wide"><Checkbox aria-invalid={false} label={words.decoration} checked={isDecoration} onChange={isOn => onAlt('', isOn)} /></div>
      <Field label={words.size}><Select value={size} items={SIZES.map(value => ({ value, text: words[value] }))} onChange={next => next && onLook({ size: next as PictureSize })} /></Field>
      <Field label={words.place}><Select value={place} items={PLACES.map(value => ({ value, text: words[value] }))} onChange={next => next && onLook({ place: next as PicturePlace })} /></Field>
    </>
  );
}

const focusIn = (panel: HTMLElement | null) => panel?.querySelector<HTMLElement>(`${TEXT_FIELD}:enabled, button`)?.focus();

/** Where the selected picture stands, or null. */
const selectedIn = (editor: Editor) => {
  const { selection } = editor.state;
  return 'node' in selection && (selection.node as { type: { name: string } }).type.name === 'picture' ? { at: selection.from, facts: (selection.node as unknown as { attrs: PictureFacts }).attrs } : null;
};

function Selected({ editor, at, facts }: { editor: Editor; at: number; facts: PictureFacts }) {
  const words = useWords();
  /* An empty description is kept here and not in the text, where it would mean decoration. */
  const [isEmptied, setEmptied] = useState(false);
  /* One step for each value: the node stays the same, and so it stays selected. */
  const set = (name: keyof PictureFacts, value: string) => {
    if (facts[name] !== value) editor.view.dispatch(editor.state.tr.setNodeAttribute(at, name, value));
  };
  const name = facts.alt || words.unnamed;
  const said = useRef('');
  useEffect(() => {
    if (!said.current) announce(words.selected.replace('#', name));
    said.current = name;
  }, [name, words]);
  return (
    <div className="lz-rich-picture-facts">
      <Facts alt={isEmptied ? '' : facts.alt} isDecoration={!facts.alt && !isEmptied} isMissing={isEmptied} size={facts.size} place={facts.place}
        onAlt={(alt, isDecoration) => {
          const isNothing = !alt.trim();
          setEmptied(isNothing && !isDecoration);
          if (!isNothing || isDecoration) set('alt', isNothing ? '' : alt);
        }}
        onLook={look => {
          for (const [one, value] of Object.entries(look)) set(one as 'size' | 'place', value);
        }}
      />
      <div className="lz-page-actions lz-wide"><Button size="sm" icon="trash" onClick={() => editor.chain().focus().deleteSelection().run()}>{words.remove}</Button></div>
    </div>
  );
}

/** Below the text: the picture that is on its way, or the one that is selected. */
export function PicturePanel({ editor: given, control, upload, accept = 'image/png,image/jpeg,image/webp,image/gif', maxSize, onWaiting }: PicturePanelProps) {
  const editor = given as Editor;
  const words = useWords();
  const texts = useTexts();
  const reader = useReader();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [asked, setAsked] = useState<number | null>(null);
  const [total, setTotal] = useState(0);
  const { waiting, add, patch, remove, stop, again, placeOf, putBehind } = useWaiting(editor, upload, texts.uploadFailed, onWaiting);
  const first = waiting[0];
  const selected = first ? null : selectedIn(editor);

  const take = (files: readonly File[], at: number) => {
    if (!files.length) return;
    setTotal((waiting.length ? total : 0) + files.length);
    add(files.map(file => ({ file, error: !isAccepted(file, accept) ? texts.wrongType : maxSize !== undefined && file.size > maxSize ? texts.tooBig.replace('#', `${formatNumber(maxSize / MB, reader, { maximumFractionDigits: 1 })} ${texts.megabytes}`) : null })), at);
  };
  useImperativeHandle(control, () => ({
    take: (data, at) => {
      const files = [...(data?.files ?? [])];
      if (!data || !files.length) return false;
      /* A word processor or a table sends a picture of its text beside the text. Then the text counts. */
      if (at === null && (data.getData('text/plain').trim() || new DOMParser().parseFromString(data.getData('text/html'), 'text/html').body.textContent.trim())) return false;
      take(files, at ?? editor.state.selection.to);
      return true;
    },
    open: () => (first || selected ? focusIn(root.current) : input.current?.click()),
    stop,
  }));
  /* The next thing to do is the description, whatever way the picture came. */
  const firstId = first?.id;
  useEffect(() => {
    if (firstId !== undefined) focusIn(root.current);
  }, [firstId]);
  const problem = first?.error;
  const fileName = first?.file.name;
  useEffect(() => {
    if (problem) announce(`${fileName}: ${problem}`);
  }, [problem, fileName]);

  const leave = (id: number) => {
    remove(id);
    if (waiting.length === 1) editor.commands.focus();
  };
  const insert = () => {
    if (first?.state !== 'done') return;
    if (!first.isDecoration && !first.alt.trim()) {
      setAsked(first.id);
      focusIn(root.current);
      return;
    }
    const at = Math.min(placeOf(first.id) ?? editor.state.doc.content.size, editor.state.doc.content.size);
    const { src, alt, size, place } = first;
    /* The cursor stays where people write. After a last picture there is a place to write on. */
    editor.chain().insertContentAt(at, { type: 'picture', attrs: { src, alt: alt.trim(), size, place } }, { updateSelection: false }).command(({ tr }) => {
      if (tr.doc.lastChild?.type.name === 'picture') tr.insert(tr.doc.content.size, editor.schema.nodes['paragraph']!.create());
      return true;
    }).run();
    /* Those that came with it follow it, in the order in which they were chosen. */
    let end = at;
    editor.state.doc.nodesBetween(Math.max(0, at - 1), editor.state.doc.content.size, (node, from) => {
      if (end === at && node.type.name === 'picture' && node.attrs['src'] === src) end = from + 1;
      return end === at;
    });
    putBehind(first.id, end);
    announce(words.inserted);
    leave(first.id);
  };
  const number = (value: number) => formatNumber(value, reader);

  return (
    <div ref={root} className={first || selected ? 'lz-rich-picture' : undefined} role={first || selected ? 'group' : undefined} aria-label={first || selected ? words.panel : undefined}>
      <input ref={input} type="file" hidden accept={accept} multiple aria-label={words.panel} onChange={event => {
        take([...(event.target.files ?? [])], editor.state.selection.to);
        event.target.value = '';
      }} />
      {first ? (
        <>
          {first.preview ? <img src={first.preview} alt="" /> : null}
          <div className="lz-rich-picture-facts">
            {total > 1 ? <span className="lz-wide lz-muted">{words.of.replace('#', number(total - waiting.length + 1)).replace('#', number(total))}</span> : null}
            {first.state === 'refused' ? null : <Facts alt={first.alt} isDecoration={first.isDecoration} isMissing={asked === first.id && !first.isDecoration && !first.alt.trim()} size={first.size} place={first.place} onAlt={(alt, isDecoration) => patch(first.id, { alt, isDecoration })} onLook={look => patch(first.id, look)} />}
            {first.state === 'sending' ? <div className="lz-wide"><ProgressBar label={words.sending.replace('#', first.file.name)} value={first.progress} /></div> : null}
            {first.error ? <span className="lz-wide lz-field-error"><Icon name="stop" /><span><bdi>{first.file.name}</bdi>: {first.error}</span></span> : null}
            <div className="lz-page-actions lz-wide">
              {first.state === 'refused' ? null : first.state === 'failed' ? <Button size="sm" variant="main" onClick={() => again(first)}>{words.again}</Button> : <Button size="sm" variant="main" disabled={first.state !== 'done'} onClick={insert}>{words.insert}</Button>}
              <Button size="sm" onClick={() => leave(first.id)}>{words.leave}</Button>
            </div>
          </div>
        </>
      ) : selected ? <Selected key={selected.at} editor={editor} at={selected.at} facts={selected.facts} /> : null}
    </div>
  );
}
