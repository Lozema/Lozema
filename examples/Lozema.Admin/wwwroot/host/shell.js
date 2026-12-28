/* Starts the header and the side menu, and keeps what a person chooses there with the account. */
import { formatAgo, showUnread, startShell } from '../_content/Lozema/lozema-core.js';

const cookie = name => document.cookie.split('; ').find(part => part.startsWith(`${name}=`))?.slice(name.length + 1);
/* The address of this file ends with /host/shell.js, also when the application runs under a path. */
const send = (service, request) => fetch(new URL(`../Services/${service}`, import.meta.url), {
  method: 'POST',
  /* The person may open the next page at once. */
  keepalive: true,
  headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': decodeURIComponent(cookie('CSRF-TOKEN') ?? '') },
  body: JSON.stringify(request),
}).then(answer => answer.ok, () => false);
/* One after the other, so that the last choice is the one that stays. */
let last = Promise.resolve();
const save = choices => {
  last = last.then(() => send('Settings/Preference/Update', { Choices: choices })).then(ok => {
    if (!ok) console.error('The choice was not saved.');
    document.dispatchEvent(new CustomEvent('host:saved', { detail: { ok, names: Object.keys(choices) } }));
  });
};

/* The account decides, not what another person chose in this browser before. */
const { themeChoice } = document.body.dataset;
if (cookie('lozema-theme') !== themeChoice) document.cookie = `lozema-theme=${themeChoice}; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;

/* High contrast and "dark with the device" stand before a theme. Whoever chooses one of them has not chosen the theme behind it, so it is
   not stored, and the person keeps following the default. On the page "Appearance" each choice is saved alone. */
document.addEventListener('lozema:theme', ({ detail }) => {
  const choices = { Theme: detail.theme, DarkWithDevice: detail.device === true, HighContrast: detail.contrast === true };
  const { choosing } = document.body.dataset;
  if (choosing) return save({ [choosing]: choices[choosing] });
  if (detail.device || detail.contrast) delete choices.Theme;
  return save(choices);
});
document.addEventListener('lozema:side', ({ detail }) => save({ MenuCollapsed: detail === 'closed' }));
/* A page that offers a choice of its own, such as the appearance page. */
document.addEventListener('host:choose', ({ detail }) => save(detail));

/* ---------- notices ---------- */
document.addEventListener('lozema:notice', ({ detail }) => send('Notices/Notice/Read', { NoticeId: Number(detail) }));
document.addEventListener('lozema:notices', () => send('Notices/Notice/Read', {}));
const reader = { language: document.documentElement.lang, digits: document.documentElement.dataset.digits };
const showTimes = place => { for (const time of place.querySelectorAll('time[data-ago]')) time.textContent = formatAgo(new Date(time.dateTime), new Date(), reader); };
showTimes(document);
const bell = document.getElementById('shell-notices');
/* The list has groups and buttons, so it is a script of its own, with its style. Nobody waits for them before the first press. */
let panel;
const loadPanel = () => {
  const style = document.createElement('link');
  const styled = new Promise(done => { for (const end of ['load', 'error']) style.addEventListener(end, done); });
  style.rel = 'stylesheet';
  style.href = bell.dataset.style;
  document.head.append(style);
  return Promise.all([import('../pages/notices/noticePanel.js'), styled]).then(([{ noticePanel }]) => noticePanel({ place: bell.querySelector('[data-list]'), services: new URL('../Services/', import.meta.url), pages: new URL('../', import.meta.url), token: () => decodeURIComponent(cookie('CSRF-TOKEN') ?? ''), showUnread }));
};
bell?.addEventListener('toggle', async ({ newState }) => {
  if (newState !== 'open') return;
  const [list, wait] = [bell.querySelector('[data-list]'), bell.querySelector('[data-wait]')];
  try {
    panel ??= loadPanel();
    await (await panel)();
    list.hidden = false;
    wait.hidden = true;
  } catch {
    panel = undefined;
    list.hidden = true;
    wait.hidden = false;
    wait.textContent = bell.dataset.failed;
  }
});

/* ---------- a new task ---------- */
const newTask = document.querySelector('[data-task-new]');
/* A page asks for it with what is known already, such as the day or the project. */
const failed = document.querySelector('[data-task-failed]');
let failedUntil;
const hideFailed = () => { clearTimeout(failedUntil); failed.hidePopover(); };
/* Without a connection the form cannot come, and a button that does nothing says nothing. The words are already on the page. */
const showFailed = () => {
  const words = document.createElement('span');
  words.textContent = failed.dataset.taskFailed;
  const box = document.createElement('p');
  box.className = 'lz-toast lz-toast-danger';
  box.append(words);
  failed.showPopover();
  failed.replaceChildren(box);
  failedUntil = setTimeout(hideFailed, 10_000);
};
const askTask = async from => {
  hideFailed();
  /* Not disabled: that would take the focus away, and the form could not give it back. */
  newTask.ariaBusy = 'true';
  try {
    const { openQuickTask } = await import('../pages/quick/quickTask.js');
    await openQuickTask({ services: new URL('../Services/', import.meta.url), pages: new URL('../', import.meta.url), token: () => decodeURIComponent(cookie('CSRF-TOKEN') ?? ''), from });
  } catch {
    showFailed();
  } finally {
    newTask.ariaBusy = null;
  }
};
if (newTask) {
  newTask.addEventListener('click', () => askTask({}));
  document.addEventListener('tasks:new', ({ detail }) => askTask(detail ?? {}));
  /* By the place of the key, because an Arabic keyboard writes another letter there. */
  document.addEventListener('keydown', event => {
    if (event.code !== 'KeyN' || !event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat || event.defaultPrevented) return;
    event.preventDefault();
    if (!document.querySelector('dialog[open]')) askTask({});
  });
}

/* ---------- the end of the session ---------- */
const session = new URL('../account/session', import.meta.url);
/* How many seconds before the end people are told. */
const WARN_BEFORE = 120;
const later = seconds => setTimeout(watchSession, seconds * 1000);
/* Asking does not count as use, so the server can be asked at any time. */
async function watchSession() {
  try {
    const { secondsLeft } = await (await fetch(session)).json();
    if (secondsLeft > WARN_BEFORE) return later(secondsLeft - WARN_BEFORE + 1);
    const { showSessionNotice } = await import('../pages/session/sessionNotice.js');
    return showSessionNotice({ session, secondsLeft, warnBefore: WARN_BEFORE, token: () => decodeURIComponent(cookie('CSRF-TOKEN') ?? ''), onLonger: () => later(1) });
  } catch {
    /* No connection. */
    return later(60);
  }
}
/* The shortest session has 15 minutes, and opening this page was use. */
later(300);
startShell();
