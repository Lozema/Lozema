import { expect, test } from 'vitest';
import { isOpen, type Invitation } from './invitations.ts';

test('an invitation whose time is over can still be sent again', () => {
  const states = (['pending', 'expired', 'accepted', 'withdrawn'] as const).map(State => isOpen({ State } as Invitation));
  expect(states).toEqual([true, true, false, false]);
});
