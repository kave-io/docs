# Kave CLI v1 — JSON Output Schemas

**Status:** Final for v1
**Scope:** The JSON contracts every scriptable command must honor when invoked with `--output json`
**Stability:** These schemas are the public API for scripts. Additive changes only; removals or renames require a major version bump.

---

## 1. Ground rules

1. **Every response is wrapped.** A top-level envelope carries version metadata and pagination. Scripts should not have to special-case "list returns an array, get returns an object."
2. **One versioning dial.** `schema_version` is a monotonically increasing integer starting at `1`. It increments when the contract changes in a way scripts might notice.
3. **Stable field names.** Snake_case throughout. Field names never change after v1 ship. New fields may be added.
4. **Nullable is explicit.** Fields that may be absent are `null`, not missing. No ambiguity between "unset" and "missing key."
5. **Money is a struct.** Never a bare string or number. Always `{"amount": "12.34", "currency": "USD"}`. Amount is a canonical decimal string to match the proto `common.v1.Amount`.
6. **Time is paired.** Every timestamp appears twice in JSON: `*_at` as ISO-8601 UTC and `*_at_ms` as epoch millis. Scripts pick what they need.
7. **IDs are prefixed ULIDs.** `agn_`, `pol_`, `crd_`, `tok_`, `trc_`, `spn_`, `run_`, `act_`, `usr_`, `evt_`.

---

## 2. Envelope

Every JSON response from a successful command is an object of this shape:

```json
{
  "schema_version": 1,
  "kind": "Agent | AgentList | Span | SpanList | ... ",
  "data": { ... } | [ ... ],
  "page": {
    "next_cursor": "opaque-string-or-null",
    "limit": 20
  } | null,
  "warnings": [
    { "code": "price_book.stale", "message": "Price book is 8 days old" }
  ]
}
```

- `data` is an object for `get`, `create`, `update`, etc., and an array for `list`.
- `page` is `null` when the command is not paginated. Present on every `list`.
- `warnings` is always an array (possibly empty).

Errors:

```json
{
  "schema_version": 1,
  "kind": "Error",
  "error": {
    "code": "agent.not_found",
    "message": "agent \"nope\" not found",
    "details": { "field": "name", "value": "nope" }
  }
}
```

Error `code` is a stable dotted string. `message` is human-readable and may change. `details` shape varies by code.

---

## 3. Shared value types

### Money

```json
{ "amount": "12.34", "currency": "USD" }
```

`amount` is a decimal string — never a number, never a float. `currency` is ISO-4217.

### Timestamp

Any `*_at` field in an object is paired with `*_at_ms`:

```json
{
  "created_at": "2026-04-19T12:34:56.789Z",
  "created_at_ms": 1776516896789
}
```

### ID reference

When an object references another resource, it includes the ID and name for convenience:

```json
{ "id": "agn_01H...", "name": "prod-bot" }
```

### Duration

Milliseconds as an integer field, suffixed `_ms`: `duration_ms`, `retention_ms`.

---

## 4. `kave status`

```json
{
  "schema_version": 1,
  "kind": "Status",
  "data": {
    "daemon": {
      "running": true,
      "address": "127.0.0.1:7777",
      "pid": 48219,
      "started_at": "2026-04-19T09:00:00Z",
      "started_at_ms": 1776499200000,
      "uptime_ms": 11700000,
      "version": "1.0.0",
      "build": "abc1234"
    },
    "proxy": {
      "ready": true,
      "base_url": "http://localhost:7778",
      "exports": {
        "anthropic": {
          "env": "ANTHROPIC_BASE_URL",
          "url": "http://localhost:7778/v1/anthropic"
        },
        "openai": {
          "env": "OPENAI_BASE_URL",
          "url": "http://localhost:7778/v1/openai"
        },
        "ollama": {
          "env": "OLLAMA_HOST",
          "url": "http://localhost:7778/v1/ollama"
        }
      }
    },
    "context": {
      "name": "default",
      "project": "kave-local",
      "env": "dev"
    },
    "stores": [
      {
        "kind": "app",
        "backend": "sqlite",
        "location": "~/.kave/app.db",
        "healthy": true,
        "last_checked_at": "2026-04-19T12:34:56Z",
        "last_checked_at_ms": 1776516896000
      },
      {
        "kind": "spans",
        "backend": "duckdb",
        "location": "~/.kave/spans.db",
        "healthy": true,
        "last_checked_at": "2026-04-19T12:34:56Z",
        "last_checked_at_ms": 1776516896000
      }
    ],
    "connectors": {
      "enabled": 5,
      "available": 2,
      "failing": 0
    },
    "agents": {
      "active": 3,
      "with_policy": 1
    },
    "price_book": {
      "version": "2026-04-12",
      "age_ms": 604800000
    },
    "fx_rates": {
      "as_of": "2026-04-19",
      "age_ms": 43200000
    }
  },
  "page": null,
  "warnings": []
}
```

