import { expect, test } from 'vitest';
import { next, nothing, read, textOf, type AiAnswerData, type AiStep } from './answers';

const after = (...steps: AiStep[]): AiAnswerData => steps.reduce(next, nothing);
const start = { kind: 'start', keep: true } as const;
const more = (text: string) => ({ kind: 'more', text }) as const;
const end = (state: 'done' | 'stopped' | 'failed') => ({ kind: 'end', state }) as const;
async function* parts(...all: string[]) {
  for (const part of all) yield part;
}
const heard = async (source: Parameters<typeof read>[0], signal = new AbortController().signal) => {
  const all: string[] = [];
  await read(source, signal, part => all.push(part));
  return all;
};

test('an answer waits, is written and is done', () => {
  expect(after(start)).toEqual({ state: 'waiting', versions: [], at: 0 });
  expect(after(start, more('مر'), more('حبا'))).toEqual({ state: 'writing', versions: [{ text: 'مرحبا', isChanged: false }], at: 0 });
  expect(after(start, more('a'), end('done')).state).toBe('done');
});

test('a new answer is a new version, and a changed one stays', () => {
  const twice = after(start, more('a'), end('done'), { kind: 'change', text: 'mine' }, start, more('b'), end('done'));
  expect(twice).toEqual({ state: 'done', versions: [{ text: 'mine', isChanged: true }, { text: 'b', isChanged: false }], at: 1 });
  expect(next(twice, { kind: 'show', at: 0 }).at).toBe(0);
  expect(next(twice, { kind: 'show', at: 2 })).toBe(twice);
  expect(next(twice, { kind: 'start', keep: false }).versions).toEqual([]);
});

test('what was written stays when it is stopped or fails, and the version before comes back when nothing was', () => {
  expect(after(start, more('half'), end('stopped'))).toEqual({ state: 'stopped', versions: [{ text: 'half', isChanged: false }], at: 0 });
  expect(after(start, more('a'), end('done'), start, end('failed'))).toMatchObject({ state: 'failed', at: 0 });
});

test('nothing arrives after the end, and nobody changes a text that is being written', () => {
  const done = after(start, more('a'), end('stopped'));
  expect(next(done, more('late'))).toBe(done);
  const writing = after(start, more('a'));
  expect(next(writing, { kind: 'change', text: 'x' })).toBe(writing);
  expect(next(nothing, { kind: 'change', text: 'x' })).toBe(nothing);
});

test('a source is a text, a stream or the promise of one', async () => {
  expect(await heard(Promise.resolve('whole'))).toEqual(['whole']);
  expect(await heard(parts('a', 'b'))).toEqual(['a', 'b']);
  expect(await heard(Promise.resolve(parts('a', 'b')))).toEqual(['a', 'b']);
  await expect(heard(Promise.reject(new Error('no')))).rejects.toThrow('no');
});

test('stopping does not wait for a source that never answers', async () => {
  const stop = new AbortController();
  const never = new Promise<string>(() => undefined);
  setTimeout(() => stop.abort(), 5);
  expect(await heard(never, stop.signal)).toEqual([]);
  let isClosed = false;
  async function* slow() {
    try {
      yield 'first';
      yield await new Promise<string>(resolve => { setTimeout(() => resolve('late'), 30); });
    } finally {
      isClosed = true;
    }
  }
  const second = new AbortController();
  setTimeout(() => second.abort(), 5);
  expect(await heard(slow(), second.signal)).toEqual(['first']);
  await new Promise(resolve => { setTimeout(resolve, 60); });
  expect(isClosed).toBe(true);
});

test('a response is read letter by letter, also when one is cut in two', async () => {
  const bytes = new TextEncoder().encode('سلام');
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(bytes.slice(0, 3));
      controller.enqueue(bytes.slice(3));
      controller.close();
    },
  });
  expect((await heard(textOf(new Response(body)))).join('')).toBe('سلام');
  await expect(heard(textOf(new Response('', { status: 503 })))).rejects.toThrow('503');
});
