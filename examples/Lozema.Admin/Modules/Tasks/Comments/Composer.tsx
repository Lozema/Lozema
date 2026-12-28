/** @jsxImportSource react */
import { Button, Field, showToast, Skeleton, Switch, type ComboItem } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ask } from '../../Shared/page.tsx';
import { page, type Person } from '../client.ts';
import { FileField } from '../Files/FileField.tsx';
import { Mention } from './Mention.tsx';
import { namedIn, noDraft, readDraft, text, writeDraft, type Comment, type Draft, type OneComment } from './comment.ts';

/* The same file as the description of the task uses, loaded when somebody writes. */
const Editor = lazy(async () => ({ default: (await import('../Page/DescriptionEditor.tsx')).DescriptionEditor }));

interface ComposerProps {
  taskId: number;
  /** The comment that is answered. */
  answers?: Comment | undefined;
  /** The comment that is changed. */
  changes?: Comment | undefined;
  mayWriteInternal: boolean;
  onDone: (answer: OneComment) => void;
  onCancel?: (() => void) | undefined;
}

/** Writes a comment, an answer, or changes one. What is typed stays in this window until it is sent. */
export default function Composer({ taskId, answers, changes, mayWriteInternal, onDone, onCancel }: ComposerProps) {
  const key = `task-comment:${page.Me}:${taskId}:${changes ? `edit-${changes.CommentId}-${changes.Version}` : answers?.CommentId ?? 'new'}`;
  const [draft, setDraft] = useState<Draft>(() => { const kept = readDraft(key); return kept.html || !changes ? kept : { ...kept, html: changes.Html ?? '' }; });
  const latest = useRef(draft);
  const keep = (next: Draft) => { latest.current = next; setDraft(next); };
  const [people, setPeople] = useState<ComboItem[]>([]);
  const [files, setFiles] = useState<{ ids: number[]; isSending: boolean }>();
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const [edition, setEdition] = useState(0);
  /* The same for every try to send this one comment, and another as soon as something in it changes. */
  const request = useRef<{ content: string; id: string }>(null);
  const isInternal = answers?.IsInternal ?? changes?.IsInternal ?? draft.isInternal;
  useEffect(() => {
    let isHere = true;
    ask<ServiceResponse & { People: Person[] }>('Tasks/Comment/People', { TaskId: taskId, IsInternal: isInternal }).then(
      answer => {
        if (!isHere) return;
        setPeople(answer.People.map(one => ({ value: String(one.UserId), text: one.Name })));
        /* Those who were named before and are still in the text stay named. */
        if (!changes) return;
        latest.current = { ...latest.current, people: [...latest.current.people, ...answer.People.filter(one => changes.Mentions.includes(one.UserId)).map(one => ({ id: one.UserId, name: one.Name }))] };
        setDraft(latest.current);
      }, () => { /* Writing goes on without the list. */ });
    return () => { isHere = false; };
  }, [taskId, isInternal, changes]);

  /* Written down at once and not when the page is drawn again, so a page that closes right after a letter loses nothing. */
  const change = (part: Partial<Draft>) => {
    setProblem(undefined);
    const next = { ...latest.current, ...part };
    writeDraft(key, next.html === (changes?.Html ?? '') ? null : next);
    keep(next);
  };
  const sendIt = async () => {
    if (isBusy) return;
    if (files?.isSending) { setProblem(text('WaitForFiles')); return; }
    if (!draft.html && !files?.ids.length && !changes?.Files.length) { setProblem(text('Empty')); return; }
    setBusy(true);
    try {
      const Mentions = namedIn(draft);
      if (changes) onDone(await ask<OneComment>('Tasks/Comment/Edit', { CommentId: changes.CommentId, Version: changes.Version, Html: draft.html, Mentions }));
      else {
        const wish = { Html: draft.html, ParentId: answers?.CommentId, Mentions, IsInternal: isInternal, FileIds: files?.ids ?? [] };
        const content = JSON.stringify(wish);
        if (request.current?.content !== content) request.current = { content, id: crypto.randomUUID() };
        onDone(await ask<OneComment>('Tasks/Comment/Add', { RequestId: request.current.id, TaskId: taskId, Comment: wish }));
      }
      writeDraft(key, null);
      keep(noDraft);
      setFiles(undefined);
      setEdition(count => count + 1);
      showToast(text(changes ? 'Changed' : 'Sent'));
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    event.stopPropagation();
    void sendIt();
  };
  const name = changes ? text('Change') : answers ? text('AnswerTo', answers.UserName) : text('Write');
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- only the shortcut for sending, from the text inside
    <div className="task-composer" data-internal={isInternal || undefined} onKeyDownCapture={onKeyDown}>
      <Field label={name} hint={text('WriteHint')} error={problem}>
        <Suspense fallback={<Skeleton shape="record" />}>
          <Editor key={edition} value={draft.html} onChange={html => change({ html })} renderHelper={props => <Mention {...props} label={text('People')} people={people} onMention={person => change({ people: [...draft.people, { id: Number(person.value), name: person.text }] })} />} />
        </Suspense>
      </Field>
      {files ? <FileField key={edition} taskId={taskId} isDraft onChange={(sent, isSending) => { setFiles({ ids: sent.map(file => file.FileId), isSending }); setProblem(undefined); }} /> : null}
      <div className="task-composer-ends">
        <Button variant="main" icon="send" busy={isBusy} aria-keyshortcuts="Control+Enter Meta+Enter" onClick={sendIt}>{text(changes ? 'Save' : 'Send')}</Button>
        {onCancel ? <Button onClick={() => { writeDraft(key, null); onCancel(); }}>{text('Cancel')}</Button> : null}
        {!changes && !files ? <Button variant="quiet" icon="file" onClick={() => setFiles({ ids: [], isSending: false })}>{text('Attach')}</Button> : null}
        {mayWriteInternal && !answers && !changes ? <Switch label={text('AsInternal')} checked={draft.isInternal} onChange={on => change({ isInternal: on })} /> : null}
      </div>
    </div>
  );
}