---

## 5. `kave trace list`

```json
{
  "schema_version": 1,
  "kind": "TraceList",
  "data": [
    {
      "trace_id": "trc_01H...",
      "root_span_id": "spn_01H...",
      "agent": { "id": "agn_01H...", "name": "prod-bot" },
      "env": { "id": "env_01H...", "name": "dev" },
      "project": { "id": "prj_01H...", "name": "kave-local" },
      "started_at": "2026-04-19T12:30:00Z",
      "started_at_ms": 1776515400000,
      "ended_at": "2026-04-19T12:30:14.320Z",
      "ended_at_ms": 1776515414320,
      "duration_ms": 14320,
      "span_count": 23,
      "status": "completed",
      "cost": { "amount": "0.0814", "currency": "USD" },
      "input_tokens": 4123,
      "output_tokens": 881,
      "error": null
    }
  ],
  "page": { "next_cursor": "eyJ0cyI6...", "limit": 20 },
  "warnings": []
}
```

`status` enum: `active | completed | failed | cancelled | timed_out | blocked`.

---

## 6. `kave trace get <trace-id>`

```json
{
  "schema_version": 1,
  "kind": "Trace",
  "data": {
    "trace_id": "trc_01H...",
    "root_span_id": "spn_01H...",
    "agent": { "id": "agn_01H...", "name": "prod-bot" },
    "env": { "id": "env_01H...", "name": "dev" },
    "started_at": "2026-04-19T12:30:00Z",
    "started_at_ms": 1776515400000,
    "ended_at": "2026-04-19T12:30:14.320Z",
    "ended_at_ms": 1776515414320,
    "duration_ms": 14320,
    "status": "completed",
    "cost": { "amount": "0.0814", "currency": "USD" },
    "spans": [
      {
        "id": "spn_01H...ROOT",
        "parent_id": null,
        "depth": 0,
        "seq": 0,
        "name": "agent.invoke",
        "kind": "action",
        "source": "intercept",
        "connector": "claudecode",
        "model": null,
        "method": "",
        "started_at_ms": 1776515400000,
        "ended_at_ms": 1776515414320,
        "duration_ms": 14320,
        "status": "completed",
        "cost": null,
        "error": null,
        "children": ["spn_01H...CHILD1", "spn_01H...CHILD2"]
      },
      {
        "id": "spn_01H...CHILD1",
        "parent_id": "spn_01H...ROOT",
        "depth": 1,
        "seq": 0,
        "name": "llm.call",
        "kind": "action",
        "source": "intercept",
        "connector": "anthropic",
        "model": "claude-opus-4-7",
        "method": "messages",
        "started_at_ms": 1776515400500,
        "ended_at_ms": 1776515403200,
        "duration_ms": 2700,
        "status": "completed",
        "cost": { "amount": "0.0412", "currency": "USD" },
        "input_tokens": 2100,
        "output_tokens": 430,
        "error": null,
        "children": []
      }
    ]
  },
  "page": null,
  "warnings": []
}
```

The `spans` array is flat; topology is expressed via `parent_id`, `depth`, `seq`, and `children` (array of child IDs). This dual representation makes both tree-walking and graph-rendering easy.

---

## 7. `kave trace graph <trace-id> --format json`

For machine consumption. (Mermaid and dot formats emit raw text, not this schema.)

