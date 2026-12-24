import { getCookie, resolveServiceUrl, type ServiceResponse } from '@serenity-is/corelib';

/** The name that the server gave the file. */
const fileName = (answer: Response): string => /filename="?([^";]+)/.exec(answer.headers.get('Content-Disposition') ?? '')?.[1] ?? 'export';

/** Asks the server for a file and saves it. */
export async function download(service: string, request: object): Promise<string> {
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
