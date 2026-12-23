/** @jsxImportSource react */
import { iconClass, iconPaths, type IconName } from '@lozema/core';

/** A line icon. It is decoration: the text beside it, or the label of the button around it, carries the name. */
export function Icon({ name }: { name: IconName }) {
  return (
    <svg className={iconClass(name)} viewBox="0 0 24 24" aria-hidden="true">
      <path d={iconPaths[name]} />
    </svg>
  );
}
