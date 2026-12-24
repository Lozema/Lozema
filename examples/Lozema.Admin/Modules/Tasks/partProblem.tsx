/** @jsxImportSource react */
import { Button, Callout, Skeleton } from '@lozema/react';
import { text } from './parts.tsx';

/** What stands in a part of a task until its content is there, or in its place. */
export const PartProblem = ({ problem, onAgain }: { problem: string | undefined; onAgain: () => void }) =>
  problem === undefined ? <Skeleton /> : <Callout tone="danger" title={text('PartNotLoaded')} announce actions={<Button size="sm" onClick={onAgain}>{text('Reload')}</Button>}>{problem}</Callout>;
