/** @jsxImportSource react */
import { formatDate } from '@lozema/core';
import { Badge, Button, Callout, CheckboxGroup, Field, NumberInput, RowActions, SaveBar, Select, showToast } from '@lozema/react';
import type { ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ask, reader } from '../../Shared/page.tsx';
import { PartProblem } from '../partProblem.tsx';
import { Facts } from '../parts.tsx';
import { text, type Holiday } from './words.ts';

const HolidayDialog = lazy(() => import('./HolidayDialog.tsx'));

interface Week { WorkDays: number[]; FirstDay: number; DayMinutes: number; Holidays: Holiday[] }
interface Answer extends Week, ServiceResponse { Version: number; MayChange: boolean }

/* 3 January 2027 is a Sunday, the day 0. */
const DAYS = [0, 1, 2, 3, 4, 5, 6].map(day => ({ value: String(day), text: new Intl.DateTimeFormat(reader.language, { weekday: 'long', timeZone: 'UTC' }).format(Date.UTC(2027, 0, 3 + day)) }));
const weekOf = ({ WorkDays, FirstDay, DayMinutes, Holidays }: Week): Week => ({ WorkDays, FirstDay, DayMinutes, Holidays });
const inOrder = (all: Holiday[]) => all.toSorted((a, b) => (a.FirstDate < b.FirstDate ? -1 : a.FirstDate > b.FirstDate ? 1 : 0));

/** The work days, hours and holidays of the company. Saved together. */
export default function WorkDaysForm() {
  const [stored, setStored] = useState<Answer>();
  const [wish, setWish] = useState<Week>();
  const [hasBadHours, setBadHours] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const [asked, setAsked] = useState<{ at: number | null } | null>(null);
  /* A new number makes the field of the hours anew, which keeps what was typed there. */
  const [round, setRound] = useState(0);
  const take = useCallback((answer: Answer) => { setStored(answer); setWish(weekOf(answer)); setBadHours(false); setProblem(undefined); setRound(count => count + 1); }, []);
  const load = useCallback(() => { ask<Answer>('Tasks/WorkDays/Retrieve', {}).then(take, (error: Error) => setProblem(error.message)); }, [take]);
  useEffect(load, [load]);
  if (!stored || !wish) return <PartProblem problem={problem} onAgain={load} />;

  const isLocked = !stored.MayChange || isBusy;
  const isDirty = hasBadHours || JSON.stringify(wish) !== JSON.stringify(weekOf(stored));
  const set = (change: Partial<Week>) => { setWish({ ...wish, ...change }); setProblem(undefined); };
  const isWrong = hasBadHours || !wish.WorkDays.length;
  const save = async () => {
    if (isWrong) return;
    setBusy(true);
    try {
      take(await ask<Answer>('Tasks/WorkDays/Save', { ...wish, Version: stored.Version }));
      showToast(text('Saved'));
    } catch (error) {
      setProblem((error as Error).message);
    }
    setBusy(false);
  };
  const dates = (one: Holiday) => [...new Set([one.FirstDate, one.LastDate])].map(day => formatDate(day.slice(0, 10), reader)).join(' – ');
  return (
    <div className="task-part">
      <p className="lz-soft">{text('About')}</p>
      {stored.MayChange ? null : <Callout tone="info" title={text('NoRight')} />}
      {problem ? <Callout tone="danger" title={problem} announce /> : null}
      <Field group label={text('WorkDays')} error={wish.WorkDays.length ? undefined : text('NeedsDay')}>
        <CheckboxGroup row items={DAYS} disabled={isLocked} value={wish.WorkDays.map(String)} onChange={days => set({ WorkDays: days.map(Number) })} />
      </Field>
      <div className="task-pair">
        <Field label={text('FirstDay')}><Select items={DAYS} disabled={isLocked} required value={String(wish.FirstDay)} onChange={day => set({ FirstDay: Number(day) })} /></Field>
        <Field label={text('Hours')} error={hasBadHours ? text('BadHours') : undefined}>
          <NumberInput key={round} min={0.5} max={24} step={0.5} decimals={2} unit={text('HoursUnit')} disabled={isLocked} value={Math.round(wish.DayMinutes / 0.6) / 100} onChange={(hours, wrong) => { setBadHours(hours === null || wrong !== null); if (hours !== null && !wrong) set({ DayMinutes: Math.round(hours * 60) }); }} />
        </Field>
      </div>
      <section className="task-part" aria-labelledby="holidays-title">
        <h2 id="holidays-title" className="task-label">{text('Holidays')}</h2>
        {wish.Holidays.length ? (
          <ul className="task-brief">{wish.Holidays.map((one, at) => {
            const name = (reader.language === 'ar' ? one.ArabicName : one.EnglishName ?? one.ArabicName)!;
            return (
              <li key={`${one.FirstDate} ${one.ArabicName} ${one.LastDate}`}>
                <div className="task-what"><bdi>{name}</bdi><Facts><span className="lz-num">{dates(one)}</span>{one.EveryYear ? <Badge>{text('EveryYear')}</Badge> : null}</Facts></div>
                {isLocked ? null : <RowActions record={name} items={[{ text: text('Edit'), icon: 'edit', onSelect: () => setAsked({ at }) }, { text: text('Remove'), icon: 'trash', danger: true, onSelect: () => set({ Holidays: wish.Holidays.filter(other => other !== one) }) }]} />}
              </li>
            );
          })}</ul>
        ) : <p className="lz-soft">{text('NoHolidays')}</p>}
        {stored.MayChange ? <div className="task-buttons"><Button icon="plus" disabled={isBusy} onClick={() => setAsked({ at: null })}>{text('Add')}</Button></div> : null}
      </section>
      <SaveBar dirty={isDirty} saving={isBusy} message={hasBadHours ? text('BadHours') : wish.WorkDays.length ? undefined : text('NeedsDay')} onSave={save} onDiscard={() => take(stored)} />
      <Suspense>{asked ? <HolidayDialog holiday={asked.at === null ? null : wish.Holidays[asked.at]!} onClose={() => setAsked(null)} onDone={one => { setAsked(null); set({ Holidays: inOrder(asked.at === null ? [...wish.Holidays, one] : wish.Holidays.map((other, at) => (at === asked.at ? one : other))) }); }} /> : null}</Suspense>
    </div>
  );
}
