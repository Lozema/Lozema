/** Where an answer stands. `waiting` is before the first word, `writing` while words arrive. */
export type AiState = 'idle' | 'waiting' | 'writing' | 'stopped' | 'failed' | 'done';
export const isRunning = (state: AiState): boolean => state === 'waiting' || state === 'writing';

/** What a page gives back for a question: the whole text, or its parts as they arrive. */
export type AiSource = Promise<string | AsyncIterable<string>> | AsyncIterable<string>;

export interface AiVersion {
  text: string;
  /** A person changed it after it was written. */
  isChanged: boolean;
}
export interface AiAnswerData {
  state: AiState;
  versions: readonly AiVersion[];
  /** The version that is shown, counted from 0. */
  at: number;
}
export const nothing: AiAnswerData = { state: 'idle', versions: [], at: 0 };

export type AiStep =
  | { kind: 'start'; keep: boolean }
  | { kind: 'more'; text: string }
  | { kind: 'end'; state: 'done' | 'stopped' | 'failed' }
  | { kind: 'show'; at: number }
  | { kind: 'change'; text: string }
  | { kind: 'clear' };

/** Every step of an answer. A new one is a new version, so nothing that was written or changed is overwritten. */
export const next = (data: AiAnswerData, step: AiStep): AiAnswerData => {
  const { state, versions, at } = data;
  if (step.kind === 'clear') return nothing;
  if (step.kind === 'start') return { state: 'waiting', versions: step.keep ? versions : [], at: step.keep ? versions.length : 0 };
  if (step.kind === 'more') {
    if (!isRunning(state) || step.text === '') return data;
    const last = state === 'writing' ? versions.at(-1)! : undefined;
    const all = last ? versions.slice(0, -1) : versions;
    return { state: 'writing', versions: [...all, { text: (last?.text ?? '') + step.text, isChanged: false }], at: all.length };
  }
  if (step.kind === 'end') return isRunning(state) ? { ...data, state: step.state, at: Math.max(0, Math.min(at, versions.length - 1)) } : data;
  /* While words arrive the newest version stays in sight. */
  if (isRunning(state)) return data;
  if (step.kind === 'show') return step.at >= 0 && step.at < versions.length ? { ...data, state: 'done', at: step.at } : data;
  return at in versions ? { ...data, versions: versions.map((version, index) => (index === at ? { text: step.text, isChanged: true } : version)) } : data;
};

const isStream = (value: unknown): value is AsyncIterable<string> => typeof value === 'object' && value !== null && Symbol.asyncIterator in value;

/** Reads a source to its end and tells of each part. It ends at once when it is stopped, also when the source does not listen. */
export const read = async (source: AiSource, signal: AbortSignal, tell: (part: string) => void): Promise<void> => {
  const stopped = new Promise<null>(resolve => {
    if (signal.aborted) resolve(null);
    signal.addEventListener('abort', () => resolve(null), { once: true });
  });
  const found = isStream(source) ? source : await Promise.race([source, stopped]);
  if (found === null || signal.aborted) return;
  if (!isStream(found)) {
    tell(found);
    return;
  }
  const parts = found[Symbol.asyncIterator]();
  while (true) {
    // oxlint-disable-next-line no-await-in-loop -- one part comes after the other
    const part = await Promise.race([parts.next(), stopped]);
    if (part === null || signal.aborted) {
      /* The source may close what it holds. Nobody waits for it. */
      void Promise.resolve(parts.return?.()).catch(() => undefined);
      return;
    }
    if (part.done) return;
    tell(part.value);
  }
};

/** The text of an answer of your own server, part by part as it arrives. A refusal of the server is thrown. */
export async function* textOf(response: Response): AsyncGenerator<string, void, undefined> {
  if (!response.ok) throw new Error(`${response.status}`);
  if (!response.body) return;
  const reader = response.body.getReader();
  const letters = new TextDecoder();
  try {
    while (true) {
      // oxlint-disable-next-line no-await-in-loop -- one part comes after the other
      const { done, value } = await reader.read();
      /* An Arabic letter has two bytes and may arrive in two parts. */
      const text = letters.decode(value, { stream: !done });
      if (text) yield text;
      if (done) return;
    }
  } finally {
    void reader.cancel().catch(() => undefined);
  }
}
