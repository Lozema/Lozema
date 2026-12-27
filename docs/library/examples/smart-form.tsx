/** @jsxImportSource react */
/* A form from what the server says about it, for the pictures. */
import { SmartForm } from '../site/groups/smart-form/samples';
import { SmartFormErrors, SmartFormRead, SmartFormReplaced, SmartFormTooNew } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const smartForm: Example = t => (
  <>
    <h1>{t('النموذج الذكي', 'Smart form')}</h1>
    <Part title={t('من وصف الخادم', 'From what the server says')} wide><SmartForm t={t} /></Part>
    <Part title={t('أخطاء', 'Errors')} wide><SmartFormErrors t={t} /></Part>
    <Part title={t('للقراءة فقط', 'Only to read')} wide><SmartFormRead t={t} /></Part>
    <Part title={t('حقل من عندك، وخادم أحدث', 'An own control, and a newer server')} wide><SmartFormReplaced t={t} /><SmartFormTooNew /></Part>
  </>
);
