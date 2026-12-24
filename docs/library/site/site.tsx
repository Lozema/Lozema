/** @jsxImportSource react */
import { isLanguage, startShell } from '@lozema/core';
import { createRoot } from 'react-dom/client';
import { Everything } from '../../theme-editor/Everything';
import { ThemeEditor } from '../../theme-editor/ThemeEditor';
import { Code } from './Code';
import { exampleOf } from './example-of';
import { finder } from './find';
import type { PartData } from './page-data';
import { Dashboard, type CoverageData } from './completeness/Dashboard';
import { PartPage } from './PartPage';
import { Stage } from './Stage';
import { watch } from './tried';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import './site.css';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../theme-editor/editor.css';

const dataOf = (place: Element) => {
  const data = JSON.parse(place.nextElementSibling?.textContent ?? '') as PartData;
  watch(data.name);
  return data;
};
const { lang } = document.documentElement;
const language = isLanguage(lang) ? lang : 'ar';
const place = document.querySelector('[data-part]');
if (place) createRoot(place).render(<PartPage language={language} data={dataOf(place)} />);
const stage = document.querySelector('[data-stage]');
if (stage) {
  const data = dataOf(stage);
  createRoot(stage).render(<Stage data={data} example={exampleOf(data.name)} />);
}
/* Code in a guide can be copied like that of an example. */
for (const [at, pre] of [...document.querySelectorAll<HTMLElement>('.site-guide pre')].entries()) {
  const box = document.createElement('div');
  pre.replaceWith(box);
  createRoot(box).render(<Code code={pre.textContent ?? ''} label={`${language === 'ar' ? 'شيفرة' : 'Code'} ${at + 1}`} copy={language === 'ar' ? 'نسخ الشيفرة' : 'Copy the code'} />);
}
const coverage = document.querySelector('[data-coverage]');
if (coverage) createRoot(coverage).render(<Dashboard language={language} data={JSON.parse(coverage.nextElementSibling?.textContent ?? '') as CoverageData} />);
const editor = document.querySelector('[data-theme-editor]');
if (editor) createRoot(editor).render(<ThemeEditor language={language} />);
const everything = document.querySelector('[data-everything]');
if (everything) createRoot(everything).render(<Everything />);
if (!stage && !everything) startShell({ search: finder(language, new URL('./', import.meta.url).href) });
