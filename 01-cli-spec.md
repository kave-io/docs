# Kave CLI v1 — Command Contract

**Status:** Final for v1
**Audience:** Developers building and using Kave
**Scope:** Every command, flag, and output format exposed by `kave`

---

## 1. Design principles

1. **Local-first.** The default target is always the embedded local daemon. Remote targets are opt-in via `--server` or a named context.
2. **Scriptable by default.** Every non-TUI command supports `--output json`. TTY detection picks human-friendly output for humans and JSON for pipes.
3. **One command, one job.** `watch` is the only interactive command. It does not accept subcommands. Everything else is automation-safe.
4. **Declarative is the happy path.** `kave apply -f kave.yaml` is how users provision resources. Imperative commands (`kave agent create`) exist for one-offs but the documentation always points at `apply`.
5. **Singular nouns.** `agent`, `policy`, `credential`, `trace`, `span` — never plural.
6. **Three auths, three names.** See §3.
7. **The proxy is the product.** `kave status` shows the proxy endpoint and the environment variables to export for every enabled LLM connector. That is the first magical moment; don't bury it.

---

## 2. Command tree

```
kave
├── init                   First-run setup (daemon, stores, proxy)
├── doctor                 Diagnose daemon, stores, connectors, FX, credentials
├── start                  Start the embedded local daemon
├── stop                   Stop the embedded local daemon
├── status                 Daemon status + proxy endpoint + exports
├── logs                   Daemon system logs (tail/follow)
├── watch                  Interactive TUI (no subcommands)
├── version                Version/build info
├── completion             Shell completion (bash|zsh|fish|powershell)
│
├── apply                  Apply a kave.yaml (declarative)
├── diff                   Show what apply would change
│
├── trace                  A trace = one agent invocation tree
│   ├── list
│   ├── get <trace-id>       Render full span tree for one trace
│   ├── tail                 Stream new traces as they complete
│   ├── graph <trace-id>     Emit DAG (mermaid|dot|json)
│   └── export
│
├── span                   A span = one node in a trace
│   ├── list
│   ├── get <span-id>
│   ├── tail
│   └── export
│
├── events                 Control-plane events (policy decisions, blocks)
│   ├── list
│   └── tail
│
├── agent                  Manage agents
│   ├── list
│   ├── get <id|name>
│   ├── create
│   ├── update <id>
│   ├── export <id>
│   ├── delete <id>          Soft-delete
│   ├── restore <id>
│   └── token                Agent → daemon auth tokens
│       ├── issue <agent>    Prints token once; never recoverable
│       ├── list <agent>
│       └── revoke <token-id>
│
├── policy                 Policies (auth + cost + validation + trace capture)
│   ├── list
│   ├── get <id|name>
│   ├── create
│   ├── update <id>
│   ├── export <id>
│   ├── validate -f <file>   Lint without saving
│   ├── test                 Dry-run an action against a policy
│   └── delete <id>
│
├── credential             Outbound secrets (agent → LLM/tool)
│   ├── list
│   ├── get <id>
│   ├── create
│   ├── update <id>
│   ├── rotate <id>
│   ├── test <id>
│   ├── revoke <id>
│   └── delete <id>
│
├── budget                 Spend caps and reports
│   ├── list
│   ├── get <agent|policy>
│   ├── set                  --hard / --soft makes intent explicit
│   └── report
│
├── price                  Pricing models + FX
│   ├── list
│   ├── get <provider> <model>
│   ├── refresh
│   ├── import <file>
│   ├── export
│   └── fx
│       ├── rates
│       ├── convert
│       └── refresh
│
├── connector              Available connectors
│   ├── list
│   ├── get <name>
│   ├── enable <name>
│   ├── disable <name>
│   └── test <name>
│
├── auth                   User → daemon session (humans + CI)
│   ├── whoami
│   ├── login
│   ├── logout
│   └── token              User API tokens
│       ├── list
│       ├── create
│       └── revoke <id>
│
├── rbac                   Who can do what on the daemon (user/role)
│   ├── role
│   │   ├── list
│   │   ├── get <name>
│   │   ├── create
│   │   └── delete <name>
│   ├── grant <user> <role>
│   ├── revoke <user> <role>
│   └── list
│
├── ctx                    Profile switching
│   ├── list
│   ├── use <name>
│   └── current
│
├── config                 CLI/daemon config
│   ├── init               Alias of top-level `kave init`
│   ├── view
│   ├── edit
│   ├── path               Print resolved config file paths (all layers)
│   ├── reload             Force a hot-reload
│   ├── diff               Show pending vs live config
│   ├── get <key>
│   └── set <key> <value>
│
└── admin                  Operator tools, not daily driver
    └── store
        ├── list
        ├── get <kind>
        ├── migrate <kind>
        ├── test <kind>
        └── status
```

