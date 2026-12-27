/** @jsxImportSource react */
import { Badge } from '@lozema/react';
import type { Column, FormatterContext } from '@serenity-is/sleekgrid';
import { ListGrid, type ListLayout } from '@lozema/bridge/list-grid';
import { drawn, momentText, say, zone } from '../../Shared/page.tsx';
import { toRequest, type Filters, type Person } from '../people.ts';

interface Options { filters: Filters; layout?: ListLayout; onOpen: (id: number) => void; actions: (person: Person) => HTMLElement }

/** The names of the columns, also for conditions. */
export const personTitle = (field: string): string => say(field === 'IsActive' ? 'Site.People.Status' : `Db.Administration.User.${field}`);

/** There is no room for this name, so it is only read out. */
const hidden = ({ column }: FormatterContext<Person>) => drawn(<span className="lz-sr">{column?.name}</span>);

/** A press on the name opens the person. */
export class PeopleGrid extends ListGrid<Person, Filters, Options> {
  static override [Symbol.typeInfo] = this.registerClass('Lozema.Administration.PeopleGrid');

  protected override getIdProperty() { return 'UserId'; }
  protected override getService() { return 'Administration/User'; }
  protected override getInitialTitle(): string { return say('Site.People.People'); }
  protected override toRequest(filters: Filters) { return toRequest(filters, zone); }

  protected override phoneLines(): [string, string?][] { return [['DisplayName', 'IsActive'], ['Username', 'RoleNames']]; }

  protected override createColumns(): Column<Person>[] {
    const column = (field: string, width: number, minWidth: number) => ({ field, name: personTitle(field), width, minWidth, sortable: true });
    const columns: Column<Person>[] = [
      { ...column('DisplayName', 200, 120), format: ({ item }) => {
        if (!item) return '';
        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'host-open';
        open.setAttribute('aria-haspopup', 'dialog');
        open.textContent = item.DisplayName;
        open.addEventListener('click', () => this.options.onOpen(item.UserId));
        return open;
      } },
      { ...column('Username', 160, 105), format: ({ item }) => drawn(<bdi>{item?.Username}</bdi>) },
      { ...column('Email', 250, 149), format: ({ item }) => drawn(<bdi>{item?.Email}</bdi>) },
      { ...column('RoleNames', 180, 120), format: ({ item }) => drawn(<span className="host-line">{(item?.RoleNames?.split('\n') ?? []).map(role => <Badge key={role}>{role}</Badge>)}</span>) },
      { ...column('IsActive', 135, 124), format: ({ item }) => item ? drawn(<span className="host-line">{item.IsActive === 1 ? <Badge tone="success" icon="check">{say('Site.People.Active')}</Badge> : <Badge icon="stop">{say('Site.People.Off')}</Badge>}</span>) : '' },
      { ...column('HasSecondFactor', 130, 120), name: say('Site.People.TwoSteps'), toolTip: personTitle('HasSecondFactor'), format: ({ item }) => item ? say(`Site.People.${item.HasSecondFactor ? 'On' : 'NotOn'}`) : '' },
      { ...column('LastSignIn', 160, 150), format: ({ item }) => item?.LastSignIn ? drawn(<span className="lz-num lz-ltr">{momentText(item.LastSignIn)}</span>) : '' },
    ];
    /* Without a field it is not a part of the record, so a phone keeps it beside the card. */
    const actions: Column<Person> = { id: 'actions', name: say('Site.People.Actions'), nameFormat: hidden, width: 44, minWidth: 44, maxWidth: 44, sortable: false, resizable: false, cssClass: 'host-actions-cell', format: ({ item }) => item ? this.options.actions(item) : '' };
    return this.fit([...columns, actions]);
  }
}
