export interface DragListener<Place> {
  /** The attribute that holds the id of what can be dragged, such as `data-card`. */
  item: string;
  /** The class of the picture that follows the pointer. */
  ghost: string;
  /** What is at this point of the window for the one that is held, or null. */
  placeAt: (x: number, y: number, id: string) => Place | null;
  mayDrag: (id: string) => boolean;
  onStart: (id: string) => void;
  /** Null while it is over nothing that takes it. */
  onOver: (place: Place | null) => void;
  /** Null when it was given up. */
  onEnd: (place: Place | null) => void;
}

/** A mouse that shakes a little still presses. A finger has to rest, because a finger that moves at once scrolls. */
const MOUSE_PX = 6;
const FINGER_PX = 10;
const REST_MS = 350;
/** So near to an edge the box scrolls by itself. */
const EDGE_PX = 56;
const FASTEST_PX = 18;
const CONTROLS = 'button, input, textarea, select, [role="menu"], [popover]';

const speed = (at: number, start: number, end: number) => {
  const [before, after] = [start + EDGE_PX - at, at - (end - EDGE_PX)];
  return Math.round((Math.max(0, Math.min(1, after / EDGE_PX)) - Math.max(0, Math.min(1, before / EDGE_PX))) * FASTEST_PX);
};

/** Lets the cards of a board or the rows of a tree be dragged with a mouse, a pen or a finger. Returns what ends it. */
export function dragItems<Place>(board: HTMLElement, { item, ghost: ghostClass, placeAt, mayDrag, onStart, onOver, onEnd }: DragListener<Place>): () => void {
  let held: { id: string; card: HTMLElement; x: number; y: number; dx: number; dy: number; pointer: number; isTouch: boolean; ghost?: HTMLElement } | null = null;
  let at = { x: 0, y: 0 };
  let rest: ReturnType<typeof setTimeout> | undefined;
  let frame = 0;
  let over = '';

  const place = () => placeAt(at.x, at.y, held!.id);
  const follow = () => {
    const { ghost, dx, dy } = held!;
    ghost!.style.setProperty('translate', `${at.x - dx}px ${at.y - dy}px`);
    const next = place();
    const key = JSON.stringify(next);
    if (key !== over) { over = key; onOver(next); }
  };
  const scroll = () => {
    if (!held?.ghost) return;
    const { left, right, top, bottom } = board.getBoundingClientRect();
    const [x, y] = [speed(at.x, left, right), speed(at.y, Math.max(top, 0), Math.min(bottom, innerHeight))];
    if (x || y) { board.scrollBy(x, y); follow(); }
    frame = requestAnimationFrame(scroll);
  };
  const start = () => {
    const { card, id } = held!;
    const { left, top, width } = card.getBoundingClientRect();
    held!.dx = held!.x - left;
    held!.dy = held!.y - top;
    const ghost = card.cloneNode(true) as HTMLElement;
    for (const name of [item, 'id', 'tabindex']) ghost.removeAttribute(name);
    /* In the layer above everything, so no edge of a column cuts it off. */
    ghost.popover = 'manual';
    ghost.classList.add(ghostClass);
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    ghost.style.setProperty('inline-size', `${width}px`);
    board.append(ghost);
    ghost.showPopover();
    held!.ghost = ghost;
    over = '';
    getSelection()?.removeAllRanges();
    onStart(id);
    follow();
    frame = requestAnimationFrame(scroll);
  };
  const stop = (isDropped: boolean) => {
    clearTimeout(rest);
    cancelAnimationFrame(frame);
    const was = held;
    if (!was) return;
    const to = was.ghost && isDropped ? place() : null;
    held = null;
    if (!was.ghost) return;
    was.ghost.remove();
    /* The press that ends a drag opens nothing. */
    const swallow = (event: Event) => { event.preventDefault(); event.stopPropagation(); };
    addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => removeEventListener('click', swallow, { capture: true }), 0);
    onEnd(to);
  };

  const onDown = (event: PointerEvent) => {
    const card = (event.target as Element).closest<HTMLElement>(`[${item}]`);
    if (held || event.button !== 0 || !event.isPrimary || !card || (event.target as Element).closest(CONTROLS)) return;
    const id = card.getAttribute(item)!;
    if (!mayDrag(id)) return;
    const isTouch = event.pointerType === 'touch';
    at = { x: event.clientX, y: event.clientY };
    held = { id, card, ...at, dx: 0, dy: 0, pointer: event.pointerId, isTouch };
    if (isTouch) rest = setTimeout(start, REST_MS);
  };
  const onMove = (event: PointerEvent) => {
    if (!held || event.pointerId !== held.pointer) return;
    at = { x: event.clientX, y: event.clientY };
    if (held.ghost) { follow(); return; }
    const far = Math.hypot(at.x - held.x, at.y - held.y);
    if (held.isTouch) { if (far > FINGER_PX) stop(false); } else if (far > MOUSE_PX) start();
  };
  const onUp = (event: PointerEvent) => { if (event.pointerId === held?.pointer) { at = { x: event.clientX, y: event.clientY }; stop(true); } };
  const onCancel = (event: PointerEvent) => { if (event.pointerId === held?.pointer) stop(false); };
  const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && held?.ghost) { event.preventDefault(); event.stopPropagation(); stop(false); } };
  /* Without these the browser scrolls under the card, drags the link itself, opens its own menu, chooses text, or shows the preview of a card in passing. */
  const onTouch = (event: TouchEvent) => { if (held?.ghost) event.preventDefault(); };
  const onNative = (event: Event) => { if (held) event.preventDefault(); };
  const onPass = (event: Event) => { if (held?.ghost) event.stopPropagation(); };

  board.addEventListener('pointerdown', onDown);
  board.addEventListener('touchmove', onTouch, { passive: false });
  board.addEventListener('dragstart', onNative);
  board.addEventListener('contextmenu', onNative);
  board.addEventListener('selectstart', onNative);
  addEventListener('pointermove', onMove);
  addEventListener('pointerup', onUp);
  addEventListener('pointercancel', onCancel);
  addEventListener('keydown', onKey, true);
  addEventListener('pointerover', onPass, true);
  return () => {
    stop(false);
    board.removeEventListener('pointerdown', onDown);
    board.removeEventListener('touchmove', onTouch);
    board.removeEventListener('dragstart', onNative);
    board.removeEventListener('contextmenu', onNative);
    board.removeEventListener('selectstart', onNative);
    removeEventListener('pointermove', onMove);
    removeEventListener('pointerup', onUp);
    removeEventListener('pointercancel', onCancel);
    removeEventListener('keydown', onKey, true);
    removeEventListener('pointerover', onPass, true);
  };
}
