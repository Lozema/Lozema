import type { ComboItem } from '@lozema/react';
import { reader } from '../../Shared/page.tsx';

const offsetOf = (zone: string) => new Intl.DateTimeFormat('en', { timeZone: zone, timeZoneName: 'shortOffset' }).formatToParts().find(part => part.type === 'timeZoneName')?.value ?? '';
const nameOf = (zone: string) => new Intl.DateTimeFormat(reader.language, { timeZone: zone, timeZoneName: 'longGeneric' }).formatToParts().find(part => part.type === 'timeZoneName')?.value ?? zone;

/** Every time zone that the browser knows, by its city, with its name in the language of the reader. */
export const zoneItems = (): ComboItem[] => Intl.supportedValuesOf('timeZone').map(zone => ({ value: zone, text: zone.replaceAll('_', ' '), detail: offsetOf(zone), also: nameOf(zone) }));
