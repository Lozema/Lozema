import { useEffect, useReducer, useRef } from 'react';
import { isRunning, next, nothing, read, type AiSource, type AiState, type AiVersion } from './answers';

export interface AiAnswerControl<Question> {
  state: AiState;
  /** The version that is shown. */
  text: string;
  versions: readonly AiVersion[];
  at: number;
  /** Asks a new question. The answers to the one before leave. */
  start: (question: Question) => void;
  /** Asks the last question again. The new answer is one more version. */
  again: () => void;
  /** Ends it at once. What was written so far stays. */
  stop: () => void;
  show: (at: number) => void;
  /** Keeps what a person wrote into the shown version. */
  change: (text: string) => void;
  clear: () => void;
}

/** Holds an answer while it is written. `ask` is a function of the page: it asks the server of the page, never a service with a key in the browser. */
export function useAiAnswer<Question>(ask: (question: Question, signal: AbortSignal) => AiSource): AiAnswerControl<Question> {
  const [data, step] = useReducer(next, nothing);
  const running = useRef<AbortController>(null);
  const last = useRef<{ question: Question }>(null);
  useEffect(() => () => running.current?.abort(), []);

  const run = async (question: Question, keep: boolean) => {
    running.current?.abort();
    const own = new AbortController();
    running.current = own;
    last.current = { question };
    step({ kind: 'start', keep });
    let waiting = '';
    let frame = 0;
    /* A fast model sends more parts than a screen can draw. */
    const draw = () => {
      frame = 0;
      if (waiting && running.current === own) step({ kind: 'more', text: waiting });
      waiting = '';
    };
    const isOwn = () => running.current === own && !own.signal.aborted;
    try {
      await read(ask(question, own.signal), own.signal, part => {
        waiting += part;
        /* A page in the background draws nothing, so the text waits there and comes whole. */
        frame ||= requestAnimationFrame(draw);
      });
      if (isOwn()) {
        cancelAnimationFrame(frame);
        draw();
        step({ kind: 'end', state: 'done' });
      }
    } catch (error) {
      if (isOwn()) {
        cancelAnimationFrame(frame);
        draw();
        step({ kind: 'end', state: 'failed' });
        /* The reader sees that it failed. Why is for the person who builds the page. */
        console.error(error);
      }
    }
  };
  return {
    ...data,
    text: data.state === 'waiting' ? '' : (data.versions[data.at]?.text ?? ''),
    start: question => void run(question, false),
    again: () => {
      if (last.current) void run(last.current.question, true);
    },
    stop: () => {
      if (!isRunning(data.state)) return;
      running.current?.abort();
      step({ kind: 'end', state: 'stopped' });
    },
    show: at => step({ kind: 'show', at }),
    change: text => step({ kind: 'change', text }),
    clear: () => {
      running.current?.abort();
      step({ kind: 'clear' });
    },
  };
}
