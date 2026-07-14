# Unit Test Execution — task-manager-api

## Scope
Covers `tests/unit/**` — repository layer (mocked Prisma client), service layer (mocked repositories), and pure utility functions (`isOverdue`, `serializeTask`/`deserializeTask`), including property-based tests (PBT-02, PBT-03). No real database is required — all external dependencies are mocked.

## Run Unit Tests

### 1. Execute All Unit Tests
```bash
npx jest tests/unit
```
Or run the full suite (unit + integration together): `npm test`

### 2. Review Test Results
**Verified (this pass)**: all unit test files pass —
- `tests/unit/repositories/taskRepository.test.ts` — 6 tests
- `tests/unit/services/authService.test.ts` — 5 tests
- `tests/unit/services/taskService.test.ts` — 11 tests
- `tests/unit/utils/overdue.property.test.ts` — 4 property tests (PBT-03)
- `tests/unit/utils/taskSerialization.property.test.ts` — 1 property test (PBT-02)

- **Test Report Location**: console output; add `--coverage` for a coverage report under `coverage/`

### 3. Property-Based Test Notes (PBT-08: shrinking & reproducibility)
- fast-check runs each property 100 times by default (configurable via `fc.assert(fc.property(...), { numRuns })`).
- On failure, fast-check automatically shrinks to a minimal counterexample and prints it, along with the seed used — rerun with `fc.assert(prop, { seed: <printed-seed> })` to reproduce exactly.
- No PBT run should be excluded from CI; if a property fails intermittently, treat it as a real bug to investigate (per PBT-08), not a flake to suppress.

### 4. Fix Failing Tests
If tests fail:
1. Review the Jest failure output (assertion diff or, for property tests, the shrunk counterexample)
2. Reproduce the specific case in isolation if needed
3. Fix the implementation (not the test) unless the test's expectation is actually wrong
4. Rerun `npm test` until all pass
