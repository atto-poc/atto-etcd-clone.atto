# Executable reference foundation

Run `node formal/oracle.mjs`. Local execution: `{"cases":48,"capacity":16,"scope":"serialized host MVCC"}`.

This is a bounded, serialized host reference with negative cases. It has no Atto compilation, persistence, network client, replication, crash recovery or concurrency claim. Watch cursors are exclusive revision boundaries; all keys expired together share one revision. The model assumes a single serialized authority and does not prove distributed linearizability.
