import { gridPageInit } from '@serenity-is/corelib';
import { TextGrid } from './TextGrid.ts';

const place = document.getElementById('GridDiv')!;
/* The tools find their height and the first rows push the pager down. Until the first answer, or its failure, the page keeps the place and shows nothing. */
place.classList.add('host-waiting');
const list = gridPageInit(new TextGrid({ element: place }));
list.view.onDataLoaded.subscribe(() => { place.classList.remove('host-waiting'); });
