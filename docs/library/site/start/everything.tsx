/** @jsxImportSource react */
import { createRoot } from 'react-dom/client';
import { Everything } from '../../../theme-editor/Everything';
import { give, type Examples } from '../example-of';

/** Draws every component once, for the frame of the theme editor. `later` brings the examples of the large ones. */
export const showEverything = (examples: Examples, later: () => Promise<Examples>) => {
  give(examples);
  const place = document.querySelector<HTMLElement>('[data-everything]')!;
  const fetchLater = async () => give(await later());
  createRoot(place).render(<Everything fetchLater={fetchLater} sheets={place.dataset['later']!.split(' ')} />);
};
