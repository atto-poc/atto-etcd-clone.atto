# atto-etcd-clone.atto

Coordination KV with watches, leases, revisions and conditional transactions on the Raft core.

## Proof of concept

Fail over a node and resume a watch from a known revision.

## Related proposals

This project covers the scope proposed under `atto-raft-kv.atto`.

## Status

This repository currently documents the proposed scope.

<!-- atto-poc-roadmap-v1 -->
## Implementation roadmap

**First executable demonstration:** Watch ordered key revisions, expire lease and recover after leader change.

### Architecture
- Raft-backed KV
- watch registry
- lease manager
- client adapter

Keep state in explicit owners; use typed operations and bounded queues, with deterministic fixtures before real I/O.

### Milestones
1. Define state, operations, errors and a reference oracle; create an Atto package and runnable entry point if absent.
2. Implement the listed components and compare the demo with the oracle.
3. Add applicable actor isolation, cancellation, resource limits, and negative cases for invalid input, overload and duplicates.
4. Add applicable persistence and transport; test interruption, recovery, and deterministic replay.
5. Check the invariant below via property tests and bounded model checking/SMT where practical; document assumptions and counterexamples.
6. Qualify real guest execution and benchmark the fixed workload (throughput, p50/p95/p99 latency, peak memory, allocations).

### Acceptance criteria
- Monotonic revisions; no lost committed writes.
- Explicitly distinguish planned, implemented, and executed behavior; do not claim production readiness.
- Qualify applicable Java, Rust, LLVM, Forge, Cranelift, .NET, WASM and JS targets separately; AOT and zero-guest-GC where supported. Record pinned source/compiler SHA, command, runner and outcome; zero-step CI is NOT_EXECUTED and host-only tests do not certify guests.
- Keep negative tests, formal assumptions and reproducible workload fixtures. Report compiler/runtime/library gaps to canonical repositories.

Suggested layout: `src/` domain and adapters; `tests/` reference fixtures; `formal/` models; `bench/` workloads; `docs/` evidence. See [Atto specification](https://github.com/atto-lang/atto-spec) and [POC conformance](https://github.com/atto-poc/atto-poc-conformance).
<!-- /atto-poc-roadmap-v1 -->

<!-- atto-poc-implementation-v2 -->
## Detailed implementation design (proposed)

### Components and ownership
Raft adapter, MVCC store, watch dispatcher, lease manager. Define typed operations and explicit error outcomes; state mutation belongs to a single identified owner.

### Algorithm and milestones
Implement revisioned put/get/delete and compare-and-swap atop a committed log. Use monotonic revisions, replayable watch cursors, deterministic lease expiry and bounded watch queues.

### Executable acceptance workload
Three nodes; CAS race, restart leader, resume watch from last revision, expire lease; compare ordered history to linearizable reference.

### Formal obligations
Linearizability of supported operations, no duplicate revision, lease expiry ordering; bound watch compaction behavior. Document model bounds, assumptions and counterexamples; distinguish model evidence from implementation evidence.

### Benchmark
CAS throughput, watch lag and retained history memory. Record workload, source/compiler SHAs, runner, raw measurements and allocation/peak-memory data.

### Delivery gates
- Deterministic Atto fixture, independent oracle and negative tests.
- Real guest integration, bounded resource tests and failure injection.
- Formal checks and separate applicable backend qualification; AOT and zero-guest-GC require measured evidence. Host-only and zero-step CI do not certify guest execution.
<!-- /atto-poc-implementation-v2 -->
