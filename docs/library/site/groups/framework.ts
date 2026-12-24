/* Loads the free widgets of the admin framework into the page of an example, in the order of src/Lozema.Bridge/README.md.
   The build puts the files into `framework/` beside `assets/`. An application writes <partial name="_LozemaBridge" /> instead. */
import { directionOf, type Language } from '@lozema/core';

export interface FormItem {
  name: string;
  title: string;
  editorType: unknown;
  tab?: string;
  category?: string;
  hint?: string;
  required?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  collapsible?: boolean;
  editorParams?: Record<string, unknown>;
  visibleWhen?: readonly { field: string }[];
}
interface Widget { destroy: () => void }
export interface PropertyGridWidget extends Widget { save: () => Record<string, unknown> }
interface ValidatorWidget { form: () => boolean }
/** Only what the examples use. */
export interface Framework {
  PropertyGrid: new (options: { element: HTMLElement; idPrefix: string; mode: number; value: Record<string, unknown>; items: readonly FormItem[] }) => PropertyGridWidget;
  Validator: new (form: HTMLFormElement, options: unknown) => ValidatorWidget;
  validateOptions: (options: Record<string, unknown>) => unknown;
  ComboboxEditor: new (props: unknown) => { items: readonly { id: string; text: string }[] };
  Culture: Record<string, string>;
  addLocalText: (texts: Record<string, string>) => void;
}

const base = new URL('../../framework/', location.href).href;
const scripts = ['Serenity.Assets/bootstrap/js/bootstrap.bundle.min.js', '_content/Lozema.Bridge/flatpickr.min.js', 'Serenity.SleekGrid/index.global.min.js', 'Serenity.Corelib/index.global.min.js', '_content/Lozema.Bridge/lozema-bridge.global.js'];
let loading: Promise<unknown> | undefined;

const arrive = (element: HTMLLinkElement | HTMLScriptElement) => new Promise((done, fail) => {
  element.addEventListener('load', done);
  element.addEventListener('error', () => fail(new Error(element instanceof HTMLScriptElement ? element.src : element.href)));
});
const sheet = (file: string, where: 'first' | 'last') => {
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: base + file });
  const waiting = arrive(link);
  if (where === 'first') document.head.prepend(link);
  else document.head.append(link);
  return { link, waiting };
};

/* Each script needs the one before it. */
const run = async () => {
  for (const file of scripts) {
    const script = Object.assign(document.createElement('script'), { src: base + file });
    const waiting = arrive(script);
    document.head.append(script);
    // oxlint-disable-next-line no-await-in-loop
    await waiting;
  }
};
const start = () => Promise.all([run(), ...['lozema-bridge.css', 'lozema-bridge-dates.css'].map(file => sheet(`_content/Lozema.Bridge/${file}`, 'last').waiting)]);

/** The framework, once it is there with the style sheet of this direction. */
export const loadFramework = async (language: Language): Promise<Framework> => {
  const name = `framework-${directionOf(language)}.css`;
  for (const old of document.querySelectorAll<HTMLLinkElement>('link[href*="/framework-"]')) if (!old.href.endsWith(name)) old.remove();
  const direction = document.querySelector(`link[href$="${name}"]`) ? undefined : sheet(`_content/Lozema.Bridge/${name}`, 'first').waiting;
  loading ??= start();
  await Promise.all([loading, direction]);
  return (window as unknown as { Serenity: Framework }).Serenity;
};
