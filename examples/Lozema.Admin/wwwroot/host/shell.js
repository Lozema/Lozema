/* Starts the header and the side menu, and keeps what a person chooses there with the account. */
import { startShell } from '../_content/Lozema/lozema-core.js';

const cookie = name => document.cookie.split('; ').find(part => part.startsWith(`${name}=`))?.slice(name.length + 1);
/* The address of this file ends with /host/shell.js, also when the application runs under a path. */
const service = new URL('../Services/Settings/Preference/Update', import.meta.url);
const save = Choices => fetch(service, {
  method: 'POST',
  /* The person may open the next page at once. */
  keepalive: true,
  headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': decodeURIComponent(cookie('CSRF-TOKEN') ?? '') },
  body: JSON.stringify({ Choices }),
}).then(answer => { if (!answer.ok) console.error(`The choice was not saved: ${answer.status}`); });

/* The account decides, not what another person chose in this browser before. */
const { themeChoice } = document.body.dataset;
if (cookie('lozema-theme') !== themeChoice) document.cookie = `lozema-theme=${themeChoice}; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;

document.addEventListener('lozema:theme', ({ detail }) => save({ Theme: detail.theme, DarkWithDevice: detail.device === true, HighContrast: detail.contrast === true }));
document.addEventListener('lozema:side', ({ detail }) => save({ MenuCollapsed: detail === 'closed' }));
startShell();
