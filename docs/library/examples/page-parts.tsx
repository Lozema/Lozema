/** @jsxImportSource react */
/* A carousel, a dialog for a wait and figures with details, for the pictures. */
import { Carousel, FigureTag, WaitDialog } from '../site/groups/page-parts/samples';
import { CarouselFew, CarouselOne, FigureTones } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const pageParts: Example = t => (
  <>
    <h1>{t('أجزاء للصفحات', 'Parts for pages')}</h1>
    <Part title={t('عارض عناصر', 'Carousel')} wide><Carousel t={t} /></Part>
    <Part title={t('واحد في كل مرة', 'One at a time')} wide><CarouselOne t={t} /></Part>
    <Part title={t('لا يحتاج أزرارًا', 'No buttons needed')} wide><CarouselFew t={t} /></Part>
    <Part title={t('أرقام تفتح تفاصيلها', 'Figures with details')}><FigureTag t={t} /><FigureTones t={t} /></Part>
    <Part title={t('خطوة طويلة', 'A long step')}><WaitDialog t={t} /></Part>
  </>
);