---

## 3. The three auths

This is the mental model users need. Document it on page one, the README, and the help text for each relevant subtree.

| Concern | CLI surface | Artifact | Who uses it |
|---|---|---|---|
| **User identity** — humans and CI authenticating to the daemon | `kave auth` | User sessions, user API tokens | You, your teammates, your CI |
| **User permissions** — what users can do on the daemon | `kave rbac` | Roles, role bindings | Daemon admin |
| **Agent identity** — agents authenticating to the daemon | `kave agent token` | Agent tokens | Running agents |
| **Agent permissions** — what agents can do through Kave | `kave policy` | Allow rules, budgets, validation, trace capture | Applied per agent |
| **Outbound secrets** — credentials agents use to call external services | `kave credential` | API keys, OAuth tokens | Agents at execution |

The five rows above are the only auth concerns in the system. If you can't map a new feature to one of these, stop and ask.

---

## 4. Root flags

Applies to every command.

| Flag | Default | Purpose |
|---|---|---|
| `--config <path>` | auto-resolve | Override project `kave.yaml` path |
| `--context <name>` (alias `--ctx`) | active ctx | Named context selection |
| `--profile <name>` | — | Back-compat alias of `--context` |
| `--server <addr>` | local | Remote daemon address |
| `--output <fmt>` | auto | `table`, `json`, or `yaml`; auto-selects `table` on TTY, `json` when piped |
| `--no-color` | off | Disable ANSI colors |
| `--timeout <dur>` | 30s | Request timeout |
| `-v, --verbose` | 0 | Repeatable (`-v`, `-vv`, `-vvv`) |
| `-h, --help` | — | Help for any command |

Environment equivalents: `KAVE_CONFIG`, `KAVE_CONTEXT`, `KAVE_SERVER`, `KAVE_OUTPUT`, `KAVE_NO_COLOR`, `KAVE_TIMEOUT`. CLI flag wins over env var wins over config file.

---

## 5. Command reference

Only the behaviors that aren't obvious from the tree. For every command, `--output json` yields a schema documented in `02-json-schemas.md`.

### 5.1 `kave init`

Interactive first-run setup.

1. Creates `~/.kave/` if missing
2. Generates `~/.kave/kave.yaml` with sensible defaults
3. Starts the daemon
4. Enables the builtin connectors (anthropic, openai, ollama)
5. Prints the proxy exports the user should copy-paste

Non-interactive: `kave init --yes --store sqlite --span-store duckdb --port 7777`.

### 5.2 `kave doctor`

Runs diagnostic checks and prints a pass/fail report. Exit code is `0` on full pass, `1` on any failure.

Checks include:

- Daemon reachable and responsive
- All configured stores open, migrated, and writable
- Each enabled connector reachable (or marked skipped with reason)
- Price book loaded; staleness within tolerance
- FX rates loaded; staleness within tolerance
- Every credential referenced by an active policy exists and is active
- Config file syntactically valid and successfully merged

`--json` format is stable and suitable for CI assertions.

### 5.3 `kave status`

The single most-important command for new users. **Must** show:

```
Daemon:     running on :7777  (pid 48219, uptime 3h 12m)
Proxy:      http://localhost:7778 (ready)

  Exports for your shell:
    export ANTHROPIC_BASE_URL=http://localhost:7778/v1/anthropic
    export OPENAI_BASE_URL=http://localhost:7778/v1/openai
    export OLLAMA_HOST=http://localhost:7778/v1/ollama

Stores:
  app:    sqlite   ~/.kave/app.db       (healthy)
  spans:  duckdb   ~/.kave/spans.db     (healthy)
  audit:  sqlite   ~/.kave/audit.db     (healthy)

Context:    default
Connectors: 5 enabled, 2 available, 0 failing
Agents:     3 active (1 with policy)
Price book: 2026-04-12  (7 days old)
FX rates:   2026-04-19  (today)
```

