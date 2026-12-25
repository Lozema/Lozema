/** @jsxImportSource react */
import { createRoot } from 'react-dom/client';
import { Everything } from '../../../theme-editor/Everything';
import { give, type Examples } from '../example-of';

/** Draws every component once, for the frame of the theme editor. */
export const showEverything = (examples: Examples) => {
  give(examples);
  createRoot(document.querySelector('[data-everything]')!).render(<Everything />);
};
