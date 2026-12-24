/** @jsxImportSource react */
import { MenuButton, showToast } from '@lozema/react';
import { stringFormat, type ListRequest } from '@serenity-is/corelib';
import { useState } from 'react';
import { say, zone } from './page.tsx';

/** Downloads the list as it is now, with its search, filters and order. */
export function ExportMenu({ service, request }: { service: string; request: () => ListRequest }) {
  const [isBusy, setBusy] = useState(false);
  const save = async (Format: 'xlsx' | 'csv') => {
    setBusy(true);
    try {
      /* Most readers of a list never ask for a file. */
      const { download } = await import('./download.ts');
      showToast(stringFormat(say('Site.Export.Done'), await download(service, { ...request(), Format, TimeZone: zone })));
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
    setBusy(false);
  };
  return <MenuButton label={say('Site.Export.Export')} icon="download" disabled={isBusy} items={[{ text: say('Site.Export.ToExcel'), onSelect: () => void save('xlsx') }, { text: say('Site.Export.ToCsv'), onSelect: () => void save('csv') }]} />;
}
