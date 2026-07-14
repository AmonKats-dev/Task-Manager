import fc from 'fast-check';
import { Task, TaskPriority, TaskStatus } from '@prisma/client';
import { serializeTask, deserializeTask } from '../../../src/utils/taskSerialization';

const statusArbitrary = fc.constantFrom<TaskStatus>('pending', 'in_progress', 'complete');
const priorityArbitrary = fc.constantFrom<TaskPriority>('low', 'medium', 'high');
const dateArbitrary = fc.date({
  min: new Date('2000-01-01'),
  max: new Date('2100-01-01'),
  noInvalidDate: true,
});

/** Domain-specific generator for a valid Task (PBT-07). */
const taskArbitrary: fc.Arbitrary<Task> = fc.record({
  id: fc.uuid(),
  userId: fc.uuid(),
  title: fc.string({ minLength: 1, maxLength: 200 }),
  description: fc.option(fc.string({ minLength: 0, maxLength: 2000 }), { nil: null }),
  status: statusArbitrary,
  priority: priorityArbitrary,
  dueDate: fc.option(dateArbitrary, { nil: null }),
  createdAt: dateArbitrary,
  updatedAt: dateArbitrary,
}) as fc.Arbitrary<Task>;

describe('Task serialization round-trip (PBT-02)', () => {
  it('deserialize(serialize(task)) equals the original task for all generated tasks', () => {
    fc.assert(
      fc.property(taskArbitrary, (task) => {
        const roundTripped = deserializeTask(serializeTask(task));
        expect(roundTripped).toEqual(task);
      }),
    );
  });
});
