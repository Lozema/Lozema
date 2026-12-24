type Both = [ar: string, en: string];
export interface Usage {
  when: Both;
  not: Both;
  /** Each key is `next`, `prev`, `up`, `down` or written as it stands on the keyboard. `+` joins keys pressed together. */
  keys?: [keys: string, ar: string, en: string][];
  reader: Both;
  arabic: Both;
  near: string;
}
export const usage: Record<string, Usage>;
