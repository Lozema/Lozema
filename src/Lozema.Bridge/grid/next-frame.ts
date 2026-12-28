/** Watches the size of elements and acts in the next frame: Safari reports an error when sizes change again while it tells about a size. */
export function watchSizes(elements: Iterable<Element>, act: () => void): () => void {
  let frame = 0;
  const watch = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(act);
  });
  for (const element of elements) watch.observe(element);
  return () => {
    cancelAnimationFrame(frame);
    watch.disconnect();
  };
}
