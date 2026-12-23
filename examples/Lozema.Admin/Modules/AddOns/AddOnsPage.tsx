/** @jsxImportSource react */
import { Badge, Button, Callout, ConfirmDialog, EmptyState, Field, FileUpload, RelativeTime, showToast, Skeleton, StatusDot, Toasts } from '@lozema/react';
import { KeyValueList } from '@lozema/react/content';
import { getCookie, resolveUrl, stringFormat, type ServiceError, type ServiceResponse } from '@serenity-is/corelib';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ask, inPage, pageData, Refusal, say } from '../Shared/page.tsx';
import { usePasswordAgain } from '../Shared/passwordAgain.tsx';

interface AddOn {
  Id: string;
  Name: string;
  About: string;
  Version: string;
  Publisher: string;
  SignedBy?: string;
  License: string;
  Homepage?: string;
  Core: string;
  Dependencies: string[];
  Rights: string[];
}
interface Waiting extends AddOn { Obstacles: string[] }
interface Installed extends AddOn { IsActive: boolean; InstalledDate: string; Problem?: string; Address?: string }
type Answer = ServiceResponse & { Installed: Installed[]; Waiting: Waiting[] };

const { IsOn: isOn, AllowsUnsigned: allowsUnsigned, LargestFile: largestFile } = pageData<{ IsOn: boolean; AllowsUnsigned: boolean; LargestFile: number }>();
const text = (key: string) => say(`Site.AddOns.${key}`);

async function send(file: File, signal: AbortSignal): Promise<void> {
  const form = new FormData();
  form.append('file', file, file.name);
  let answer: ServiceResponse & { Error?: ServiceError };
  try {
    const got = await fetch(resolveUrl('~/Services/AddOns/Upload'), { method: 'POST', body: form, signal, headers: { Accept: 'application/json', 'X-CSRF-TOKEN': String(getCookie('CSRF-TOKEN') ?? '') } });
    answer = await got.json() as typeof answer;
    if (got.ok) return;
  } catch (error) {
    if (signal.aborted) throw error;
    throw new Error(text('UploadFailed'), { cause: error });
  }
  throw new Refusal(answer.Error?.Message ?? text('UploadFailed'), answer.Error?.Code);
}

/** Everything that the manifest says, before and after the installation. */
function Facts({ addOn, more = [] }: { addOn: AddOn; more?: { label: string; value: ReactNode }[] }) {
  return (
    <>
      <KeyValueList layout="grid" items={[
        { label: text('Version'), value: <bdi className="lz-num">{addOn.Version}</bdi> },
        { label: text('Publisher'), value: <bdi>{addOn.Publisher}</bdi> },
        { label: text('SignedBy'), value: addOn.SignedBy ? <bdi>{addOn.SignedBy}</bdi> : <Badge tone="warning">{text('NotSigned')}</Badge> },
        { label: text('License'), value: <bdi>{addOn.License}</bdi> },
        { label: text('Core'), value: <span dir="ltr">{addOn.Core}</span> },
        ...addOn.Dependencies.length ? [{ label: text('Dependencies'), value: <span dir="ltr">{addOn.Dependencies.join(', ')}</span> }] : [],
        ...addOn.Homepage ? [{ label: text('Homepage'), value: <a href={addOn.Homepage} rel="noreferrer" dir="ltr">{new URL(addOn.Homepage).host}</a> }] : [],
        ...more,
      ]} />
      <div>
        <h3>{text('Rights')}</h3>
        {addOn.Rights.length ? <ul>{addOn.Rights.map(right => <li key={right}>{right}</li>)}</ul> : <p>{text('NoRights')}</p>}
      </div>
    </>
  );
}

function Card({ addOn, state, actions, children }: { addOn: AddOn; state?: ReactNode; actions: ReactNode; children: ReactNode }) {
  return (
    <section className="host-card host-fields" aria-label={addOn.Name}>
      <div className="host-record-head">
        <div><h3>{addOn.Name}</h3><p>{addOn.About}</p></div>
        <div className="host-chosen">{state}{actions}</div>
      </div>
      {children}
    </section>
  );
}

type Asked = { step: 'Install'; addOn: Waiting } | { step: 'Remove'; addOn: Installed };

