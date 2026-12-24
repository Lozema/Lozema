const LINK = 'a[href^="?task="]';
/** The link to a task, `href="?task=1042"`, that an event is in. */
export const linkAt = (event: Event) => (event.target instanceof Element ? event.target.closest<HTMLAnchorElement>(LINK) : null);
export const idOf = (link: HTMLAnchorElement) => Number(new URLSearchParams(link.getAttribute('href')!).get('task'));
