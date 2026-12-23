/** @jsxImportSource react */
import { Badge } from '@lozema/react';
import type { Column } from '@serenity-is/sleekgrid';
import { FilteredGrid } from '../../Shared/FilteredGrid.ts';
import { drawn, momentText, say } from '../../Shared/page.tsx';
import { toRequest, type Filters, type Person } from '../people.ts';

interface Options { filters: Filters; onOpen: (id: number) => void }

/** A press on the name opens the person. */
export class PeopleGrid extends FilteredGrid<Person, Filters, Options> {
  static override [Symbol.typeInfo] = this.registerClass('Lozema.Administration.PeopleGrid');

  protected override getIdProperty() { return 'UserId'; }
  protected override getService() { return 'Administration/User'; }
  protected override getInitialTitle(): string { return say('Site.People.People'); }
  protected override toRequest(filters: Filters) { return toRequest(filters); }

  protected override phoneLines(): [string, string?][] { return [['DisplayName', 'IsActive'], ['Username', 'RoleNames']]; }

  protected override createColumns(): Column<Person>[] {
    const title = (field: string) => say(`Db.Administration.User.${field}`);
    const columns: Column<Person>[] = [
      { field: 'DisplayName', name: title('DisplayName'), width: 200, format: ({ item }) => {
        if (!item) return '';
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'host-open';
        open.setAttribute('aria-haspopup', 'dialog');
        open.textContent = item.DisplayName;
        open.addEventListener('click', () => this.options.onOpen(item.UserId));
        return open;
      } },
      { field: 'Username', name: title('Username'), width: 160, format: ({ item }) => drawn(<span dir="ltr">{item?.Username}</span>) },
      { field: 'Email', name: title('Email'), width: 250, format: ({ item }) => drawn(<span dir="ltr">{item?.Email}</span>) },
      { field: 'RoleNames', name: title('RoleNames'), width: 180, format: ({ item }) => drawn(<span className="host-line">{(item?.RoleNames?.split('\n') ?? []).map(role => <Badge key={role}>{role}</Badge>)}</span>) },
      { field: 'IsActive', name: say('Site.People.Status'), width: 135, format: ({ item }) => item ? drawn(<span className="host-line">{item.IsActive === 1 ? <Badge tone="success" icon="check">{say('Site.People.Active')}</Badge> : <Badge icon="stop">{say('Site.People.Off')}</Badge>}</span>) : '' },
      { field: 'HasSecondFactor', name: title('HasSecondFactor'), width: 130, format: ({ item }) => item ? say(`Site.People.${item.HasSecondFactor ? 'On' : 'NotOn'}`) : '' },
      { field: 'LastSignIn', name: title('LastSignIn'), width: 160, format: ({ item }) => item?.LastSignIn ? drawn(<span className="lz-num lz-ltr">{momentText(item.LastSignIn)}</span>) : '' },
    ];
    return this.fit(columns.map(column => ({ ...column, sortable: true })));
  }
}