function AddOns() {
  const [found, setFound] = useState<Answer | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [asked, setAsked] = useState<Asked | null>(null);
  const [isErasing, setErasing] = useState(false);
  /* Another one empties the list of sent files. */
  const [uploads, setUploads] = useState(0);
  const { withPassword, dialog } = usePasswordAgain();
  const read = useCallback(() => ask<Answer>('AddOns/List', {}).then(answer => { setFound(answer); setProblem(null); }, (error: Error) => setProblem(error.message)), []);
  useEffect(() => { void read(); }, [read]);

  const run = async (step: string, addOn: AddOn, done?: string, more = {}) => {
    await withPassword(() => ask(`AddOns/${step}`, { Id: addOn.Id, Version: addOn.Version, ...more }));
    /* The side menu comes from the server, so it changes with the page. */
    if (done) showToast(stringFormat(text(done), addOn.Name), { tone: 'success' });
    await read();
  };
  /** For a button on the page. A dialog shows the error itself. */
  const press = async (step: string, addOn: AddOn, done?: string) => {
    setBusy(addOn.Id + addOn.Version);
    try {
      await run(step, addOn, done);
    } catch (error) {
      showToast((error as Error).message, { tone: 'danger' });
    }
    setBusy(null);
  };
  const close = () => { setAsked(null); setErasing(false); };

  return (
    <>
      <header className="host-record-head"><div><h1>{text('Title')}</h1><p>{text('Help')}</p></div></header>
      {isOn ? <Callout tone="warning" title={text('Trust')}>{text(allowsUnsigned ? 'UnsignedHelp' : 'TrustHelp')}</Callout> : <Callout tone="info" title={text('SwitchedOff')} />}
      {problem ? <Callout tone="danger" title={text('ReadFailed')} announce actions={<Button size="sm" onClick={read}>{text('Again')}</Button>}>{problem}</Callout> : null}
      {found ? (
        <section className="host-fields" aria-labelledby="installed">
          <h2 id="installed">{text('Installed')}</h2>
          {found.Installed.length ? found.Installed.map(addOn => (
            <Card key={addOn.Id} addOn={addOn}
              state={addOn.Problem ? <StatusDot tone="danger">{text('Broken')}</StatusDot> : <StatusDot tone={addOn.IsActive ? 'success' : 'neutral'}>{text(addOn.IsActive ? 'On' : 'Off')}</StatusDot>}
              actions={<>
                {addOn.Address ? <a className="lz-btn" href={resolveUrl(addOn.Address)}>{text('Open')}</a> : null}
                {addOn.IsActive ? <Button busy={busy === addOn.Id + addOn.Version} onClick={() => press('TurnOff', addOn, 'TurnedOff')}>{text('TurnOff')}</Button> : <>
                  <Button variant="main" busy={busy === addOn.Id + addOn.Version} onClick={() => press('TurnOn', addOn, 'TurnedOn')}>{text('TurnOn')}</Button>
                  <Button variant="danger" onClick={() => setAsked({ step: 'Remove', addOn })}>{text('Remove')}</Button>
                </>}
              </>}>
              {addOn.Problem ? <Callout tone="danger" title={text('Broken')}>{addOn.Problem}</Callout> : null}
              <Facts addOn={addOn} more={[{ label: text('InstalledDate'), value: <RelativeTime value={addOn.InstalledDate} /> }]} />
            </Card>
          )) : <EmptyState kind="noData" title={text('None')} text={text('NoneHelp')} level={3} />}
        </section>
      ) : problem ? null : <Skeleton />}
      {found?.Waiting.length ? (
        <section className="host-fields" aria-labelledby="waiting">
          <h2 id="waiting">{text('Waiting')}</h2>
          {found.Waiting.map(addOn => (
            <Card key={`${addOn.Id} ${addOn.Version}`} addOn={addOn} actions={<>
              <Button variant="main" disabled={addOn.Obstacles.length > 0} onClick={() => setAsked({ step: 'Install', addOn })}>{text('Install')}</Button>
              <Button busy={busy === addOn.Id + addOn.Version} onClick={() => press('Discard', addOn)}>{text('Discard')}</Button>
            </>}>
              {addOn.Obstacles.length ? <Callout tone="warning" title={text('CannotInstall')}>{addOn.Obstacles.map(obstacle => <p key={obstacle}>{obstacle}</p>)}</Callout> : null}
              <Facts addOn={addOn} />
            </Card>
          ))}
        </section>
      ) : null}
      {isOn ? (
        <section className="host-card host-fields" aria-label={text('Upload')}>
          <Field label={text('Upload')} hint={text('UploadHelp')}>
            <FileUpload key={uploads} accept=".lzmod" maxSize={largestFile} upload={(file, { signal }) => withPassword(() => send(file, signal))}
              onChange={files => { if (files.length && files.every(file => file.state === 'done')) { setUploads(old => old + 1); void read(); } }} />
          </Field>
        </section>
      ) : null}
      {asked?.step === 'Install' ? (
        <ConfirmDialog open title={stringFormat(text('InstallAsk'), asked.addOn.Name)} confirmText={text('Install')} onCancel={close}
          onConfirm={async () => { await run('Install', asked.addOn, 'InstalledNow'); close(); }}>
          <p>{text('InstallHelp')}</p>
          <Facts addOn={asked.addOn} />
        </ConfirmDialog>
      ) : null}
      {asked?.step === 'Remove' ? (
        <ConfirmDialog open danger title={stringFormat(text('RemoveAsk'), asked.addOn.Name)} confirmText={text(isErasing ? 'RemoveAndErase' : 'Remove')} onCancel={close}
          onConfirm={async () => { await run('Remove', asked.addOn, 'Removed', { EraseData: isErasing }); close(); }}>
          <p>{text('RemoveHelp')}</p>
          {/* Without the component: with this page a fourth folder would use it, and every page would load all choice controls. */}
          <label className="lz-check">
            <input type="checkbox" className="lz-check-box" checked={isErasing} onChange={event => setErasing(event.target.checked)} aria-describedby="erase-help" />
            <span className="lz-check-text">{text('Erase')}<small className="lz-field-hint" id="erase-help">{text('EraseHelp')}</small></span>
          </label>
        </ConfirmDialog>
      ) : null}
      {dialog}
      <Toasts />
    </>
  );
}

createRoot(document.getElementById('add-ons')!).render(inPage(<AddOns />));
