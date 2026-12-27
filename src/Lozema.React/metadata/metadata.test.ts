import { afterEach, expect, test, vi } from 'vitest';
import { loadForm, loadList, loadNames, MetadataError } from './metadata';

afterEach(() => { vi.unstubAllGlobals(); });
const answer = (given: Response) => { const asked = vi.fn<(address: string) => Promise<Response>>(() => Promise.resolve(given)); vi.stubGlobal('fetch', asked); return asked; };

test('a form, a list and the names have an address each, below that of the application', async () => {
  const asked = answer(Response.json({ version: 1, key: 'Shop.Product', fields: [] }));
  expect((await loadForm('Shop.Product')).key).toBe('Shop.Product');
  answer(Response.json({ version: 1, forms: [], lists: [] }));
  expect((await loadNames()).forms).toEqual([]);
  const own = answer(Response.json({ version: 1, key: 'a/b', fields: [] }));
  await loadList('a/b', { address: '/shop/api/metadata/v1' });
  expect([asked.mock.calls[0]![0], own.mock.calls[0]![0]]).toEqual(['/api/metadata/v1/forms/Shop.Product', '/shop/api/metadata/v1/lists/a%2Fb']);
});

test.each([[401, 'signedOut'], [404, 'notFound'], [403, 'failed'], [500, 'failed']] as const)('an answer %i is said as %s', async (status, fault) => {
  answer(new Response(null, { status }));
  const error = await loadForm('Shop.Product').catch((one: unknown) => one);
  expect(error).toBeInstanceOf(MetadataError);
  expect(error).toMatchObject({ fault });
});

test('a way to the page for signing in is no description', async () => {
  answer({ type: 'opaqueredirect', status: 0, ok: false } as Response);
  await expect(loadForm('Shop.Product')).rejects.toMatchObject({ fault: 'signedOut' });
});
