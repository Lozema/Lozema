/** @jsxImportSource react */
import { useEffect, useRef, useState } from 'react';
import { ConditionValue } from '../advanced-choices/ConditionValue';
import { firstValue, isConditionComplete, needsValue, operatorNames, operatorsOf, type FilterCondition, type FilterField } from '../conditions/conditions';
import { Button, Field, Select, useReader } from '../index';
import { useWords } from './editorWords';

/** What stands in the panel of a `ConditionFilter`. */
export function ConditionEditor({ field, value, onDone }: { field: FilterField; value: FilterCondition | null; onDone: (value: FilterCondition | null) => void }) {
  const words = useWords();
  const { language } = useReader();
  const { type } = field;
  const operators = operatorsOf[type];
  const [condition, setCondition] = useState<FilterCondition>(value ?? { field: field.name, operator: operators[0]!, value: firstValue(type, operators[0]!) });
  const [hasProblem, setProblem] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  /* When the panel was open before this arrived, the focus waits on its close button. */
  useEffect(() => {
    const now = document.activeElement;
    if (now?.closest('[role="dialog"]')?.contains(box.current) && !box.current?.contains(now)) box.current?.querySelector<HTMLElement>('select, input')?.focus();
  }, []);
  const isComplete = isConditionComplete(condition);
  const set = (change: Partial<FilterCondition>) => setCondition({ ...condition, ...change });
  const isTurned = condition.operator === 'between' && Array.isArray(condition.value) && condition.value.every(part => part !== null);
  const apply = () => {
    if (isComplete) onDone(condition);
    else setProblem(true);
  };
  return (
    /* Not a form of its own, because it may stand inside one, such as a dialog. That one must not be sent with Enter. */
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- Enter comes from the field inside
    <div ref={box} className="lz-filter-panel" onKeyDown={event => {
      if (event.key !== 'Enter' || event.defaultPrevented || event.nativeEvent.isComposing || !(event.target instanceof HTMLInputElement)) return;
      event.preventDefault();
      apply();
    }}>
      {type === 'yesNo' ? (
        <Field label={words.value}><Select value={condition.value === false ? 'no' : 'yes'} items={[{ value: 'yes', text: words.yes }, { value: 'no', text: words.no }]} onChange={next => set({ value: next === 'yes' })} /></Field>
      ) : (
        <>
          <Field label={words.operator}>
            <Select value={condition.operator} items={operators.map(name => ({ value: name, text: operatorNames[language][name] }))} onChange={next => {
              if (!next) return;
              const [now, then] = [firstValue(type, condition.operator), firstValue(type, next)];
              const isSameKind = needsValue(next) && needsValue(condition.operator) && Array.isArray(now) === Array.isArray(then);
              set({ operator: next, value: isSameKind ? condition.value : needsValue(next) ? then : null });
            }} />
          </Field>
          {needsValue(condition.operator) ? <ConditionValue field={{ ...field, type }} condition={condition} names={words} error={hasProblem && !isComplete ? (isTurned ? words.order : words.fill) : null} onChange={next => set({ value: next })} /> : null}
        </>
      )}
      <div>
        <Button variant="main" onClick={apply}>{words.apply}</Button>
        <Button onClick={() => onDone(null)}>{words.clear}</Button>
      </div>
    </div>
  );
}