### 5.4 `kave watch`

Full-screen TUI. Single command, no subcommands. Keybindings listed inside the TUI (`?` opens help). Closes on `q` or Ctrl-C. Connects to the daemon event bus; runs in read-only mode and cannot mutate state.

### 5.5 `kave apply -f <file>`

The declarative entry point.

- Reads a `kave.yaml` (see `03-kave-yaml-config.md`)
- Computes a diff against current daemon state
- Applies changes in dependency order (connectors → credentials → policies → agents)
- Prints a summary of what changed

Flags:

- `-f, --file <path>` — repeatable; reads `-` for stdin
- `--dry-run` — do not mutate; print the diff
- `--prune` — delete resources present in the daemon but absent from the file (scoped to the project declared in the file)
- `--wait` — block until the daemon reports the new state is live

### 5.6 `kave diff`

Equivalent to `apply --dry-run`, dedicated command for clarity.

### 5.7 `kave trace`

A trace is the tree of spans for one agent invocation. When the daemon doesn't know about a session boundary, a single isolated span becomes its own single-node trace. When the user has attached an agent and declared a session (via `X-Kave-Session` header or SDK hook), spans share a `trace_id` and roll up.

- `kave trace list` — filter by `--agent`, `--env`, `--status`, `--from`, `--to`, `--limit`
- `kave trace get <trace-id>` — full tree; text rendering for TTY, structured for JSON
- `kave trace tail` — stream new traces as they close; `--follow` style
- `kave trace graph <trace-id>` — emit the DAG in `--format mermaid|dot|json`
- `kave trace export` — bulk dump in `--format jsonl|otlp|parquet` with filters

### 5.8 `kave span`

Queryable view across all spans. Answers "show me every LLM call over $0.10 in the last hour" — something not naturally expressible as a trace query.

- `kave span list` — filter by `--connector`, `--model`, `--min-cost`, `--has-error`, etc.
- `kave span get <span-id>` — one node, full detail including inputs/outputs if captured
- `kave span tail` — stream as spans close
- `kave span export` — bulk dump

### 5.9 `kave events`

Control-plane events from the in-process bus. Distinct from spans: events are decisions (`policy.blocked`, `budget.exceeded`, `credential.rotated`) which may or may not correspond to a completed span.

- `kave events list` — recent events with filters
- `kave events tail` — live stream; `--type`, `--agent`, `--severity`

### 5.10 `kave agent`

Standard CRUD plus `token` subtree for agent identity.

Key flags on `create`/`update`:

- `--policy <name-or-id>` — reference a policy
- `--credential <name-or-id>` — repeatable; attach outbound credentials
- `--description`, `--monthly-budget`, `--status`

Soft-delete is default. `--hard` on `delete` wipes the record. `restore` only works on soft-deleted agents.

`kave agent token issue` prints the raw token exactly once to stdout and nowhere else. `--output json` includes the raw token in one field; after the command returns, the token is non-recoverable.

### 5.11 `kave policy`

`kave policy test --agent <name> --type llm --connector anthropic --method messages` runs an action through the policy engine without executing it and prints the decision with reasoning. Critical for confidence when authoring policies.

`kave policy validate -f <file>` lints a policy definition without saving.

### 5.12 `kave credential`

Secrets management aligned with `CredentialSource`:

- `--source encrypted` — Kave encrypts and stores
- `--source vault-ref <ref>` — external secret manager reference
- `--source oauth` / `--source sts` — ephemeral
- `--source passthrough` — no stored secret (env var at call time)

`kave credential test <id>` actually authenticates against the target connector and reports success/failure. Fails fast so nobody debugs a dead credential at 3am.

`rotate` takes a new value and bumps the version. `revoke` is soft (for audit). `delete` is hard.

### 5.13 `kave budget`

`kave budget set --agent <name> --hard 500 USD --period monthly`
`kave budget set --policy <name> --soft 50 USD --period daily`

Explicit `--hard` / `--soft` instead of the ambiguous `cap`/`set`.

`kave budget report --from 2026-01-01 --to 2026-04-01 --group-by agent` aggregates spend with grouping.

### 5.14 `kave price`

Pricing is a per-provider-per-model table. `kave price list` paginates; `kave price get anthropic claude-opus-4-7` shows one row. `kave price refresh` triggers the loader. `kave price fx refresh` pulls FX rates.

