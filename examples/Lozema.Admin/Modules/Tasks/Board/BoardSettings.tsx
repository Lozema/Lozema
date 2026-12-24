/** @jsxImportSource react */
import { Button, CheckboxGroup, Field, SegmentedControl, Select } from '@lozema/react';
import { page } from '../client.ts';
import type { TaskGroup } from '../List/lines.ts';
import { text as listText } from '../List/listText.ts';
import { number } from '../parts.tsx';
import { DAYS, keyIn, OWN_FACTS, readLayout, type BoardLayout } from './boardLayout.ts';
import type { Division } from './boardState.ts';
import { text } from './boardText.ts';

const ALL = 'all';
/** How the cards look, which columns stand on the board, and how long finished tasks stay. It goes with the person to other devices. */
export default function BoardSettings({ layout, division, columns, onChange }: { layout: BoardLayout; division: Division; columns: readonly TaskGroup[]; onChange: (part: Partial<BoardLayout>) => void }) {
  const names: Record<string, string> = {
    number: listText('Number'), project: listText('Project'), priority: listText('Priority'), due: listText('Due'), assignee: listText('Assignee'), tags: listText('Tags'), estimate: listText('Estimate'),
    /* As words of the search they begin small. */
    ...Object.fromEntries(Object.entries(page.View!.Facts).map(([key, name]) => [key, name.charAt(0).toLocaleUpperCase('en') + name.slice(1)])),
  };
  const facts = [...OWN_FACTS, ...Object.keys(page.View!.Facts)].filter((key, at, all) => names[key] && all.indexOf(key) === at);
  const keys = columns.map(column => ({ value: keyIn(division, 'column', column.Key), text: column.Name }));
  const others = layout.hidden.filter(key => !keys.some(one => one.value === key));
  return (
    <div className="task-settings">
      <SegmentedControl label={text('CardSize')} items={[{ value: 'full', text: text('Detailed') }, { value: 'compact', text: text('Compact') }]} value={layout.compact ? 'compact' : 'full'} onChange={value => onChange({ compact: value === 'compact' })} />
      <Field label={text('OnCard')} group><CheckboxGroup items={facts.map(value => ({ value, text: names[value]! }))} value={layout.facts} onChange={next => onChange({ facts: next })} /></Field>
      {keys.length ? <Field label={text('ShownColumns')} group><CheckboxGroup items={keys} value={keys.filter(one => !layout.hidden.includes(one.value)).map(one => one.value)} onChange={shown => onChange({ hidden: [...others, ...keys.filter(one => !shown.includes(one.value)).map(one => one.value)] })} /></Field> : null}
      <Field label={text('Finished')}><Select required items={[...DAYS.map(days => ({ value: String(days), text: text('Days', number(days)) })), { value: ALL, text: text('AllFinished') }]} value={layout.days === null ? ALL : String(layout.days)} onChange={value => onChange({ days: value === ALL ? null : Number(value) })} /></Field>
      <Button size="sm" onClick={() => onChange(readLayout(undefined, Object.keys(page.View!.Facts)))}>{listText('UsualColumns')}</Button>
    </div>
  );
}
