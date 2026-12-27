import { describe } from 'vitest';
import { checkEveryPage } from '../lib/every-page';

/* IM-06.1. Every page of the library in one language. What does not need every page stands in library.test.ts. */
describe.concurrent('ar', () => checkEveryPage('ar'));
