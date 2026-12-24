/** @jsxImportSource react */
import { Button, CloseButton, Dialog, Field, RadioGroup, showToast, TextArea } from '@lozema/react';
import { useState } from 'react';
import { ask, Refusal } from '../Shared/page.tsx';
import { text } from './approvals.ts';

type Decision = 'approved' | 'changes' | 'rejected';

/** Approves, refuses or asks for changes. The last two need a reason. */
export function DecideDialog({ approvalId, position, title, note, onClose, onDone }: { approvalId: number; position: number; title: string; note?: string | undefined; onClose: () => void; onDone: () => void }) {
  const [decision, setDecision] = useState<Decision | null>(null);
  const [comment, setComment] = useState('');
  const [problem, setProblem] = useState<{ field: 'decision' | 'comment'; message: string }>();
  const needsReason = decision !== null && decision !== 'approved';
  const save = async () => {
    if (!decision) { setProblem({ field: 'decision', message: text('DecisionNeeded') }); return; }
    if (needsReason && !comment.trim()) { setProblem({ field: 'comment', message: text('ReasonNeeded') }); return; }
    try {
      await ask('Approvals/Approval/Decide', { ApprovalId: approvalId, Position: position, Decision: decision, Comment: comment.trim() || null });
      showToast(text('Decided'));
      onDone();
    } catch (error) {
      setProblem({ field: error instanceof Refusal && error.field === 'Comment' ? 'comment' : 'decision', message: (error as Error).message });
    }
  };
  return (
    <Dialog open title={text('DecideOn', title)} dirty={decision !== null || comment !== ''} onClose={onClose} onSubmit={save} footer={<><CloseButton /><Button variant="main" type="submit">{text('Save')}</Button></>}>
      <div className="host-ask">
        {note ? <p className="task-about"><bdi>{note}</bdi></p> : null}
        <Field group label={text('Decision')} required error={problem?.field === 'decision' ? problem.message : null}>
          <RadioGroup<Decision> value={decision} onChange={value => { setDecision(value); setProblem(undefined); }} items={[{ value: 'approved', text: text('Approve') }, { value: 'changes', text: text('Changes'), hint: text('ChangesHint') }, { value: 'rejected', text: text('Reject') }]} />
        </Field>
        <Field label={text(needsReason ? 'Reason' : 'Comment')} required={needsReason} error={problem?.field === 'comment' ? problem.message : null}>
          <TextArea dir="auto" maxLength={1000} value={comment} onChange={value => { setComment(value); setProblem(undefined); }} />
        </Field>
      </div>
    </Dialog>
  );
}
