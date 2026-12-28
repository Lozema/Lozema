/** @jsxImportSource react */
import { Skeleton } from '@lozema/react';

export const Waiting = () => <div aria-busy="true" className="task-loading">{[1, 2, 3, 4, 5].map(one => <Skeleton key={one} />)}</div>;
