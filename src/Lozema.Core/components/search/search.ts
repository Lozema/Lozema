/* Quick search over the whole application. It is a file of its own, which the frame loads when somebody opens it first. */
import { formatNumber, iconMarkup, iconNames, isLanguage, openModal, pieces, search, type Findable, type IconName } from '../../index';

/** What the server answers: groups in the order to show, each with its best hits first. It leaves out what the person may not open. */
export interface FoundGroup {
  /** Such as "Orders". */
  name: string;
  items: readonly FoundItem[];
}
export interface FoundItem {
  title: string;
  /** The same title in the other language. It shows when that is what matched. */
  other?: string | undefined;
  /** At the end of the line, such as a code. */
  detail?: string | undefined;
  /** Under the title, such as the place of a page. */
  where?: string | undefined;
  url: string;
  icon?: string | undefined;
}
export interface SearchOptions {
  /** Asked with `?q=`. Answers with JSON: a list of `FoundGroup`. Without it, only pages and commands are found. */
  url?: string | undefined;
}

interface Entry extends Findable {
  where?: string | undefined;
  icon?: Element | string | undefined;
  run: () => void;
}
interface Group {
  name: string;
  entries: readonly Entry[];
}

const texts = {
  ar: { title: 'البحث السريع', label: 'ابحث بالعربية أو الإنجليزية', results: 'النتائج', count: 'عدد النتائج: #', pages: 'الصفحات', commands: 'الأوامر', none: 'لا توجد نتائج', hint: 'جرّب كلمة أقصر أو رقمًا، بأي من اللغتين.', failed: 'تعذر البحث في السجلات. حاول مرة أخرى بعد قليل.', loading: 'جارٍ البحث', close: 'إغلاق' },
  en: { title: 'Quick search', label: 'Search in Arabic or English', results: 'Results', count: 'Results: #', pages: 'Pages', commands: 'Commands', none: 'No results', hint: 'Try a shorter word or a number, in either language.', failed: 'The records could not be searched. Try again in a moment.', loading: 'Searching', close: 'Close' },
};
const TYPING_MS = 200;
/** In each group while something is typed. */
const MOST = 5;

const make = <Name extends keyof HTMLElementTagNameMap>(name: Name, className = '', text = ''): HTMLElementTagNameMap[Name] => {
  const element = document.createElement(name);
  if (className) element.className = className;
  element.textContent = text;
  return element;
};
const isIcon = (name: string): name is IconName => (iconNames as readonly string[]).includes(name);

/** A real link is pressed, so that a page with unsaved changes can still ask. */
const goTo = (url: string) => {
  const link = make('a');
  link.href = url;
  if (!/^https?:$/.test(link.protocol)) return;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
};

/* Pages and commands stand on the page already, and the server wrote only those that the person may use. */
const entryOf = (element: HTMLElement, title: string, where?: string): Entry => ({
  title,
  other: element.dataset['lzOther'] ?? '',
  also: element.dataset['lzWords'] ?? '',
  where,
  icon: element.querySelector('.lz-icon') ?? undefined,
  run: () => element.click(),
});
const pagesOf = (): Entry[] => {
  let section = '';
  const found: Entry[] = [];
  for (const element of document.querySelectorAll<HTMLElement>('.lz-areas > a:has(> span), .lz-nav :is(a, h2, h3)')) {
    if (element.tagName !== 'A') section = element.textContent.trim();
    else found.push(entryOf(element, element.querySelector(':scope > span:not(.lz-badge)')?.textContent.trim() ?? '', section));
  }
  return found;
};
const commandsOf = (): Entry[] => {
  const found = new Map<string, Entry>();
  for (const element of document.querySelectorAll<HTMLElement>('[data-lz-command]')) {
    const title = element.dataset['lzCommand'] || element.textContent.trim();
    /* The same command may stand in two lists of the header. */
    if (!found.has(title)) found.set(title, entryOf(element, title));
  }
  return [...found.values()];
};

