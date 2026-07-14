# Performance Test Instructions — task-manager-api

## Status: Deferred (not applicable for this pass)

Per `aidlc-docs/construction/task-manager-api/nfr-requirements/nfr-requirements.md`, this unit has **no hard performance SLA** for v1 — "standard REST responsiveness expected... no load testing required for v1," matching the "small scale, single-instance" scalability NFR.

## What's Deferred
- **Response Time**: no formal target set
- **Throughput**: no formal target set
- **Concurrent Users**: no formal target set
- **Error Rate**: no formal target set

## When to Revisit
Formal load/stress testing (e.g., with k6 or autocannon) should be introduced once:
1. A concrete deployment target and expected traffic profile are known (Infrastructure Design was skipped for the same reason), or
2. Real usage data suggests the "small scale" assumption no longer holds.

## Lightweight Interim Check
As a sanity check only (not a formal performance test), the general rate limiter is set to 100 req/min/IP (`src/middleware/rateLimiter.ts`) — this is a safety valve, not a validated throughput ceiling.
