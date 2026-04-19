# Kave Config — `kave.yaml` Contract

**Status:** Final for v1
**Format:** YAML (JSON accepted for programmatic generation; YAML is canonical)
**Scope:** Layered config model, file schema, env-var expansion, hot-reload rules

---

## 1. The layering model

Five layers, lowest to highest precedence. Every layer is optional. The daemon merges them at startup and re-merges on change.

| # | Layer | Path | Owner |
|---|---|---|---|
| 1 | Built-in defaults | compiled into the binary | Kave |
| 2 | System | `/etc/kave/kave.yaml` (unix) · `%PROGRAMDATA%\kave\kave.yaml` (windows) | IT / machine admin |
| 3 | User | `~/.kave/kave.yaml` | The individual user |
| 4 | Project | `./kave.yaml` (found by walking up from cwd, git-style) | The team, committed to repo |
| 5 | Environment | `KAVE_*` environment variables | The current shell / CI |

Layer 5 always wins. Layer 1 always loses. Layers 2–4 merge in order.

### Merge rules

- **Maps deep-merge.** A child layer can override just one field of an object defined in a parent.
- **Lists replace.** When two layers set the same list, the higher-precedence list wins wholesale.
- **Resources (agents, policies, credentials, connectors) are identified by `name` within their scope.** If two layers define an agent with the same name in the same project+env, the higher layer wins wholesale for that agent. We do not deep-merge resource definitions across layers.

### Why lists replace

Lists in config are usually a set of things where order or identity matters. Deep-merging two lists of credentials produces unreadable state: did you mean to edit the second credential or add a third? The replace rule is boring, obvious, and matches Helm and kustomize conventions. If you need per-item overrides, define the item under a different name at the higher layer.

### Why resources are not cross-layer merged

An agent defined at user level for local dev and redefined at project level for team use is a very common shape. Trying to merge the two would mean "local dev agent gets team budget" and nobody wants that. The higher layer wins completely. This also keeps debugging simple: `kave config view` shows exactly which file any given resource came from.

---

## 2. File schema

