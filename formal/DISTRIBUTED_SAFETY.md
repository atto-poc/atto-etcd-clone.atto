# Distributed safety obligations

Serialized MVCC authority; key revisions never exceed global revision; CAS uses exact key revision and bounded retention. Compaction cursor is exclusive. No distributed linearizability, WAL, or Atto refinement proof.

Run `z3 formal/distributed-safety.smt2`. Expected results: unsat, unsat, unsat, sat, sat. UNSAT checks exclude invariant violations under the stated assumptions; SAT checks are positive or weakened-rule witnesses, not production test receipts. Integer arithmetic is mathematical, with explicit bounds where modeled. These are abstract safety obligations, not a compiler refinement proof.