const marked = (text: string, query: string): HTMLElement => {
  const box = make('bdi');
  if (query) for (const piece of pieces(text, query)) box.append(piece.found ? make('mark', '', piece.text) : piece.text);
  else box.textContent = text;
  return box;
};

/** Opens the search over the page. Arrow keys choose, Enter opens, Escape or a press beside it closes. */
export const openSearch = ({ url }: SearchOptions = {}): void => {
  /* The shell asks for it only while nothing is open. One that the browser closed by itself may still stand here, because it says so only in a moment. */
  document.querySelector('.lz-search')?.dispatchEvent(new Event('close'));
  const { lang } = document.documentElement;
  const language = isLanguage(lang) ? lang : 'ar';
  const t = texts[language];
  const [pages, commands] = [pagesOf(), commandsOf()];

  const dialog = make('dialog', 'lz-dialog lz-search lz-arrive');
  dialog.setAttribute('aria-label', t.title);
  const box = make('div', 'lz-box');
  box.innerHTML = `<span class="lz-search-sign">${iconMarkup('search')}</span>`;
  const input = make('input', 'lz-input');
  input.type = 'text';
  input.dir = 'auto';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.placeholder = t.label;
  input.enterKeyHint = 'go';
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-label', t.label);
  input.setAttribute('aria-controls', 'lz-found');
  input.setAttribute('aria-autocomplete', 'list');
  const closer = make('button', 'lz-btn lz-btn-quiet lz-btn-icon');
  closer.type = 'button';
  closer.setAttribute('aria-label', t.close);
  closer.innerHTML = iconMarkup('x');
  box.append(input, closer);
  const list = make('div', 'lz-found');
  list.id = 'lz-found';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', t.results);
  const note = make('div', 'lz-search-note');
  const spoken = make('output', 'lz-sr');
  dialog.append(box, list, note, spoken);
  document.body.append(dialog);

  let options: { element: HTMLElement; entry: Entry }[] = [];
  let active = 0;
  let released: Promise<void> | undefined;
  let asked: AbortController | null = null;
  let timer = 0;

  const show = (index: number) => {
    active = index;
    options.forEach(({ element }, i) => {
      element.classList.toggle('lz-option-active', i === index);
      element.setAttribute('aria-selected', String(i === index));
    });
    const current = options[index]?.element;
    current?.scrollIntoView({ block: 'nearest' });
    if (current) input.setAttribute('aria-activedescendant', current.id);
    else input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-expanded', String(options.length > 0));
  };
  const optionOf = (entry: Entry, query: string) => {
    const element = make('div', 'lz-item lz-option');
    element.id = `lz-found-${options.length}`;
    element.setAttribute('role', 'option');
    if (entry.icon instanceof Element) element.append(entry.icon.cloneNode(true));
    else if (entry.icon && isIcon(entry.icon)) element.insertAdjacentHTML('beforeend', iconMarkup(entry.icon));
    else element.append(make('span', 'lz-item-space'));
    const words = make('span', 'lz-found-text');
    words.append(marked(entry.title, query));
    const title = query ? pieces(entry.title, query).some(piece => piece.found) : true;
    const under = make('span', 'lz-muted');
    if (!title && entry.other && pieces(entry.other, query).some(piece => piece.found)) under.append(marked(entry.other, query));
    if (entry.where) under.append(under.childNodes.length ? ' · ' : '', make('bdi', '', entry.where));
    if (under.childNodes.length) words.append(under);
    element.append(words);
    if (entry.detail) {
      const detail = make('span', 'lz-item-end lz-muted');
      detail.append(marked(entry.detail, query));
      element.append(detail);
    }
    options.push({ element, entry });
    return element;
  };
  type State = 'ready' | 'loading' | 'failed';
  const draw = (query: string, groups: readonly Group[], state: State) => {
    const chosen = state === 'ready' ? options[active]?.entry : undefined;
    options = [];
    list.replaceChildren(
      ...groups.filter(group => group.entries.length).map((group, i) => {
        const part = make('div');
        part.setAttribute('role', 'group');
        part.setAttribute('aria-labelledby', `lz-found-group-${i}`);
        const name = make('div', 'lz-found-group', group.name);
        name.id = `lz-found-group-${i}`;
        part.append(name, ...group.entries.map(entry => optionOf(entry, query)));
        return part;
      }),
    );
    note.replaceChildren();
    if (state === 'failed') note.append(make('span', 'lz-found-failed', t.failed));
    else if (!options.length) note.append(...(state === 'loading' ? [t.loading] : [make('strong', '', t.none), make('span', 'lz-muted', t.hint)]));
    /* What the person moved to stays chosen when the records arrive under it. */
    show(Math.max(0, options.findIndex(option => option.entry === chosen)));
    spoken.textContent = !query ? '' : state === 'failed' ? t.failed : state === 'loading' ? '' : options.length ? t.count.replace('#', formatNumber(options.length, { language })) : t.none;
  };

  const ask = async (query: string, near: Group[]) => {
    const control = new AbortController();
    asked = control;
    let found: Group[] | undefined;
    try {
      const address = new URL(url ?? '', document.baseURI);
      address.searchParams.set('q', query);
      const answer = await fetch(address, { signal: control.signal, headers: { Accept: 'application/json' } });
      if (answer.ok) found = ((await answer.json()) as FoundGroup[]).map(({ name, items }) => ({ name, entries: items.map(({ url: to, ...item }): Entry => ({ ...item, run: () => goTo(to) } as Entry)) }));
    } catch {
      /* Shown below, unless nobody waits any more. */
    }
    /* A new list would take the option away between the press and its release, and the press would do nothing. */
    await released;
    if (!control.signal.aborted) draw(query, near.concat(found ?? []), found ? 'ready' : 'failed');
  };
  const update = () => {
    const query = input.value.trim();
    clearTimeout(timer);
    asked?.abort();
    active = 0;
    options = [];
    const near = [{ name: t.pages, entries: query ? search(pages, query).slice(0, MOST) : pages }, { name: t.commands, entries: query ? search(commands, query).slice(0, MOST) : commands }];
    draw(query, near, url && query ? 'loading' : 'ready');
    if (url && query) timer = window.setTimeout(() => void ask(query, near), TYPING_MS);
  };

  const giveBack = openModal(dialog, document.activeElement);
  const close = () => {
    if (!dialog.isConnected) return;
    clearTimeout(timer);
    asked?.abort();
    giveBack();
    dialog.remove();
  };
  const run = (index: number) => {
    const entry = options[index]?.entry;
    if (!entry) return;
    close();
    entry.run();
  };
  input.addEventListener('input', update);
  input.addEventListener('keydown', event => {
    /* Enter also ends a word that is still being composed. */
    if (event.isComposing) return;
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (step && options.length) show((active + step + options.length) % options.length);
    else if (event.key === 'Enter') run(active);
    else return;
    event.preventDefault();
  });
  const at = (event: Event) => options.findIndex(({ element }) => event.target instanceof Node && element.contains(event.target));
  list.addEventListener('pointermove', event => {
    const index = at(event);
    if (index >= 0 && index !== active) show(index);
  });
  /* The focus stays in the field, where the keys are. */
  list.addEventListener('mousedown', event => {
    event.preventDefault();
    /* The click comes right after the release. A finger sends both at once. */
    released = new Promise(resolve => addEventListener('mouseup', () => setTimeout(resolve), { once: true }));
  });
  list.addEventListener('click', event => run(at(event)));
  closer.addEventListener('click', close);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('close', close);
  let isDownOutside = false;
  const isOutside = (event: MouseEvent) => {
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom);
  };
  dialog.addEventListener('pointerdown', event => {
    isDownOutside = isOutside(event);
  });
  dialog.addEventListener('click', event => {
    if (isDownOutside && isOutside(event)) close();
  });
  update();
  input.focus();
};