```json
{
  "schema_version": 1,
  "kind": "TraceGraph",
  "data": {
    "trace_id": "trc_01H...",
    "nodes": [
      {
        "id": "spn_01H...ROOT",
        "label": "agent.invoke",
        "connector": "claudecode",
        "model": null,
        "duration_ms": 14320,
        "cost": null,
        "status": "completed"
      }
    ],
    "edges": [
      { "from": "spn_01H...ROOT", "to": "spn_01H...CHILD1" },
      { "from": "spn_01H...ROOT", "to": "spn_01H...CHILD2" }
    ]
  },
  "page": null,
  "warnings": []
}
```

---

## 8. `kave span list`

```json
{
  "schema_version": 1,
  "kind": "SpanList",
  "data": [
    {
      "id": "spn_01H...",
      "trace_id": "trc_01H...",
      "parent_id": "spn_01H...PARENT",
      "agent": { "id": "agn_01H...", "name": "prod-bot" },
      "name": "llm.call",
      "kind": "action",
      "source": "intercept",
      "connector": "anthropic",
      "model": "claude-opus-4-7",
      "method": "messages",
      "started_at": "2026-04-19T12:30:00.500Z",
      "started_at_ms": 1776515400500,
      "ended_at": "2026-04-19T12:30:03.200Z",
      "ended_at_ms": 1776515403200,
      "duration_ms": 2700,
      "status": "completed",
      "input_tokens": 2100,
      "output_tokens": 430,
      "cache_read_tokens": 0,
      "cache_write_tokens": 0,
      "reasoning_tokens": 0,
      "cost": { "amount": "0.0412", "currency": "USD" },
      "error": null,
      "validation": null
    }
  ],
  "page": { "next_cursor": "...", "limit": 20 },
  "warnings": []
}
```

Span enums:

- `kind`: `action | observed_action | import`
- `source`: `intercept | report | otel_import`
- `status`: `pending | running | completed | failed | blocked | retrying`

---

## 9. `kave span get <span-id>`

Same shape as one entry from `span list` but with additional full-detail fields:

```json
{
  "schema_version": 1,
  "kind": "Span",
  "data": {
    "id": "spn_01H...",
    "trace_id": "trc_01H...",
    "root_span_id": "spn_01H...ROOT",
    "parent_id": "spn_01H...PARENT",
    "run_id": "run_01H...",
    "action_id": "act_01H...",
    "agent": { "id": "agn_01H...", "name": "prod-bot" },
    "env": { "id": "env_01H...", "name": "dev" },
    "name": "llm.call",
    "kind": "action",
    "source": "intercept",
    "connector": "anthropic",
    "model": "claude-opus-4-7",
    "method": "messages",
    "started_at_ms": 1776515400500,
    "ended_at_ms": 1776515403200,
    "duration_ms": 2700,
    "status": "completed",
    "usage": {
      "input_tokens": 2100,
      "output_tokens": 430,
      "cache_read_tokens": 0,
      "cache_write_tokens": 0,
      "reasoning_tokens": 0,
      "audio_input_tokens": 0,
      "audio_output_tokens": 0,
      "image_units": 0,
      "request_count": 1,
      "compute_ms": 0,
      "storage_bytes": 0,
      "bandwidth_bytes": 0
    },
    "cost": { "amount": "0.0412", "currency": "USD" },
    "price_snapshot": {
      "version": "2026-04-12",
      "source": "anthropic-official",
      "match": "claude-opus-4-7",
      "input_per_million": { "amount": "15.00", "currency": "USD" },
      "output_per_million": { "amount": "75.00", "currency": "USD" }
    },
    "input": "base64-or-null",
    "output": "base64-or-null",
    "attrs": {
      "http.status_code": { "type": "int", "value": 200 },
      "kave.policy.id": { "type": "string", "value": "pol_01H..." }
    },
    "error": null,
    "validation": {
      "valid": true,
      "violation_count": 0,
      "enforcement_mode": "block",
      "validator_name": "schema-validator",
      "validator_version": "1.2.0",
      "rule_version": "2026-04",
      "duration_ms": 3,
      "retryable": false
    },
    "created_at_ms": 1776515400500
  },
  "page": null,
  "warnings": []
}
```

`input` and `output` are base64-encoded raw bytes when capture was enabled, `null` otherwise. Scripts that want the plain text use the command's `--decode` flag or base64-decode themselves.

`attrs` follows the typed-attribute convention from `core/ops/trace` (`AttrVal`) — each value is an object with `type` and `value` fields.

---

## 10. `kave agent list`

