/* A list with search, filters, sorting and pages, and a form, from the components of the application. The folder kit is not in this module: the application answers
   in its place, so nothing has to be built and nothing travels twice. The guide shows the same with TypeScript and JSX. */
import { formatDate } from './kit/@lozema/core.js';
import { RecordGrid } from './kit/@lozema/bridge/record-grid.js';
import { Button, Checkbox, EmptyState, Field, LozemaProvider, showToast, TextArea, TextInput, Toasts, useReader } from './kit/@lozema/react.js';
import { describeRule, DynamicDateRange, useDateRule } from './kit/@lozema/react/dynamic-dates.js';
import { FilterButton, FilterSet, useConditionFilters } from './kit/@lozema/react/filter-set.js';
import { fieldMessage, MessageCenter } from './kit/@lozema/react/messages.js';
import { defineStatuses, StatusMark } from './kit/@lozema/react/record-marks.js';
import { Pager } from './kit/@lozema/react/simple-table.js';
import { createRoot } from './kit/react-dom/client.js';
import { createElement as h, useEffect, useState } from './kit/react.js';

const USUAL = ['created', 'pinned'];
const FIRST = { search: '', period: null, conditions: [], shown: USUAL, sort: { column: 'created', isDown: true }, page: 1, pageSize: 25 };

function List({ call, texts, asked, onAsk, onOpen }) {
  const reader = useReader();
  /* The rule "the last 7 days" stays a rule, and the server gets its two dates of today. */
  const { from, to } = useDateRule(asked.period);
  const isPinned = asked.conditions[0]?.value ?? null;
  const [found, setFound] = useState({ rows: [], total: 0 });
  const [state, setState] = useState('busy');
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let isOld = false;
    setState('busy');
    call('find', { search: asked.search, sort: asked.sort.column, isDown: asked.sort.isDown, isPinned, from, to, page: asked.page, pageSize: asked.pageSize }).then(
      answer => { if (!isOld) { setFound(answer); setState('ready'); } },
      problem => { if (!isOld) setState(problem.message); },
    );
    /* An answer that comes after a newer question is not shown. */
    return () => { isOld = true; };
  }, [asked, isPinned, from, to, tries, call]);

  const isBusy = state === 'busy';
  const isAsked = Boolean(asked.search || asked.period || asked.conditions.length);
  const setPeriod = period => onAsk({ ...asked, period, page: 1 });
  const period = asked.period && describeRule(asked.period, reader);
  const created = {
    id: 'created', label: texts['field.created'], group: true, active: period, onRemove: () => setPeriod(null),
    control: h(FilterButton, { label: texts['field.created'], active: period },
      h(Field, { group: true, label: texts['field.created'] },
        h(DynamicDateRange, { value: asked.period, onChange: (next, isComplete) => { if (isComplete) setPeriod(next); } }))),
  };
  const pinned = useConditionFilters([{ name: 'pinned', text: texts.pinned, type: 'yesNo' }], asked.conditions, conditions => onAsk({ ...asked, conditions, page: 1 }));
  const statuses = defineStatuses([{ id: 'pinned', name: texts.pinned, tone: 'info', icon: 'pin' }]);
  return h('div', { className: 'example-announcements-all' },
    h(FilterSet, {
      filters: [created, ...pinned], shown: asked.shown, usual: USUAL, onShown: shown => onAsk({ ...asked, shown }),
      search: asked.search, placeholder: texts['search.hint'],
      onSearch: search => onAsk({ ...asked, search, page: 1 }), onClear: () => onAsk({ ...asked, search: '', period: null, conditions: [], page: 1 }),
      tools: h(Button, { variant: 'main', icon: 'plus', onClick: () => onOpen({}) }, texts.add),
    }),
    h(RecordGrid, {
      label: texts.title, rows: found.rows, busy: isBusy, empty: h(EmptyState, { kind: isAsked ? 'noResults' : 'noData', level: 2 }), error: isBusy || state === 'ready' ? undefined : state, onRetry: () => setTries(tries + 1),
      sort: asked.sort, onSort: sort => onAsk({ ...asked, sort, page: 1 }), onOpen,
      columns: [
        { id: 'title', title: texts['field.title'], cell: row => row.title, sortable: true, width: 320, minWidth: 160 },
        { id: 'pinned', title: texts['field.pinned'], cell: row => (row.isPinned ? h(StatusMark, { statuses, value: 'pinned' }) : ''), width: 120 },
        { id: 'writer', title: texts['field.writer'], cell: row => row.createdBy, sortable: true, width: 160 },
        { id: 'created', title: texts['field.created'], cell: row => formatDate(row.createdOn, reader), sortable: true, width: 140, minWidth: 120 },
      ],
    }),
    h(Pager, { page: asked.page, pageSize: asked.pageSize, total: found.total, sizes: [10, 25, 50], busy: isBusy, onChange: next => onAsk({ ...asked, ...next }) }));
}

function Editor({ call, texts, one, onDone, onClose }) {
  const [form, setForm] = useState({ title: one.title ?? '', text: one.text ?? '', pinned: one.isPinned ?? false });
  /* What the server said. A message with a field leads to it, and leaves as soon as somebody changes that field. */
  const [messages, setMessages] = useState([]);
  const [isSaving, setSaving] = useState(false);
  const change = part => {
    setForm({ ...form, ...part });
    setMessages(messages.filter(({ fieldId }) => !Object.keys(part).some(name => fieldId === `announcement-${name}`)));
  };
  const save = async event => {
    event.preventDefault();
    if (isSaving) return;
    setSaving(true);
    try {
      await call('save', { ...form, id: one.id ? String(one.id) : null });
      onDone();
    } catch (error) {
      /* The server checks every value again and names the field that is wrong. */
      setMessages([{ message: error.message, ...(error.field ? { fieldId: `announcement-${error.field}` } : {}) }]);
      setSaving(false);
    }
  };
  return h('form', { className: 'host-card host-fields', noValidate: true, onSubmit: save, 'aria-label': one.id ? texts.edit : texts.add },
    h(Field, { id: 'announcement-title', label: texts['field.title'], required: true, ...fieldMessage(messages, 'announcement-title') }, h(TextInput, { value: form.title, maxLength: 120, autoFocus: true, onChange: title => change({ title }) })),
    h(Field, { id: 'announcement-text', label: texts['field.text'], required: true, ...fieldMessage(messages, 'announcement-text') }, h(TextArea, { value: form.text, rows: 6, maxLength: 2000, onChange: text => change({ text }) })),
    h(Checkbox, { label: texts['field.pinned'], checked: form.pinned, onChange: pinned => change({ pinned }) }),
    h('div', { className: 'host-actions' },
      h(Button, { type: 'submit', variant: 'main', 'aria-disabled': isSaving || undefined }, texts.save),
      h(Button, { onClick: onClose }, texts.cancel),
      h(MessageCenter, { messages })));
}

function All(props) {
  const [asked, setAsked] = useState(FIRST);
  const [one, setOne] = useState(null);
  /* The form takes the place of the list. A dialog would be cut off in the frame of a closed module, which is only as high as its content. */
  return one
    ? h(Editor, { ...props, one, onClose: () => setOne(null), onDone: () => { setOne(null); showToast(props.texts.saved); } })
    : h(List, { ...props, asked, onAsk: setAsked, onOpen: setOne });
}

export default ({ root, call, language, digits }) => {
  const place = root.querySelector('[data-texts]');
  createRoot(place).render(h(LozemaProvider, { language, digits }, h(All, { call, texts: JSON.parse(place.dataset.texts) }), h(Toasts)));
};
