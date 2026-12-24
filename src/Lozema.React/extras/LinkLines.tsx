/** @jsxImportSource react */
import { useId } from 'react';

export interface LinkLine {
  id: number | string;
  /** The commands of a path, `M0 20H110V60H150`, in pixels from the start of the box: in Arabic from its right side. */
  path: string;
  /** Stands out, such as the way that decides the end of a plan. */
  isStrong?: boolean | undefined;
}

/** Lines with an arrow between things on a plan. They fill the box around them. Say in words elsewhere what depends on what: nobody hears a line. */
export function LinkLines({ lines }: { lines: readonly LinkLine[] }) {
  const id = useId();
  return (
    <svg className="lz-links" aria-hidden="true">
      <defs>
        {[id, `${id}-strong`].map((one, index) => <marker key={one} id={one} className={index ? 'lz-link-strong' : undefined} viewBox="0 0 6 6" refX="6" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L6 3L0 6z" /></marker>)}
      </defs>
      {lines.map(({ id: key, path, isStrong }) => <path key={key} data-link={key} d={path} className={isStrong ? 'lz-link-strong' : undefined} markerEnd={`url(#${id}${isStrong ? '-strong' : ''})`} />)}
    </svg>
  );
}
