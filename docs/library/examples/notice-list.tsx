/** @jsxImportSource react */
/* Notices with groups and buttons, for the pictures. */
import { NoticeList } from '../site/groups/notice-list/samples';
import { NoticesFail, NoticesLate, NoticesPlain } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const noticeList: Example = t => (
  <>
    <h1>{t('قائمة الإشعارات', 'List of notices')}</h1>
    <Part title={t('مجموعات وأزرار', 'Groups and buttons')}><NoticeList t={t} /></Part>
    <Part title={t('بلا مجموعات', 'Without groups')}><NoticesPlain t={t} /></Part>
    <Part title={t('خادم لا يجيب', 'A server that does not answer')}><NoticesFail t={t} /></Part>
    <Part title={t('سبق شخص آخر', 'Somebody else was faster')}><NoticesLate t={t} /></Part>
  </>
);