### 5.15 `kave connector`

Read-only discovery (`list`, `get`) plus `enable`/`disable`/`test`. Connectors are not user-created — they're compiled in. The CLI only toggles them.

### 5.16 `kave auth`

User session management. `login` is interactive for local deployments, OIDC redirect for enterprise. `whoami` is useful in CI for verifying the context.

`auth token` manages long-lived API tokens for scripts. These are **user** tokens, scoped to a user and their RBAC grants. Separate from `agent token`.

### 5.17 `kave rbac`

Role and binding management. Roles are collections of permissions. Bindings connect users to roles.

Built-in roles: `admin`, `developer`, `viewer`, `billing`. Matches the `MembershipRole` enum. Custom roles supported.

### 5.18 `kave ctx`

Kubectl muscle memory. A context bundles `{server, user, project, env, default-profile}`. Named contexts live in `~/.kave/kave.yaml`. `kave ctx use prod` switches globally until next change. `kave ctx current` prints the active one.

### 5.19 `kave config`

- `kave config path` — prints all config files consulted, in merge order, with each path's layer name and existence status
- `kave config view` — prints the fully-merged effective config
- `kave config edit` — opens `$EDITOR` on the project file (or user file if no project)
- `kave config reload` — forces a hot-reload
- `kave config diff` — pending file vs live daemon state

`get`/`set` operate on the user config file by default; `--scope project|user|system` selects a different layer.

### 5.20 `kave admin store`

Operator tools. `migrate` runs pending migrations. `test` performs a read/write round-trip. `status` reports health, size, connection count. This subtree is documented but not surfaced in top-level help for daily-driver users.

---

## 6. Output conventions

- Every `list` command is paginated. `--limit` (default 20, max 500) and `--cursor` (from prior response) cover the contract. `--all` auto-iterates.
- Time values in JSON are ISO-8601 strings plus a `*_ms` epoch field. Table output uses relative time (`3h ago`) unless `--absolute`.
- Money in JSON is always `{"amount": "12.34", "currency": "USD"}`. Table output renders in the user's preferred currency (from config).
- IDs are ULIDs prefixed by resource kind: `agn_01H...`, `pol_01H...`, `crd_01H...`, `trc_01H...`, `spn_01H...`. Lookups by name or ID both work where meaningful.
- Error output goes to stderr. Exit codes: `0` success, `1` user error (bad flags, not-found), `2` daemon error, `3` auth error.

---

## 7. What's deferred

These are explicit non-goals for v1. Tracked for later:

- **`kave run`** — Kave does not orchestrate. May revisit in a future major release.
- **Span events** (timestamped annotations inside a span) — defer to v1.1; spans are flat in v1.
- **Unified `apply -f directory/`** — v1 applies one file at a time. Directory apply comes with stable resource schemas.
- **HTTP/gRPC transcoding for public APIs** — v1 is gRPC; HTTP gateway ships in v1.1.
- **SSO/OAuth for user login** — v1 is local email/password only. Enterprise SSO comes with multi-org deployments.
- **Multi-org** — v1 is single-org. Fields exist in proto; behavior is single-org only.

---

## 8. Help text conventions

Every command's help output follows this shape:

```
NAME
  kave agent create — Register a new agent

USAGE
  kave agent create [flags]

DESCRIPTION
  Creates a new agent in the target environment. Prefer `kave apply -f kave.yaml`
  for repeatable, version-controlled setup; this command exists for one-off use.

FLAGS
  --name string           Agent name (required; unique within env)
  --env string            Environment name (default: current context env)
  --policy string         Policy name or ID to attach
  --credential string     Outbound credential name or ID (repeatable)
  --description string    Free-form description
  --monthly-budget string Amount with currency, e.g. "500 USD"

EXAMPLES
  kave agent create --name prod-bot --policy strict --credential oai-primary

SEE ALSO
  kave apply, kave agent update, kave policy
```

This shape is enforced across every command, including subcommands.

---

## 9. Versioning and stability

- The command tree above is a v1 stability commitment. Adding commands is backward-compatible; renaming or removing is a breaking change that requires a major version bump.
- `--output json` schemas are versioned in `02-json-schemas.md`. The `schema_version` field in every JSON response anchors the contract.
- Exit codes are part of the stability commitment.
- Help text wording is not stable; scripts should not parse it.