```json
{
  "schema_version": 1,
  "kind": "AgentList",
  "data": [
    {
      "id": "agn_01H...",
      "name": "prod-bot",
      "description": "Production customer support bot",
      "env": { "id": "env_01H...", "name": "dev" },
      "project": { "id": "prj_01H...", "name": "kave-local" },
      "policy": { "id": "pol_01H...", "name": "strict" },
      "credentials": [
        { "id": "crd_01H...", "name": "oai-primary", "connector": "openai" }
      ],
      "monthly_budget": { "amount": "500.00", "currency": "USD" },
      "status": "active",
      "metadata": { "team": "support" },
      "created_at_ms": 1775000000000,
      "updated_at_ms": 1776515400000,
      "deleted_at_ms": null
    }
  ],
  "page": { "next_cursor": null, "limit": 20 },
  "warnings": []
}
```

`status` enum: `active | disabled`.

---

## 11. `kave policy get <id>`

```json
{
  "schema_version": 1,
  "kind": "Policy",
  "data": {
    "id": "pol_01H...",
    "name": "strict",
    "description": "Blocks anything outside OpenAI/Anthropic chat",
    "env": { "id": "env_01H...", "name": "dev" },
    "project": { "id": "prj_01H...", "name": "kave-local" },
    "mode": "enforce",
    "status": "active",
    "version": 3,
    "auth": {
      "allowed_types": ["llm"],
      "allowed_connectors": ["openai", "anthropic"],
      "allowed_methods": ["chat.completions", "messages"]
    },
    "cost": {
      "budget_cap": { "amount": "100.00", "currency": "USD" },
      "budget_period": "monthly",
      "budget_behavior": "block"
    },
    "trace": {
      "input": true,
      "output": true,
      "retention_days": 30
    },
    "validation": {
      "enabled": false,
      "retryable": false,
      "config": {}
    },
    "created_by": "usr_01H...",
    "updated_by": "usr_01H...",
    "created_at_ms": 1775000000000,
    "updated_at_ms": 1776515400000
  },
  "page": null,
  "warnings": []
}
```

Enums match the proto: `mode` ∈ `{enforce, shadow}`, `status` ∈ `{active, archived}`, `budget_period` ∈ `{run, daily, monthly}`, `budget_behavior` ∈ `{block, warn}`.

---

## 12. `kave events tail` / `list`

Streaming commands emit one envelope per event. `list` emits an envelope with `data: [events]`. `tail` emits one envelope per event, newline-delimited (JSONL).

```json
{
  "schema_version": 1,
  "kind": "Event",
  "data": {
    "id": "evt_01H...",
    "type": "policy.blocked",
    "severity": "warn",
    "timestamp": "2026-04-19T12:34:56Z",
    "timestamp_ms": 1776516896000,
    "agent": { "id": "agn_01H...", "name": "prod-bot" },
    "trace_id": "trc_01H...",
    "span_id": "spn_01H...",
    "subject": {
      "policy": { "id": "pol_01H...", "name": "strict" },
      "action_type": "llm",
      "connector": "cohere",
      "method": "chat"
    },
    "reason": "connector \"cohere\" not in allowed_connectors",
    "metadata": {}
  },
  "page": null,
  "warnings": []
}
```

Event type namespaces: `policy.*`, `budget.*`, `credential.*`, `agent.*`, `daemon.*`. Scripts match on prefix.

---

## 13. `kave apply -f <file>` and `kave diff`

Both emit the same shape; `apply` has `applied: true`, `diff` has `applied: false`.

```json
{
  "schema_version": 1,
  "kind": "ApplyResult",
  "data": {
    "applied": true,
    "plan": [
      {
        "action": "create",
        "kind": "agent",
        "name": "prod-bot",
        "id": "agn_01H...",
        "diff": {}
      },
      {
        "action": "update",
        "kind": "policy",
        "name": "strict",
        "id": "pol_01H...",
        "diff": {
          "cost.budget_cap": {
            "before": { "amount": "50.00", "currency": "USD" },
            "after":  { "amount": "100.00", "currency": "USD" }
          }
        }
      },
      {
        "action": "noop",
        "kind": "credential",
        "name": "oai-primary",
        "id": "crd_01H...",
        "diff": {}
      }
    ],
    "summary": { "created": 1, "updated": 1, "deleted": 0, "noop": 1 }
  },
  "page": null,
  "warnings": []
}
```

