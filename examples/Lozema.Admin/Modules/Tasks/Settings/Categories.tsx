/** @jsxImportSource react */
import { Button, Callout, CloseButton, Dialog, EmptyState, ErrorSummary, Field, RowActions, Select, showToast, Skeleton, TextInput, type FormError } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { useEffect, useState } from 'react';
import { ask, Refusal } from '../../Shared/page.tsx';
import { nameOf } from '../client.ts';
import { text as shared } from '../parts.tsx';
import { text } from './settings.ts';

interface Category { CategoryId: number; ArabicName: string; EnglishName?: string }
type Answer = ServiceResponse & { Categories: Category[] };

function CategoryForm({ one, onSaved, onClose }: { one: Category | null; onSaved: (all: Category[]) => void; onClose: () => void }) {
  const [name, setName] = useState(one?.ArabicName ?? '');
  const [english, setEnglish] = useState(one?.EnglishName ?? '');
  const [errors, setErrors] = useState<FormError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [isBusy, setBusy] = useState(false);
  const isDirty = name !== (one?.ArabicName ?? '') || english !== (one?.EnglishName ?? '');
  const fail = (message: string, isName: boolean) => { setErrors([{ message, fieldId: isName ? 'category-name' : undefined }]); setAttempt(count => count + 1); };
  const save = async () => {
    if (!name.trim()) return fail(text('NameNeeded'), true);
    setBusy(true);
    try {
      return onSaved((await ask<Answer>('Tasks/Category/Save', { ...(one ? { CategoryId: one.CategoryId } : {}), ArabicName: name, EnglishName: english })).Categories);
    } catch (error) {
      fail((error as Error).message, error instanceof Refusal && error.field === 'ArabicName');
      setBusy(false);
    }
  };
  return (
    <Dialog open title={one ? text('EditOne', nameOf(one)) : text('NewCategory')} dirty={isDirty} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit" busy={isBusy} disabled={!isDirty}>{text('Save')}</Button></>}>
      <div className="host-fields">
        <ErrorSummary errors={errors} attempt={attempt} />
        <Field id="category-name" label={text('ArabicName')} required error={errors.find(error => error.fieldId)?.message}><TextInput lang="ar" dir="rtl" maxLength={100} value={name} onChange={setName} /></Field>
        <Field label={text('EnglishName')}><TextInput lang="en" dir="ltr" maxLength={100} value={english} onChange={setEnglish} /></Field>
      </div>
    </Dialog>
  );
}

function RemoveCategory({ one, others, onSaved, onClose }: { one: Category; others: Category[]; onSaved: (all: Category[]) => void; onClose: () => void }) {
  const [to, setTo] = useState<string | null>(null);
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const remove = async () => {
    setBusy(true);
    try {
      onSaved((await ask<Answer>('Tasks/Category/Delete', { CategoryId: one.CategoryId, ...(to ? { ReplaceId: Number(to) } : {}) })).Categories);
    } catch (error) {
      setProblem((error as Error).message);
      setBusy(false);
    }
  };
  return (
    <Dialog open title={text('DeleteCategory', nameOf(one))} onClose={onClose} onSubmit={remove} footer={<><CloseButton /><Button variant="danger" type="submit" busy={isBusy}>{text('Delete')}</Button></>}>
      <div className="host-fields">
        {problem ? <Callout tone="danger" title={text('NotSaved')} announce>{problem}</Callout> : null}
        <Field label={text('TasksGoTo')}><Select value={to} placeholder={text('WithoutCategory')} items={others.map(other => ({ value: String(other.CategoryId), text: nameOf(other) }))} onChange={setTo} /></Field>
      </div>
    </Dialog>
  );
}

/** The categories of tasks, the same for the whole company. */
export default function Categories() {
  const [all, setAll] = useState<Category[]>();
  const [problem, setProblem] = useState<string>();
  const [turn, setTurn] = useState(0);
  const [opened, setOpened] = useState<{ what: 'edit' | 'delete'; one: Category } | 'new' | null>(null);
  useEffect(() => {
    let isWanted = true;
    ask<Answer>('Tasks/Category/List', {}).then(({ Categories: found }) => { if (isWanted) { setAll(found); setProblem(undefined); } }, (error: Error) => { if (isWanted) setProblem(error.message); });
    return () => { isWanted = false; };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- a new turn asks again
  }, [turn]);
  const done = (found: Category[]) => { setAll(found); setOpened(null); showToast(text('Saved')); };
  const add = <Button icon="plus" onClick={() => setOpened('new')}>{text('NewCategory')}</Button>;
  return (
    <section aria-labelledby="setting-categories" className="setting-part">
      <header className="task-panel-head"><h2 id="setting-categories">{text('Categories')}</h2>{all?.length ? <span className="task-panel-tools">{add}</span> : null}</header>
      <p className="lz-muted">{text('CategoriesText')}</p>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce actions={<Button size="sm" onClick={() => setTurn(turn + 1)}>{shared('Reload')}</Button>}>{problem}</Callout> : null}
      {all ? all.length ? <ul className="task-list setting-list">{all.map(one => (
        <li key={one.CategoryId} data-category={one.CategoryId}>
          <strong><bdi>{nameOf(one)}</bdi></strong>
          <RowActions record={nameOf(one)} items={[{ text: text('Edit'), icon: 'edit', onSelect: () => setOpened({ what: 'edit', one }) }, 'separator', { text: text('Delete'), icon: 'trash', danger: true, onSelect: () => setOpened({ what: 'delete', one }) }]} />
        </li>
      ))}</ul> : <EmptyState kind="noData" level={3} title={text('NoCategories')} text={text('NoCategoriesText')} action={add} /> : problem ? null : <Skeleton shape="record" />}
      {opened === 'new' ? <CategoryForm one={null} onSaved={done} onClose={() => setOpened(null)} /> : opened?.what === 'edit' ? <CategoryForm one={opened.one} onSaved={done} onClose={() => setOpened(null)} /> : opened ? <RemoveCategory one={opened.one} others={all!.filter(other => other !== opened.one)} onSaved={done} onClose={() => setOpened(null)} /> : null}
    </section>
  );
}
