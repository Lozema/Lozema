/* What every pattern needs. */
export type Words = (ar: string, en: string) => string;
export type Both = readonly [ar: string, en: string];

/** Stands for your request to the server. */
export const wait = (ms = 700) => new Promise<void>(done => setTimeout(done, ms));
