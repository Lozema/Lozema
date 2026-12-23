/** @jsxImportSource react */
import { iconNames, search, type IconName } from '@lozema/core';
import { useId, useRef, useState } from 'react';
import { IconButton, PopoverButton, TextInput, useFieldLink, useReader } from '../index';
import { useRoving } from '../shared/useRoving';
import { iconName, iconWords } from './iconWords';
import { useWords } from './words';

export interface IconPickerProps {
  value: IconName | null;
  onChange: (value: IconName) => void;
  disabled?: boolean | undefined;
}

function IconList({ value, onChoose }: { value: IconName | null; onChoose: (value: IconName) => void }) {
  const words = useWords();
  const at = useReader().language === 'ar' ? 0 : 1;
  const id = useId();
  const [query, setQuery] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const roving = useRoving(list);
  const all = iconNames.map(name => ({ name, title: iconName(name, at), also: iconWords[name].join(' '), other: iconWords[name][1 - at]!, detail: name }));
  const found = query.trim() ? search(all, query) : all;
  return (
    <div className="lz-icon-picker">
      <TextInput id={id} type="search" aria-label={words.findIcon} placeholder={words.findIcon} value={query} onChange={setQuery} />
      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- the arrow keys of the buttons inside */}
      <div ref={list} {...roving} className="lz-icon-grid">
        {found.map(({ name, title }) => <IconButton key={name} icon={name} label={title} aria-pressed={name === value} onClick={() => onChoose(name)} />)}
      </div>
      <output>{found.length ? '' : words.noIcon}</output>
    </div>
  );
}

/** One icon of the Lozema set, found by its Arabic or English name. */
export function IconPicker({ value, onChange, disabled }: IconPickerProps) {
  const words = useWords();
  const at = useReader().language === 'ar' ? 0 : 1;
  const newId = useId();
  const { aria, field } = useFieldLink();
  const id = aria.id ?? newId;
  return (
    <span>
      {/* The name of the field and the chosen icon are both read out. */}
      <PopoverButton id={id} aria-labelledby={field ? `${field.labelId} ${id}` : undefined} aria-describedby={aria['aria-describedby']} icon={value ?? undefined} label={value ? iconName(value, at) : words.chooseIcon} heading={words.chooseIcon} disabled={disabled}>
        {close => <IconList value={value} onChoose={name => {
          onChange(name);
          close();
        }} />}
      </PopoverButton>
    </span>
  );
}
