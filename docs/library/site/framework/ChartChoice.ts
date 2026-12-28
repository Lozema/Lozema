/* <div id="Orders"></div> */
import { chosenFilter } from '@lozema/react/chart-choice';
import { toCriteria, type FilterField } from '@lozema/react/filter-set';
import { EntityGrid, type ListRequest } from '@serenity-is/corelib';

interface Order { id: number; code: string }

/* The ids of the chart: "2026-11" and so on. Each one stands for all days of its month. */
const daysOf = (month: string): [string, string] => {
  const [year, number] = month.split('-').map(Number);
  return [`${month}-01`, `${month}-${new Date(Date.UTC(year!, number!, 0)).getUTCDate()}`];
};
const orderedOn: FilterField = { name: 'OrderDate', text: 'التاريخ' /* Date */, type: 'date' };

/** What people have chosen in the chart: `chosen` of `ChartChoice`. */
let months: readonly string[] = ['2026-11'];

/** The list of the framework below a chart. It shows the orders of the months that people chose in it. */
class OrdersGrid extends EntityGrid<Order> {
  protected override getIdProperty() { return 'id'; }
  protected override getService() { return 'Sales/Order'; }
  protected override getInitialTitle() { return 'الطلبات' /* Orders */; }
  protected override getButtons() { return []; }
  protected override createColumns() { return [{ field: 'code', name: 'الطلب' /* Order */, width: 200 }]; }

  protected override onViewSubmit() {
    if (!super.onViewSubmit()) return false;
    const filter = chosenFilter(orderedOn, months, daysOf);
    const request = this.view.params as ListRequest;
    /* Nothing chosen means no condition. */
    const criteria = filter && toCriteria(filter, [orderedOn]);
    if (criteria) request.Criteria = [...criteria];
    else delete request.Criteria;
    return true;
  }
}

export const orders = new OrdersGrid({ element: '#Orders' });
/** For `onChosen` of `ChartChoice`. */
export const choose = (chosen: readonly string[]) => {
  months = chosen;
  orders.refresh();
};
