import { stringFormat } from '@serenity-is/corelib';
import { say } from '../../Shared/page.tsx';
import type { State } from '../client.ts';
import type { FieldKind } from '../Fields/ownFields.ts';
import type { Reopening } from './flow.ts';

/** TaskSettingWords of the server. */
interface SettingWords { States: Record<State, string>; Reopening: Record<Reopening, string>; FieldKinds: Record<FieldKind, string> }
export const words = JSON.parse(document.getElementById('setting-data')!.textContent!) as SettingWords;
export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.TaskSettingPage.${key}`), ...values);
