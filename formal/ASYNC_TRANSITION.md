# Verify revision-atomic paginated watches across compaction

Serialized append-only revision groups (one or two events), up to four revisions, bounded client page sizes. Cursor is exclusive revision; a page cannot partially emit a revision. A group larger than budget returns explicit error with unchanged cursor. Compaction invalidates old cursors. No actual storage or distributed linearizability claim.

Run `node formal/async-transition.mjs`. Baseline must pass, non-vacuity counters must be nonzero, and each deliberately unsafe mutation must produce its expected violation. This is an executable finite host model; native runtime refinement is separate.
