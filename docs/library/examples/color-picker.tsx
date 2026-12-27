/** @jsxImportSource react */
/* The color panel as it opens, with a color of the theme, and in a field, for the pictures. */
import { ColorPicker } from '../site/groups/color-picker/samples';
import { ColorOfTheme, ColorOpaque } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const colorPicker: Example = t => (
  <>
    <h1>{t('لوحة الألوان', 'Color panel')}</h1>
    <Part title={t('كل ما فيها', 'With everything')}><ColorPicker t={t} /></Part>
    <Part title={t('لون من المظهر', 'A color of the theme')}><ColorOfTheme t={t} /></Part>
    <Part title={t('من دون عتامة', 'Without opacity')}><ColorOpaque t={t} /></Part>
  </>
);
