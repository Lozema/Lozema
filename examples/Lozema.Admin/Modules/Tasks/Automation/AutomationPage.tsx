/** @jsxImportSource react */
import { Badge, Button, Callout, CloseButton, ConfirmDialog, Dialog, EmptyState, MenuButton, RelativeTime, showToast, Skeleton, Switch, Toasts, useAddress, type MenuEntry } from '@lozema/react';
import { resolveUrl, type ServiceResponse } from '@serenity-is/corelib';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PageActions } from '../../Shared/PageActions.tsx';
import { ask, inPage, momentText } from '../../Shared/page.tsx';
import { number } from '../parts.tsx';
import { comma, RUN_TONES, text, type Names, type Rule, type Rules, type Run } from './rules.ts';

const RuleEditor = lazy(() => import('./RuleEditor.tsx'));
/** As many as the server sends at once. */
const AT_ONCE = 50;

function History({ rule, names, onClose }: { rule: Rule; names: Names; onClose: () => void }) {
  const [runs, setRuns] = useState<Run[]>();
  const [hasMore, setMore] = useState(false);
  const [problem, setProblem] = useState<string>();
  const read = useCallback(async (before?: Run) => {
    try {
      const { Runs: found } = await ask<ServiceResponse & { Runs: Run[] }>('Tasks/Rule/Runs', { RuleId: rule.RuleId, Before: before?.RunId ?? null });
      setRuns(now => (before ? [...(now ?? []), ...found] : found));
      setMore(found.length === AT_ONCE);
      setProblem(undefined);
    } catch (error) {
      setProblem((error as Error).message);
    }
  }, [rule.RuleId]);
  // oxlint-disable-next-line react/set-state-in-effect -- the state changes after the answer
  useEffect(() => { void read(); }, [read]);
  return (
    <Dialog open title={text('HistoryOf', rule.Name)} onClose={onClose} footer={<CloseButton />}>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce>{problem}</Callout> : null}
      {runs ? runs.length ? <ol className="host-history">{runs.map(run => (
        <li key={run.RunId}>
          <p><a href={resolveUrl(`~/tasks/${run.TaskId}`)}><bdi>{run.Title}</bdi></a> <Badge tone={RUN_TONES[run.State] ?? 'neutral'}>{names.RunStates[run.State]}</Badge></p>
          <p className="lz-soft lz-num lz-ltr">{momentText(run.InsertDate)}</p>
          {run.Message ? <p><bdi>{run.Message}</bdi></p> : null}
        </li>
      ))}</ol> : <p>{text('NoRuns')}</p> : problem ? null : <Skeleton />}
      {hasMore ? <Button onClick={() => read(runs!.at(-1))}>{text('Older')}</Button> : null}
    </Dialog>
  );
}

function RulesPage() {
  const [found, setFound] = useState<Rules>();
  const [problem, setProblem] = useState<string>();
  /* The rule in the address, or "new". */
  const [open, setOpen] = useAddress('rule');
  const [looked, setLooked] = useState<Rule | null>(null);
  const [removed, setRemoved] = useState<Rule | null>(null);
  const read = useCallback(() => ask<Rules>('Tasks/Rule/List', {}).then(answer => { setFound(answer); setProblem(undefined); }, (error: Error) => setProblem(error.message)), []);
  useEffect(() => { void read(); }, [read]);
  if (!found) return problem ? <Callout tone="danger" title={text('NotLoaded')} actions={<Button size="sm" onClick={read}>{text('Again')}</Button>} announce>{problem}</Callout> : <Skeleton />;
  const { Names: names, Rules: rules } = found;
  const turn = async (rule: Rule, IsOn: boolean) => {
    try {
      await ask('Tasks/Rule/Switch', { RuleId: rule.RuleId, IsOn });
      showToast(text(IsOn ? 'TurnedOn' : 'TurnedOff'));
      await read();
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
      throw error;
    }
  };
  const add = <Button variant="main" icon="plus" onClick={() => setOpen('new')}>{text('New')}</Button>;
  const edited = open === 'new' ? null : rules.find(rule => String(rule.RuleId) === open && rule.MayEdit);
  return (
    <>
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce>{problem}</Callout> : null}
      {rules.length ? <>
        <PageActions>{add}</PageActions>
        <ul className="task-list task-rules">{rules.map(rule => {
          const items: MenuEntry[] = [
            ...(rule.MayEdit ? [{ text: text('Edit'), icon: 'edit' as const, onSelect: () => setOpen(String(rule.RuleId)) }] : []),
            { text: text('History'), icon: 'history', onSelect: () => setLooked(rule) },
            ...(rule.MayStop || rule.MayEdit ? [{ text: text('Remove'), icon: 'trash' as const, danger: true, onSelect: () => setRemoved(rule) }] : []),
          ];
          return (
            <li key={rule.RuleId} data-rule={rule.RuleId}>
              <Switch label={<span className="lz-sr">{text('SwitchOne', rule.Name)}</span>} checked={rule.IsOn} disabled={rule.IsOn ? !(rule.MayStop || rule.MayEdit) : !rule.MayEdit} onChange={on => turn(rule, on)} />
              <div className="task-what">
                <strong><bdi>{rule.Name}</bdi></strong>
                <p className="task-facts"><span>{text('WhenThen', names.Triggers[rule.Trigger] ?? rule.Trigger, rule.Actions.map(step => names.Actions[step.Kind]).join(comma))}</span></p>
                <p className="task-facts">
                  <span>{text(rule.IsOn ? 'IsOn' : 'IsOff')}</span>
                  {rule.MayEdit ? null : <span>{text('Owner', rule.OwnerName)}</span>}
                  <span>{text('RunsOfWeek', number(rule.Runs))}</span>
                  {rule.LastRunDate ? <span>{text('LastRun', names.RunStates[rule.LastRunState ?? ''] ?? '')} <RelativeTime value={rule.LastRunDate} /></span> : null}
                </p>
                {rule.StopReason ? <Callout tone="warning" title={text('Stopped', names.Stops[rule.StopReason] ?? rule.StopReason)} /> : null}
              </div>
              <MenuButton label={text('More', rule.Name)} icon="more" iconOnly variant="quiet" items={items} />
            </li>
          );
        })}</ul>
      </> : <EmptyState kind="noData" title={text('None')} text={text('NoneText')} action={add} />}
      {open === 'new' || edited ? <Suspense fallback={null}><RuleEditor key={open} rule={edited ?? null} names={names} onClose={() => setOpen(null)} onSaved={() => { setOpen(null); void read(); }} /></Suspense> : null}
      {looked ? <History rule={looked} names={names} onClose={() => setLooked(null)} /> : null}
      <ConfirmDialog open={removed !== null} danger title={text('RemoveAsk', removed?.Name ?? '')} confirmText={text('Remove')} onCancel={() => setRemoved(null)} onConfirm={async () => { await ask('Tasks/Rule/Remove', { RuleId: removed!.RuleId }); setRemoved(null); showToast(text('WasRemoved')); await read(); }}>{text('RemoveMeaning')}</ConfirmDialog>
    </>
  );
}

const place = document.getElementById('rules')!;
place.className = 'task-body';
createRoot(place).render(inPage(<><RulesPage /><Toasts /></>));
