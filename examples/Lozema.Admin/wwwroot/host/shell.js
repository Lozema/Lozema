/* Starts the header and the side menu, and keeps what a person chooses there with the account. */
import { startShell } from '../_content/Lozema/lozema-core.js';

const cookie = name => document.cookie.split('; ').find(part => part.startsWith(`${name}=`))?.slice(name.length + 1);
/* The address of this file ends with /host/shell.js, also when the application runs under a path. */
const service = new URL('../Services/Settings/Preference/Update', import.meta.url);
const send = Choices => fetch(service, {
  method: 'POST',
  /* The person may open the next page at once. */
  keepalive: true,
  headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': decodeURIComponent(cookie('CSRF-TOKEN') ?? '') },
  body: JSON.stringify({ Choices }),
}).then(answer => answer.ok, () => false);
/* One after the other, so that the last choice is the one that stays. */
let last = Promise.resolve();
const save = choices => {
  last = last.then(() => send(choices)).then(ok => {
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
startShell();
