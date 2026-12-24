/** @jsxImportSource react */
import { Badge, Button, Callout, Checkbox, CloseButton, Combobox, ConfirmDialog, Dialog, EmptyState, Field, MultiSelect, showToast, Skeleton, TextArea, type ComboItem } from '@lozema/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ask, momentText, Refusal } from '../Shared/page.tsx';
import { choices, text, TONES, type Approval, type Approvals, type Step } from './approvals.ts';
import { DecideDialog } from './DecideDialog.tsx';

interface Thing { subject: string; subjectId: number; title: string }

const useChoices = ({ subject, subjectId }: Thing) => {
  const [people, setPeople] = useState<ComboItem[]>();
  const [problem, setProblem] = useState<string>();
  useEffect(() => { choices('People', { Subject: subject, SubjectId: subjectId }).then(setPeople, (error: Error) => setProblem(error.message)); }, [subject, subjectId]);
  return { people, problem };
};

function AskDialog({ thing, onClose, onDone }: { thing: Thing; onClose: () => void; onDone: (answer: Approvals) => void }) {
  const { people, problem: notLoaded } = useChoices(thing);
  const [chosen, setChosen] = useState<string[]>([]);
  const [inOrder, setInOrder] = useState(false);
  const [note, setNote] = useState('');
  const [problem, setProblem] = useState<{ field?: string | undefined; message: string }>();
  const request = useRef<{ content: string; id: string }>(null);
  const send = async () => {
    if (!chosen.length) { setProblem({ field: 'UserIds', message: text('PeopleNeeded') }); return; }
    const wish = { Subject: thing.subject, SubjectId: thing.subjectId, UserIds: chosen.map(Number), InOrder: inOrder && chosen.length > 1, Note: note.trim() || null };
    const content = JSON.stringify(wish);
    /* The same for every try to send this one question. */
    if (request.current?.content !== content) request.current = { content, id: crypto.randomUUID() };
    try {
      onDone(await ask<Approvals>('Approvals/Approval/Ask', { RequestId: request.current.id, ...wish }));
      showToast(text('WasAsked'));
    } catch (error) {
      setProblem({ field: error instanceof Refusal && error.field === 'Note' ? 'Note' : 'UserIds', message: (error as Error).message });
    }
  };
  return (
    <Dialog open title={text('Ask')} dirty={chosen.length > 0 || note !== ''} onClose={onClose} onSubmit={send} footer={<><CloseButton /><Button variant="main" type="submit" disabled={!people}>{text('SendAsk')}</Button></>}>
      <div className="host-ask">
        <p className="task-about"><bdi>{thing.title}</bdi></p>
        {notLoaded ? <Callout tone="danger" title={text('NotLoaded')} announce>{notLoaded}</Callout> : !people ? <Skeleton /> : <>
          <Field label={text('AskWhom')} required error={problem?.field === 'UserIds' ? problem.message : null}><MultiSelect items={people} value={chosen} onChange={value => { setChosen(value); setProblem(undefined); }} /></Field>
          {chosen.length > 1 ? <Checkbox label={text('InOrder')} checked={inOrder} onChange={setInOrder} /> : null}
          <Field label={text('Note')} error={problem?.field === 'Note' ? problem.message : null}><TextArea dir="auto" maxLength={1000} value={note} onChange={setNote} /></Field>
        </>}
      </div>
    </Dialog>
  );
}

function PassDialog({ thing, step, onClose, onDone }: { thing: Thing; step: Step; onClose: () => void; onDone: () => void }) {
  const { people, problem: notLoaded } = useChoices(thing);
  const [person, setPerson] = useState<string | null>(null);
  const [problem, setProblem] = useState<string>();
  const pass = async () => {
    if (!person) { setProblem(text('PersonNeeded')); return; }
    try {
      await ask('Approvals/Approval/Pass', { ApprovalId: step.ApprovalId, Position: step.Position, UserId: Number(person) });
      showToast(text('Passed'));
      onDone();
    } catch (error) {
      setProblem((error as Error).message);
    }
  };
  return (
    <Dialog open size="sm" title={text('Pass')} onClose={onClose} onSubmit={pass} footer={<><CloseButton /><Button variant="main" type="submit" disabled={!people}>{text('Pass')}</Button></>}>
      <div className="host-ask">
        <p className="task-about">{text('PassHelp')}</p>
        {notLoaded ? <Callout tone="danger" title={text('NotLoaded')} announce>{notLoaded}</Callout> : people ? <Field label={text('PassTo')} required error={problem}><Combobox items={people.filter(one => one.value !== String(step.UserId))} value={person} onChange={value => { setPerson(value); setProblem(undefined); }} /></Field> : <Skeleton />}
      </div>
    </Dialog>
  );
}

