/** @jsxImportSource react */
import OwnFields from '../Fields/OwnFields.tsx';
import { text, words } from './settings.ts';

export default function CompanyFields() {
  return <OwnFields kinds={words.FieldKinds} hint={text('FieldsText')} />;
}