```yaml
# kave.yaml — canonical example

# Top-level metadata. Required at project layer, optional at user/system.
apiVersion: kave.io/v1
kind: KaveConfig

# --- 1. Daemon settings ---
# Runtime infra for the local daemon. Only meaningful at system/user layer.
# Project-layer kave.yaml should not set these unless explicitly ops-focused.

daemon:
  address: 127.0.0.1:7777        # gRPC control-plane listener
  proxy_address: 127.0.0.1:7778  # HTTP proxy listener
  data_dir: ~/.kave              # default location for file-backed stores
  log_level: info                # trace | debug | info | warn | error
  log_format: text               # text | json

# --- 2. Stores ---
# Backend selection for the three stores. SQLite is the default everywhere;
# upgrade to Postgres for multi-user or DuckDB for span scale.

stores:
  app:
    backend: sqlite              # sqlite | postgres
    dsn: file:~/.kave/app.db?_journal=WAL
  spans:
    backend: duckdb              # duckdb | postgres
    dsn: file:~/.kave/spans.db
  audit:
    backend: sqlite              # sqlite | postgres
    dsn: file:~/.kave/audit.db

# --- 3. Contexts ---
# Named bundles of {server, user, project, env}. `kave ctx use <name>` switches.
# Purely a CLI concept — the daemon doesn't care.

contexts:
  - name: default
    server: 127.0.0.1:7777
    user: ali@local
    project: kave-local
    env: dev
  - name: prod
    server: kave.internal.example.com:443
    user: ali@example.com
    project: main
    env: prod

currentContext: default

# --- 4. Project scope ---
# Resources below this line belong to one project+env pair. Projects are the
# unit of tenancy; envs are dev/staging/prod flavours inside a project.

project:
  name: kave-local
  slug: kave-local
  description: Local development project
  envs:
    - name: dev
      type: dev
      slug: dev
    - name: staging
      type: staging
      slug: staging
    - name: prod
      type: prod
      slug: prod
  defaultEnv: dev

# --- 5. Connectors ---
# Enable/disable compiled-in connectors. This is NOT where you put secrets;
# those live in credentials below.

connectors:
  - name: anthropic
    enabled: true
  - name: openai
    enabled: true
  - name: ollama
    enabled: true
    config:
      host: http://localhost:11434
  - name: gemini
    enabled: false

# --- 6. Credentials ---
# Outbound secrets agents use to reach LLMs and tools.
# Secrets themselves never live in this file verbatim. Use one of:
#   - source: env     →  value comes from an env var
#   - source: file    →  value comes from a file path (with mode check)
#   - source: vault   →  value comes from an external secret manager
#   - source: passthrough → no stored secret; daemon passes request through
#
# Kave's encrypted local store (source: encrypted) is only created via the
# CLI (`kave credential create --source encrypted --from-stdin`), never
# inline here — encryption requires the daemon's wrapping key.

credentials:
  - name: oai-primary
    connector: openai
    label: primary
    source: env
    env: OPENAI_API_KEY

  - name: anthropic-primary
    connector: anthropic
    label: primary
    source: env
    env: ANTHROPIC_API_KEY

  - name: postgres-local
    connector: postgres
    label: primary
    source: file
    file: ~/.kave/secrets/pg-local.txt
    mode: "0600"                 # refuse to load if permissions are looser

  - name: github-prod
    connector: github
    label: primary
    source: vault
    ref: kv/data/kave/github-prod#token

# --- 7. Policies ---
# Authorization, budget, trace capture, validation. Policies are referenced by
# agents using `policy:` below.

policies:
  - name: strict
    description: Chat-only; block everything else
    mode: enforce                # enforce | shadow
    auth:
      allowedTypes: [llm]
      allowedConnectors: [openai, anthropic]
      allowedMethods: [chat.completions, messages]
    cost:
      budgetCap: { amount: "100.00", currency: USD }
      budgetPeriod: monthly      # run | daily | monthly
      budgetBehavior: block      # block | warn
    trace:
      input: true
      output: true
      retentionDays: 30
    validation:
      enabled: false

  - name: exploratory
    description: Everything allowed, log only, cheap
    mode: shadow
    auth:
      allowedTypes: [llm, tool, retrieval, api]
    cost:
      budgetCap: { amount: "10.00", currency: USD }
      budgetPeriod: daily
      budgetBehavior: warn
    trace:
      input: false
      output: false
      retentionDays: 7

# --- 8. Agents ---
# Agent identities. `policy` and `credentials` reference other resources by name.

agents:
  - name: prod-bot
    description: Production customer support bot
    env: dev                     # env slug within project
    policy: strict
    credentials: [oai-primary, anthropic-primary]
    monthlyBudget: { amount: "500.00", currency: USD }
    status: active

  - name: dev-bot
    description: Local experimentation
    env: dev
    policy: exploratory
    credentials: [oai-primary]
    status: active

# --- 9. Pricing ---
# Override the default price book. Entries merge with built-in defaults by
# (provider, match). Rarely needed; useful for private deployments with
# negotiated pricing.

pricing:
  priceBook: ~/.kave/pricebook.yaml  # optional path to external price book
  overrides:
    - provider: openai
      match: "gpt-5-pro"
      currency: USD
      inputPerMillion:  { amount: "10.00", currency: USD }
      outputPerMillion: { amount: "30.00", currency: USD }
      effectiveFromMs: 1776000000000

# --- 10. UI and ergonomics ---
# Human preferences that don't affect the daemon.

ui:
  preferredCurrency: USD         # display currency in CLI and dashboard
  locale: en
  colorMode: auto                # auto | always | never
  dateStyle: relative            # relative | absolute
```

---

## 3. Environment variable expansion

Any string value can reference environment variables using `${VAR}` or `${VAR:-default}` syntax. Expansion happens at config-load time.

