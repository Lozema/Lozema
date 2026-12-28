const LINK = 'a[href^="?task="]';
/** The link to a task, `href="?task=1042"`, that an event is in. */
export const linkAt = (event: Event) => (event.target instanceof Element ? event.target.closest<HTMLAnchorElement>(LINK) : null);
export const idOf = (link: HTMLAnchorElement) => Number(new URLSearchParams(link.getAttribute('href')!).get('task'));
/* The page of another record has only the texts of its list. Those of an open task come with the first one, and before its scripts, which name some at once. */
export const allTexts = async () => { const address = document.querySelector<HTMLElement>('[data-texts]')?.dataset['texts']; if (address) await import(address); };
