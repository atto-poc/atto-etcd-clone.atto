# Explore watch cursors under interleaved append, compaction, and reconnect

One watch, four revisions, one or two events per atomic group. Page budget two, explicit compaction terminal error, reconnect retains acknowledged cursor. Network receipt may be lost; consumer accepts revision groups idempotently. No real etcd implementation or storage proof.

Run `node formal/interleavings.mjs`. Baseline must pass and all explicitly weakened rules must produce the expected violation. Executable host model only.
