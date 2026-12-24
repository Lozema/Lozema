/** @jsxImportSource react */
import { Callout, Field, RadioGroup, showToast } from '@lozema/react';
import { stringFormat, type ServiceResponse } from '@serenity-is/corelib';
import { useCallback, useEffect, useState } from 'react';
import { ask, say } from '../../Shared/page.tsx';
import { PartProblem } from '../partProblem.tsx';

const text = (key: string, ...values: string[]) => stringFormat(say(`Site.SubtaskRule.${key}`), ...values);
const NAMES: Record<string, string> = { allow: 'Allow', warn: 'Warn', refuse: 'Refuse' };
interface Rule extends ServiceResponse { WhenOpen: string; Own?: string | null; MayChange: boolean }

/** What happens when somebody completes a task before its subtasks: for one project, or without one for the company. Stored at once. */
export default function SubtaskRule({ projectId }: { projectId?: number }) {
  const [rule, setRule] = useState<Rule>();
  const [problem, setProblem] = useState<string>();
  const [isBusy, setBusy] = useState(false);
  const load = useCallback(() => {
    ask<Rule>('Tasks/Subtask/Rule', { ProjectId: projectId }).then(answer => { setRule(answer); setProblem(undefined); }, (error: Error) => setProblem(error.message));
  }, [projectId]);
  useEffect(load, [load]);
  if (!rule) return <PartProblem problem={problem} onAgain={load} />;
  const isProject = projectId !== undefined;
  const change = async (value: string) => {
    setBusy(true);
    try {
      setRule(await ask<Rule>('Tasks/Subtask/SaveRule', { ProjectId: projectId, WhenOpen: value === 'company' ? null : value }));
      setProblem(undefined);
      showToast(text('Saved'));
    } catch (error) {
      setProblem((error as Error).message);
    }
    setBusy(false);
  };
  /* Which rule the company has is known here only while the project follows it. */
  const company = { value: 'company', text: text('Company'), ...(rule.Own ? {} : { hint: text('CompanyNow', text(NAMES[rule.WhenOpen]!)) }) };
  return (
    <div className="task-part">
      {rule.MayChange ? null : <Callout tone="info" title={text('NoRight')} />}
      {problem ? <Callout tone="danger" title={problem} announce /> : null}
      <Field group label={text('Question')}>
        <RadioGroup disabled={!rule.MayChange || isBusy} value={rule.Own ?? (isProject ? 'company' : rule.WhenOpen)} onChange={change} items={[...(isProject ? [company] : []), ...Object.entries(NAMES).map(([value, name]) => ({ value, text: text(name), hint: text(`${name}Hint`) }))]} />
      </Field>
    </div>
  );
}
