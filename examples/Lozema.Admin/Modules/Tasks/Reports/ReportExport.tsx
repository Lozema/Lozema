/** @jsxImportSource react */
import { MenuButton, showToast } from '@lozema/react';
import { stringFormat } from '@serenity-is/corelib';
import { useState } from 'react';
import { say, zone } from '../../Shared/page.tsx';

/** Downloads the report as it is now. It has no records to choose from and always all its columns, so it asks only for the type of file. */
export function ReportExport({ request }: { request: object }) {
  const [isBusy, setBusy] = useState(false);
  const save = async (Format: 'xlsx' | 'csv') => {
    setBusy(true);
    try {
      const { download } = await import('../../Shared/download.ts');
      showToast(stringFormat(say('Site.Export.Done'), await download('Tasks/Report/Export', { ...request, Format, TimeZone: zone })));
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
    setBusy(false);
  };
  return <MenuButton label={say('Site.Export.Export')} icon="download" disabled={isBusy} items={[{ text: say('Site.TaskReportPage.ToExcel'), onSelect: () => void save('xlsx') }, { text: say('Site.TaskReportPage.ToCsv'), onSelect: () => void save('csv') }]} />;
}
