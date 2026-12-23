/* For pages that load the framework with <script> elements: load this one after the script of the grid. */
import { adaptAllGrids, type GridClass } from './index.ts';

const { Slick } = globalThis as unknown as { Slick?: { Grid?: GridClass } };
if (Slick?.Grid) adaptAllGrids(Slick.Grid);
else console.error('Lozema.Bridge: load lozema-bridge.global.js after the script of the grid.');
