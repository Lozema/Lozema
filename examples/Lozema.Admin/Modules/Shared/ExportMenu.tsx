/** @jsxImportSource react */
import { MenuButton, showToast } from '@lozema/react';
import { getCookie, resolveServiceUrl, stringFormat, type ListRequest, type ServiceResponse } from '@serenity-is/corelib';
import { useState } from 'react';
import { say, zone } from './page.tsx';

/** The name that the server gave the file. */
const fileName = (answer: Response): string => /filename="?([^";]+)/.exec(answer.headers.get('Content-Disposition') ?? '')?.[1] ?? 'export';

async function download(service: string, request: object): Promise<string> {
  const answer = await fetch(resolveServiceUrl(service), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': String(getCookie('CSRF-TOKEN') ?? '') },
    body: JSON.stringify(request),
  });
  if (!answer.ok) {
    const problem = await answer.json().catch(() => null) as ServiceResponse | null;
    throw new Error(problem?.Error?.Message ?? `${answer.status} ${answer.statusText}`);
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(await answer.blob());
  link.download = fileName(answer);
  link.click();
  /* The browser has taken the file by then. */
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  return link.download;
}

/** Downloads the list as it is now, with its search, filters and order. */
export function ExportMenu({ service, request }: { service: string; request: () => ListRequest }) {
  const [isBusy, setBusy] = useState(false);
  const save = async (Format: 'xlsx' | 'csv') => {
    setBusy(true);
    try {
      showToast(stringFormat(say('Site.Export.Done'), await download(service, { ...request(), Format, TimeZone: zone })));
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
    setBusy(false);
  };
  return <MenuButton label={say('Site.Export.Export')} icon="download" disabled={isBusy} items={[{ text: say('Site.Export.ToExcel'), onSelect: () => void save('xlsx') }, { text: say('Site.Export.ToCsv'), onSelect: () => void save('csv') }]} />;
}