`action` enum: `create | update | delete | noop`.

---

## 14. `kave doctor`

```json
{
  "schema_version": 1,
  "kind": "DoctorReport",
  "data": {
    "ok": false,
    "checks": [
      {
        "name": "daemon.reachable",
        "ok": true,
        "message": "daemon at 127.0.0.1:7777 responded in 4ms",
        "duration_ms": 4
      },
      {
        "name": "store.app.migrated",
        "ok": true,
        "message": "schema at version 6"
      },
      {
        "name": "connector.openai.reachable",
        "ok": false,
        "message": "credential \"oai-primary\" returns 401",
        "remediation": "rotate with `kave credential rotate crd_01H...`"
      }
    ],
    "started_at_ms": 1776516896000,
    "duration_ms": 1240
  },
  "page": null,
  "warnings": []
}
```

Exit code mirrors `data.ok`: `0` if all checks pass, `1` otherwise.

---

## 15. `kave credential list`

```json
{
  "schema_version": 1,
  "kind": "CredentialList",
  "data": [
    {
      "id": "crd_01H...",
      "name": "oai-primary",
      "connector": "openai",
      "account_id": "",
      "label": "primary",
      "source_type": "encrypted",
      "status": "active",
      "version": 2,
      "rotated_at_ms": 1776000000000,
      "expires_at_ms": null,
      "last_used_at_ms": 1776515400000,
      "last_validated_at_ms": 1776500000000,
      "created_at_ms": 1774000000000
    }
  ],
  "page": { "next_cursor": null, "limit": 20 },
  "warnings": []
}
```

Raw secret material is **never** included in any response. `kave credential create` / `rotate` return the resource descriptor only; any returned plaintext is in a dedicated one-shot response documented per command.

---

## 16. `kave budget report`

```json
{
  "schema_version": 1,
  "kind": "BudgetReport",
  "data": {
    "period": {
      "from": "2026-01-01T00:00:00Z",
      "from_ms": 1767225600000,
      "to": "2026-04-01T00:00:00Z",
      "to_ms": 1774975200000
    },
    "total": { "amount": "412.33", "currency": "USD" },
    "group_by": "agent",
    "groups": [
      {
        "key": "agn_01H...",
        "label": "prod-bot",
        "total": { "amount": "280.12", "currency": "USD" },
        "share": 0.679
      },
      {
        "key": "agn_01H...OTHER",
        "label": "dev-bot",
        "total": { "amount": "132.21", "currency": "USD" },
        "share": 0.321
      }
    ]
  },
  "page": null,
  "warnings": []
}
```

`group_by` ∈ `{project, env, policy, agent, connector, model}`.

---

## 17. `kave version`

```json
{
  "schema_version": 1,
  "kind": "Version",
  "data": {
    "cli_version": "1.0.0",
    "cli_build": "abc1234",
    "cli_commit": "abc1234ef56...",
    "daemon_version": "1.0.0",
    "daemon_build": "abc1234",
    "go_version": "go1.25.1",
    "platform": "linux/amd64"
  },
  "page": null,
  "warnings": []
}
```

When the daemon is unreachable, `daemon_*` fields are `null` and a warning is emitted.

---

## 18. Streaming conventions

For `tail` commands (`trace tail`, `span tail`, `events tail`, `logs`):

- Output is JSONL — one envelope per line, one event per envelope.
- Each line is a complete envelope as documented above with a single-object `data`.
- Graceful shutdown on SIGINT flushes a final envelope with `kind: "StreamClosed"` and `data: {reason: "client_disconnect"}`.
- Heartbeats every 30s emit `kind: "Heartbeat"` with an empty `data`. Scripts may ignore these.

---

## 19. Versioning and migration

- Additive changes (new optional fields, new enum values) keep `schema_version` unchanged but bump a minor schema revision visible under `warnings` when a client sets `KAVE_EXPECT_SCHEMA` below the current.
- Breaking changes bump `schema_version`. Old clients continue to work via a `--schema-version` request flag until the old version is retired (minimum 12 months).
- The daemon advertises supported schema versions in `kave status → data.daemon.schema_versions` (array of integers).