```yaml
daemon:
  address: ${KAVE_ADDRESS:-127.0.0.1:7777}

credentials:
  - name: openai
    source: env
    env: OPENAI_API_KEY
```

Expansion rules:

- `${VAR}` — substitute the env var's value; error if unset
- `${VAR:-default}` — substitute the env var's value or the default string
- `${VAR:?reason}` — error with the given reason if unset
- Escape with `$$VAR` to get a literal `$VAR`

Expansion is purely textual and happens before YAML parsing of the merged value. It never expands across layers — expansion uses the current shell environment at the moment the config is loaded.

---

## 4. Direct env overrides

Separate from `${...}` expansion, `KAVE_*` environment variables override any config field via dotted path with uppercase and underscores:

| Env var | Overrides |
|---|---|
| `KAVE_DAEMON_ADDRESS` | `daemon.address` |
| `KAVE_STORES_APP_BACKEND` | `stores.app.backend` |
| `KAVE_STORES_APP_DSN` | `stores.app.dsn` |
| `KAVE_CURRENT_CONTEXT` | `currentContext` |
| `KAVE_UI_PREFERRED_CURRENCY` | `ui.preferredCurrency` |

List and map overrides are not supported via env vars. Use `${...}` expansion inside the YAML when you need list-level indirection.

---

## 5. Path resolution for the project layer

The project `kave.yaml` is discovered by walking up from the current working directory:

1. Start in `cwd`.
2. If `kave.yaml` or `kave.yml` exists there, use it and stop.
3. Otherwise, move to the parent directory; repeat.
4. Stop at the first match, the home directory, or the filesystem root — whichever comes first.

`--config <path>` disables auto-discovery and uses the specified path exactly.
`KAVE_CONFIG=<path>` has the same effect.

---

## 6. Hot reload

The daemon watches every loaded file (system, user, project). On change it:

1. Re-reads and re-merges the five layers
2. Validates the merged config (syntactic + semantic)
3. Diffs the new state against the live state
4. Applies changes in a safe order

### What reloads instantly

- Adding, updating, or removing an agent, policy, or credential
- Enabling or disabling a connector
- Changing budget amounts or periods
- Changing trace capture settings
- Changing pricing overrides
- Changing `ui.*` values
- Changing `currentContext` (CLI-only change; daemon is indifferent)

### What requires a restart

- `daemon.address` / `daemon.proxy_address` (listener rebind)
- `daemon.data_dir`
- `stores.*.backend` or `stores.*.dsn` (connection rebind)
- Adding or removing a context (CLI must restart)

Unsafe changes do not apply silently. The daemon logs a warning, emits a `config.reload.requires_restart` event, and keeps the live state. `kave config diff` shows what's pending.

### Forcing reload

- `kave config reload` — daemon re-reads and re-merges immediately
- `SIGHUP` to the daemon process — same effect
- `kave config edit` — on editor exit, reload is automatic

### Validation during reload

If the new config fails validation, the daemon keeps the live state, emits a `config.reload.failed` event, and `kave doctor` reports the validation error. The daemon never runs with invalid config.

---

## 7. Precedence worked examples

Three examples that cover the common cases.

### Example A — personal override of a project agent

```yaml
# ./kave.yaml (project)
agents:
  - name: prod-bot
    env: prod
    policy: strict
    credentials: [oai-primary]
    monthlyBudget: { amount: "500.00", currency: USD }
```

```yaml
# ~/.kave/kave.yaml (user)
agents:
  - name: prod-bot
    env: prod
    policy: exploratory        # user wants shadow mode locally
    credentials: [oai-primary]
    monthlyBudget: { amount: "10.00", currency: USD }
```

**Result:** the user-layer definition wins wholesale. `prod-bot` uses `exploratory` policy and a $10 budget locally. This is the higher-layer-wins-per-resource rule in action.

### Example B — machine-wide store, personal connector toggles

