/** @jsxImportSource react */
import { search } from '@lozema/core';
import { Button, Toasts } from '@lozema/react';
import { RecordPicker } from '@lozema/react/record-picker';
import { useState } from 'react';
import type { Example } from './main';

type Words = Parameters<Example>[0];
const wait = (ms: number) => new Promise(done => setTimeout(done, ms));
const first = [['سارة', 'Sara'], ['خالد', 'Khaled'], ['منى', 'Mona'], ['عمر', 'Omar'], ['ليلى', 'Layla'], ['يوسف', 'Yousef'], ['هدى', 'Huda']] as const;
const last = [['الأحمد', 'Alahmad'], ['العلي', 'Alali'], ['الحربي', 'Alharbi'], ['منصور', 'Mansour'], ['الشامي', 'Alshami']] as const;

/* Stands for the server: 35 people. */
interface Person { id: string; name: string; other: string; email: string; orders: number }
const email = (person: Person) => <bdi>{person.email}</bdi>;
const orders = (person: Person) => <bdi className="lz-num">{person.orders}</bdi>;
function People({ t, isOpenFirst, multiple = true }: { t: Words; isOpenFirst?: boolean; multiple?: boolean }) {
  const [isOpen, setOpen] = useState(isOpenFirst ?? false);
  const [chosen, setChosen] = useState('');
  const [failures, setFailures] = useState(0);
  const people: Person[] = Array.from({ length: 35 }, (_, i) => ({ id: String(i + 1), name: `${t(first[i % 7]![0], first[i % 7]![1])} ${t(last[i % 5]![0], last[i % 5]![1])}`, other: `${first[i % 7]![1]} ${last[i % 5]![1]}`, email: `user${i + 1}@example.com`, orders: (i * 37) % 90 }));
  const title = multiple ? t('اختيار أشخاص للدور', 'Choose people for the role') : t('اختيار المسؤول', 'Choose the owner');
  return (
    <>
      <h1>{t('الأدوار', 'Roles')}</h1>
      <Button icon="plus" onClick={() => setOpen(true)}>{title}</Button>
      <RecordPicker
        open={isOpen}
        title={title}
        multiple={multiple}
        placeholder={t('الاسم أو البريد', 'Name or email')}
        columns={[
          { id: 'name', title: t('الاسم', 'Name'), show: person => person.name },
          { id: 'email', title: t('البريد', 'Email'), show: email },
          { id: 'orders', title: t('الطلبات', 'Orders'), atEnd: true, show: orders },
        ]}
        onLoad={async ({ search: text, skip, take }) => {
          await wait(30);
          if (text === 'offline' && !failures) {
            setFailures(1);
            throw new Error('offline');
          }
          const found = text && text !== 'offline' ? search(people.map(person => ({ person, title: person.name, other: person.other, detail: person.email })), text).map(one => one.person) : people;
          return { records: found.slice(skip, skip + take), total: found.length };
        }}
        keyOf={person => person.id}
        nameOf={person => person.name}
        blocked={person => (person.id === '2' ? t('في هذا الدور من قبل', 'Already in this role') : undefined)}
        chosen={isOpenFirst ? people.slice(2, 4) : undefined}
        onChoose={list => {
          setChosen(list.map(person => person.id).join(' '));
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
      />
      <output data-chosen={chosen} />
      <Toasts />
    </>
  );
}
export const recordPicker: Example = t => <People t={t} />;
export const recordPickerOne: Example = t => <People t={t} multiple={false} />;
export const recordPickerOpen: Example = t => <People t={t} isOpenFirst />;
