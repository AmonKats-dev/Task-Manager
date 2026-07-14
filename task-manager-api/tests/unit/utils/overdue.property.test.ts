import fc from 'fast-check';
import { isOverdue } from '../../../src/utils/overdue';
import { TaskStatus } from '@prisma/client';

const statusArbitrary = fc.constantFrom<TaskStatus>('pending', 'in_progress', 'complete');
const dueDateArbitrary = fc.option(fc.date({ min: new Date('2000-01-01'), max: new Date('2100-01-01') }), {
  nil: null,
});
const nowArbitrary = fc.date({ min: new Date('2000-01-01'), max: new Date('2100-01-01') });

describe('isOverdue property tests (PBT-03: invariants, BR-8)', () => {
  it('is deterministic — recomputing with the same inputs never changes the result', () => {
    fc.assert(
      fc.property(dueDateArbitrary, statusArbitrary, nowArbitrary, (dueDate, status, now) => {
        const first = isOverdue(dueDate, status, now);
        const second = isOverdue(dueDate, status, now);
        expect(second).toBe(first);
      }),
    );
  });

  it('matches the reference definition: overdue iff dueDate < now and status is not complete', () => {
    fc.assert(
      fc.property(dueDateArbitrary, statusArbitrary, nowArbitrary, (dueDate, status, now) => {
        const expected = dueDate !== null && dueDate.getTime() < now.getTime() && status !== 'complete';
        expect(isOverdue(dueDate, status, now)).toBe(expected);
      }),
    );
  });

  it('is never overdue when there is no due date', () => {
    fc.assert(
      fc.property(statusArbitrary, nowArbitrary, (status, now) => {
        expect(isOverdue(null, status, now)).toBe(false);
      }),
    );
  });

  it('is never overdue when status is complete, regardless of due date', () => {
    fc.assert(
      fc.property(dueDateArbitrary, nowArbitrary, (dueDate, now) => {
        expect(isOverdue(dueDate, 'complete', now)).toBe(false);
      }),
    );
  });
});