```yaml
# /etc/kave/kave.yaml (system)
stores:
  app:
    backend: postgres
    dsn: postgres://kave:kave@db-internal:5432/kave

connectors:
  - name: anthropic
    enabled: true
  - name: openai
    enabled: true
```

```yaml
# ~/.kave/kave.yaml (user)
connectors:
  - name: ollama
    enabled: true
  - name: gemini
    enabled: false
```

**Result:** the `stores` block comes from system, unchanged (user layer didn't override). The `connectors` list is fully replaced by the user layer — `anthropic` and `openai` are **no longer enabled**. This is the list-replace rule.

To keep the system-layer connectors enabled, the user must restate them. This is a feature, not a bug: the user asked for explicit control over the list.

### Example C — env-var override in CI

```yaml
# ./kave.yaml
daemon:
  address: 127.0.0.1:7777

stores:
  app:
    backend: sqlite
    dsn: file:./app.db
```

```bash
# CI environment
export KAVE_DAEMON_ADDRESS=0.0.0.0:7777
export KAVE_STORES_APP_BACKEND=postgres
export KAVE_STORES_APP_DSN=postgres://...
```

**Result:** CI runs with Postgres on `0.0.0.0`; the same repo works locally on SQLite.

---

## 8. Secrets discipline

Three rules that are not negotiable.

1. **`kave.yaml` never contains a plaintext secret.** Every credential entry uses `source: env`, `source: file`, `source: vault`, or `source: passthrough`. Kave's parser rejects a `value:` field on any credential. This is enforced at load time; attempting to commit a secret in the file produces a clear error.
2. **File-based credentials check permissions.** `source: file` requires an explicit `mode:` and the file's actual mode must be no looser. `0600` is typical.
3. **`kave apply` never echoes secret values** in its output, diff, or logs. Credentials in the apply plan show the name and source type; the value is opaque.

The encrypted local tier (`source: encrypted` inside the daemon's store) is created only through `kave credential create --source encrypted`, which prompts for the value via stdin and wraps it with the daemon's master key. It never appears in `kave.yaml`.

---

## 9. Validation

The daemon validates the merged config against a schema at load and on every reload. Failures fall into three tiers:

- **Parse errors** (invalid YAML, type mismatches) — load fails, daemon refuses to start
- **Schema errors** (unknown fields with strict mode, missing required fields, invalid enum values) — load fails
- **Semantic errors** (agent references a non-existent policy, credential references an unknown connector, budget currency mismatches configured FX) — load fails

The schema lives at `docs/kave-config.schema.json` (generated from the authoritative Go types). IDEs that support YAML language server get autocomplete and validation via:

```yaml
# yaml-language-server: $schema=https://kave.io/schemas/v1/kave-config.schema.json
```

`kave config validate -f <path>` runs validation against the schema without loading.

---

## 10. Tooling surface

A small set of commands for config lifecycle (these are referenced from the CLI spec but spelled out here for completeness).

| Command | Purpose |
|---|---|
| `kave init` | Scaffold `~/.kave/kave.yaml` with defaults |
| `kave config path` | Print every layer's path, existence, and mtime |
| `kave config view` | Print the merged effective config |
| `kave config view --source` | Same as `view` but annotates each field with its source layer |
| `kave config edit` | Open the project (or user) file in `$EDITOR` and reload on exit |
| `kave config diff` | Pending file change vs live daemon state |
| `kave config reload` | Force reload now |
| `kave config get <path>` | Read one value by dotted path |
| `kave config set <path> <val>` | Write one value to the user config by default; `--scope` to pick a layer |
| `kave config validate -f <path>` | Schema + semantic check without loading |

---

## 11. What's not in v1

- **Include directives / file imports inside `kave.yaml`** — defer; users can rely on the layering model instead
- **Templating (Go templates, Helm-style)** — defer; env-var expansion is enough for now
- **Per-agent credential overrides at policy level** — defer; agents fully own their credential set
- **Config encryption at rest for the file itself** — the OS-level secret managers are the right layer; Kave doesn't re-implement them
