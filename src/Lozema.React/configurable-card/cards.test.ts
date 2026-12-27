import { beforeAll, expect, test, vi } from 'vitest';
import { right, wrong } from '../../../tests/cards/cards.json';
import { readCard, safeAddress } from './cards';

beforeAll(() => { vi.stubGlobal('document', { baseURI: 'https://app.example/start/' }); return () => { vi.unstubAllGlobals(); }; });

test.each(right)('$kind is read as it is', card => {
  const { version, ...rest } = card;
  expect(readCard(card)).toEqual({ card: rest });
  expect(version).toBe(1);
});
test.each(wrong)('a fault at $at', ({ at, card }) => { expect(readCard(card)).toMatchObject({ fault: at }); });

test('what nobody knows never reaches the page, and a newer card says so', () => {
  expect(readCard({ kind: 'figure', title: 'x', value: 1, onClick: 'alert(1)', dangerouslySetInnerHTML: { __html: '<b>' } })).toEqual({ card: { kind: 'figure', title: 'x', value: 1 } });
  expect(readCard({ kind: 'later', version: 2 })).toEqual({ isNewer: true });
});

test('only the web, email and phone can be links, and a page can allow less', () => {
  for (const good of ['orders/3', '/orders', '?a=1', 'https://example.com', 'mailto:a@example.com', 'tel:+966500000000']) expect(safeAddress(good), good).toBe(good);
  for (const bad of ['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', 'vbscript:x', 'file:///etc/passwd', 'blob:https://app.example/1', 'https://']) expect(safeAddress(bad), bad).toBeUndefined();
  const own = (address: URL) => address.origin === 'https://app.example' && address.pathname.startsWith('/m/one/');
  const card = { kind: 'list', title: 'x', href: '/m/one/list', items: ['/m/one/../two', '//evil.example/m/one/', String.raw`\\evil.example/m/one/`, '/m/one/5'].map(href => ({ title: 'a', href })) };
  expect(readCard(card, own)).toMatchObject({ card: { href: '/m/one/list', items: [{ href: undefined }, { href: undefined }, { href: undefined }, { href: '/m/one/5' }] } });
});
