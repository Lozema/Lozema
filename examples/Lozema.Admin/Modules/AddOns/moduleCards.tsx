/** @jsxImportSource react */
import { ConfigurableCard } from '@lozema/react/configurable-card';
import { createRoot } from 'react-dom/client';
import { inPage } from '../Shared/page.tsx';

/* The cards of modules, wherever a page has a place for them. They say what they show, and this draws it, so a module needs no script. */
const parsed = (text: string): unknown => { try { return JSON.parse(text); } catch { return null; } };
const kindOf = (card: unknown) => (typeof card === 'object' && card !== null && 'kind' in card ? card.kind : null);

/* The server writes the address of each sheet with its version. Two cards of one kind, and two places of one page, take it once. */
const dressed = new Set<string>();
const dress = (kind: unknown) => {
  for (const template of document.querySelectorAll<HTMLTemplateElement>('[data-card-style]')) {
    const link = template.content.querySelector('link');
    if (!link || template.dataset['cardStyle'] !== kind || dressed.has(link.href)) continue;
    dressed.add(link.href);
    document.head.append(link.cloneNode());
  }
};

const draw = () => {
  for (const place of document.querySelectorAll<HTMLElement>('[data-module-card]')) {
    const { moduleCard = '', only } = place.dataset;
    delete place.dataset['moduleCard'];
    const card = parsed(moduleCard);
    dress(kindOf(card));
    /* A module that nobody trusts can lead to its own pages and nowhere else, as from its frame. */
    const allows = only ? ({ origin, pathname }: URL) => origin === location.origin && (pathname === only || pathname.startsWith(`${only}/`)) : undefined;
    createRoot(place).render(inPage(<ConfigurableCard card={card} allows={allows} />));
  }
};
document.addEventListener('module:parts', draw);
draw();