function OneApproval({ approval, names, mayAsk, me, onDecide, onPass, onWithdraw }: { approval: Approval; names: Approvals['StateNames']; mayAsk: boolean; me: number; onDecide: (step: Step) => void; onPass: (step: Step) => void; onWithdraw: () => void }) {
  return (
    <li data-approval={approval.ApprovalId}>
      <div className="task-approval-head">
        <Badge tone={TONES[approval.State]}>{names[approval.State]}</Badge>
        {approval.SpentDate ? <Badge>{text('UsedUp')}</Badge> : null}
        <span className="lz-soft">{text('AskedOn', approval.UserName)} · <span className="lz-num lz-ltr">{momentText(approval.InsertDate)}</span>{approval.InOrder ? ` · ${text('OneByOne')}` : ''}</span>
        {approval.State === 'waiting' && (mayAsk || approval.UserId === me) ? <Button size="sm" onClick={onWithdraw}>{text('Withdraw')}</Button> : null}
      </div>
      {approval.Note ? <p><bdi>{approval.Note}</bdi></p> : null}
      <ol className="task-steps">
        {approval.Steps.map(step => (
          <li key={step.Position}>
            <div>
              <strong><bdi>{step.Name}</bdi></strong>
              <p className="task-facts">
                <Badge tone={TONES[step.State]}>{names[step.State]}</Badge>
                {step.PassedName ? <span>{text('PassedBy', step.PassedName)}</span> : null}
                {step.ActorName && step.ActorUserId !== step.UserId ? <span>{text('DecidedFor', step.ActorName)}</span> : null}
                {step.DecidedDate ? <span className="lz-num lz-ltr">{momentText(step.DecidedDate)}</span> : null}
              </p>
              {step.Comment ? <p><bdi>{step.Comment}</bdi></p> : null}
            </div>
            {step.MayDecide ? <Button size="sm" variant="main" onClick={() => onDecide(step)}>{text('Decide')}</Button> : null}
            {step.MayPass ? <Button size="sm" onClick={() => onPass(step)}>{text('Pass')}</Button> : null}
          </li>
        ))}
      </ol>
    </li>
  );
}

/** The approvals of one thing, the newest first. A page of any module can show it for its own kind of record. */
export function ApprovalList({ subject, subjectId, title, me, onChanged, turn }: Thing & {
  /** The signed-in person. */
  me: number;
  /** Runs after each change that is stored. */
  onChanged: () => void;
  /** Another value reads the list again. */
  turn?: number | undefined;
}) {
  const [found, setFound] = useState<Approvals>();
  const [problem, setProblem] = useState<string>();
  const [asked, setAsked] = useState<{ what: 'ask' } | { what: 'decide' | 'pass'; step: Step; note?: string | undefined } | { what: 'withdraw'; approvalId: number } | null>(null);
  const read = useCallback(() => ask<Approvals>('Approvals/Approval/List', { Subject: subject, SubjectId: subjectId }).then(answer => { setFound(answer); setProblem(undefined); }, (error: Error) => setProblem(error.message)), [subject, subjectId]);
  // oxlint-disable-next-line react/exhaustive-effect-dependencies -- another turn reads it again
  useEffect(() => { void read(); }, [read, turn]);
  if (!found) return problem ? <Callout tone="danger" title={text('NotLoaded')} actions={<Button size="sm" onClick={read}>{text('Again')}</Button>} announce>{problem}</Callout> : <Skeleton />;
  const thing = { subject, subjectId, title };
  const close = () => setAsked(null);
  const done = () => { close(); void read(); onChanged(); };
  return (
    <div className="task-part">
      {problem ? <Callout tone="danger" title={text('NotLoaded')} announce>{problem}</Callout> : null}
      {found.MayAsk ? <div><Button icon="check" onClick={() => setAsked({ what: 'ask' })}>{text('Ask')}</Button></div> : null}
      {found.Approvals.length ? <ul className="task-approvals">{found.Approvals.map(approval => <OneApproval key={approval.ApprovalId} approval={approval} names={found.StateNames} me={me} mayAsk={found.MayAsk}
        onDecide={step => setAsked({ what: 'decide', step, note: approval.Note })} onPass={step => setAsked({ what: 'pass', step })} onWithdraw={() => setAsked({ what: 'withdraw', approvalId: approval.ApprovalId })} />)}</ul>
        : <EmptyState kind="noData" level={3} title={text('None')} text={found.MayAsk ? text('NoneText') : ''} />}
      {asked?.what === 'ask' ? <AskDialog thing={thing} onClose={close} onDone={answer => { setFound(answer); close(); onChanged(); }} /> : null}
      {asked?.what === 'decide' ? <DecideDialog approvalId={asked.step.ApprovalId} position={asked.step.Position} title={title} note={asked.note} onClose={close} onDone={done} /> : null}
      {asked?.what === 'pass' ? <PassDialog thing={thing} step={asked.step} onClose={close} onDone={done} /> : null}
      <ConfirmDialog open={asked?.what === 'withdraw'} title={text('WithdrawAsk')} confirmText={text('Withdraw')} onCancel={close} onConfirm={async () => { if (asked?.what === 'withdraw') await ask('Approvals/Approval/Withdraw', { ApprovalId: asked.approvalId }); showToast(text('WasWithdrawn')); done(); }}>{text('WithdrawMeaning')}</ConfirmDialog>
    </div>
  );
}
