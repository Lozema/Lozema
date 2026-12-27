import type { ChangeValue } from '../index';

export type ReviewChoice = 'accepted' | 'changed' | 'refused';
/** What a person decided about one proposal. The server adds who and when: it knows who is signed in. */
export interface ReviewDecision {
  id: string;
  choice: ReviewChoice;
  /** What is saved now: the proposal, what the person wrote instead, or what was there before. */
  value: ChangeValue;
}
interface Proposed {
  id: string;
  before?: ChangeValue | undefined;
  after: ChangeValue;
}
export type Choices = Readonly<Record<string, { choice: ReviewChoice; value?: ChangeValue | undefined }>>;

/** The decisions in the order of the proposals. Without a decision a proposal is not in it. */
export const decisionsOf = (proposals: readonly Proposed[], choices: Choices): ReviewDecision[] =>
  proposals.flatMap(({ id, before = null, after }) => {
    const made = choices[id];
    if (!made) return [];
    /* Changed back to what was proposed is a yes to it. */
    if (made.choice === 'changed' && (made.value === undefined || made.value === after)) return [{ id, choice: 'accepted', value: after }];
    return [{ id, choice: made.choice, value: made.choice === 'accepted' ? after : made.choice === 'refused' ? before : made.value! }];
  });
