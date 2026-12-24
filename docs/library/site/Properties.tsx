/** @jsxImportSource react */
import type { PartData, Property } from './page-data';

/** `words` between back quotes are code. */
const withCode = (text: string) => text.split('`').map((piece, index) => (index % 2 ? <code key={index} className="lz-ltr">{piece}</code> : piece));

/** Every property with its type, taken from the code of the component. */
export function Properties({ data, t }: { data: PartData; t: (ar: string, en: string) => string }) {
  const [events, props] = [data.properties.filter(one => one.kind === 'event'), data.properties.filter(one => one.kind !== 'event')];
  const table = (title: string, rows: Property[], hasInitial: boolean) =>
    rows.length ? (
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a box that scrolls must be reachable with the keyboard
      <section className="lib-scroll" tabIndex={0} aria-label={title}>
        <table className="site-table">
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">{t('الاسم', 'Name')}</th>
              <th scope="col">{t('النوع', 'Type')}</th>
              {hasInitial ? <th scope="col">{t('بدونها', 'Without it')}</th> : null}
              <th scope="col">{t('الشرح', 'What it is for')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(one => (
              <tr key={one.name} id={`prop-${one.name}`}>
                <th scope="row"><code className="lz-ltr">{one.name}</code>{one.required ? <span className="lz-muted lz-small"> {t('مطلوبة', 'required')}</span> : null}</th>
                <td><code className="lz-ltr">{one.kind === 'choice' && one.values!.length < 9 ? one.values!.map(value => (typeof value === 'string' ? `'${value}'` : value)).join(' | ') : one.type}</code></td>
                {hasInitial ? <td>{one.initial === undefined ? '' : <code className="lz-ltr">{one.initial}</code>}</td> : null}
                <td>{withCode(one.words)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    ) : null;
  return (
    <>
      {table(t('الخصائص', 'Properties'), props, props.some(one => one.initial !== undefined))}
      {table(t('الأحداث', 'Events'), events, false)}
      {data.properties.length ? null : <p>{t('ليس له خصائص.', 'It has no properties.')}</p>}
      {data.html ? <p className="lz-muted">{t('ويقبل أيضًا خصائص عنصر HTML نفسه، مثل', 'It also takes the attributes of its HTML element, such as')} <code className="lz-ltr">id</code> {t('و', 'and')} <code className="lz-ltr">aria-describedby</code>.</p> : null}
    </>
  );
}
