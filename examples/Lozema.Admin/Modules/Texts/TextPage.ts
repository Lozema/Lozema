import { gridPageInit } from '@serenity-is/corelib';
import { TextGrid } from './TextGrid.ts';

const place = document.getElementById('GridDiv')!;
/* The tools find their height and the first rows push the pager down. Until the first answer, or its failure, the list keeps its place and shows nothing.
   Set here and not with `:has()` in host.css: the browser would check that again for every cell that is drawn, which took seconds. */
place.style.visibility = 'hidden';
const list = gridPageInit(new TextGrid({ element: place }));
list.view.onDataLoaded.subscribe(() => {
  if (!place.style.visibility) return;
  place.style.visibility = '';
  /* On a phone the list is as high as its rows. The framework would see to it only a moment later, and not while the list is hidden. */
  list['layout']();
});
