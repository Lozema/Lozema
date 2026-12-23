import { describe, expect, test } from 'vitest';
import { contentOf, openingOf, shownIn, withView, type ViewsData } from './views.ts';

const views: ViewsData = { Views: [{ Id: 3, Name: 'كبيرة', Content: 'q=total%3E100&sort=Total+desc' }, { Id: 4, Name: 'جديدة', Content: 'status=new' }], First: 4 };

describe('saved views', () => {
  test('a view is stored as an address and comes back the same', () => {
    const shown = { address: '?q=%D9%86%D9%88%D8%B1%D8%A9&groups=Status', sort: ['Total desc', 'OrderId'] };
    expect(shownIn(contentOf(shown))).toEqual(shown);
    expect(contentOf({ address: '', sort: [] })).toBe('');
    /* The number of the view is not part of what is stored. */
    expect(contentOf({ address: '?status=new&view=9', sort: [] })).toBe('status=new');
  });
  test('an order that is no field and direction is left out', () => {
    expect(shownIn('sort=Total desc,x;y,(1)').sort).toEqual(['Total desc']);
  });
  test('the list opens with the chosen view, and a link goes before it', () => {
    expect(openingOf('', views)).toEqual({ view: 4, address: '?status=new', sort: [] });
    expect(openingOf('?status=done', views)).toEqual({ view: null, address: '?status=done', sort: [] });
    expect(openingOf('?view=3', views)).toEqual({ view: 3, address: '?q=total%3E100', sort: ['Total desc'] });
    expect(openingOf('?status=new&view=3', views)).toEqual({ view: 3, address: '?status=new', sort: ['Total desc'] });
    /* A view that is gone, or was never shared with this person. */
    expect(openingOf('?view=99', { Views: [] })).toEqual({ view: null, address: '', sort: [] });
  });
  test('the address names the open view', () => {
    expect(withView('?status=new', 3)).toBe('?status=new&view=3');
    expect(withView('', null)).toBe('');
  });
});
