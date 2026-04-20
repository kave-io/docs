---
title: Authentication
description: How Kave handles identity and credentials — and what it deliberately does not do.
sidebar:
  label: Authentication
diataxis: explanation
---

Kave is a policy layer, not a vault. We enforce *that* authentication happens
correctly; we do not want to be the system of record for secrets. This page
is the line in the sand.

## The three things Kave authenticates

Kave touches three distinct auth concerns. They use separate mechanisms and
should never be conflated.

| Concern | What it is | Where the secret lives |
|---|---|---|
| **User → daemon** | A human or CI authenticating to the Kave daemon | Session token issued by Kave, stored in `~/.kave/` |
| **Agent → daemon** | A running agent identifying itself to Kave | Agent token issued by Kave, held by the agent process |
| **Agent → external service** | An agent calling OpenAI, GitHub, Postgres, etc. | **Not Kave's problem** — see below |

The first two are small, scoped, and fully owned by Kave. The third is where
most of the "are you a vault?" confusion comes from, and it's where we draw
the line.

## What Kave does with outbound credentials

An agent calling Anthropic needs an Anthropic API key. Kave does **not** want
to be where that key lives. What Kave wants is a *named reference* it can
attach to a policy, so it can say "this agent, using the credential labelled
`anthropic-prod`, is allowed to call `messages` up to $100/month."

A credential in Kave is therefore a reference to a secret, not the secret
itself. We support four sources:

### 1. Environment variable (`source: env`)

The secret lives in an environment variable on whatever machine the daemon
runs on. Kave reads it at request time and forwards it upstream.

```yaml
credentials:
  - name: anthropic-prod
    connector: anthropic
    source: env
    env: ANTHROPIC_API_KEY
```

**This is the recommended default.** It leaves your existing secret-management
practices untouched — direnv, systemd environment files, Kubernetes secrets,
GitHub Actions secrets, whatever you already use. Kave is just a label.

### 2. External reference (`source: vault`)

The secret lives in a real secret manager — HashiCorp Vault, AWS Secrets
Manager, GCP Secret Manager, Kubernetes Secrets. Kave holds only the pointer.

```yaml
credentials:
  - name: github-prod
    connector: github
    source: vault
    ref: kv/data/kave/github-prod#token
```

**This is the recommended path for production deployments.** Rotation,
audit, RBAC on the secret itself — none of it is our job, and we're not
going to be as good at it as the specialised system already in your stack.

### 3. Pass-through (`source: passthrough`)

The caller provides the secret at request time — usually as an `Authorization`
header the agent sets itself. Kave validates the policy, then forwards the
request untouched. Kave never sees a stored secret.

```yaml
credentials:
  - name: caller-openai
    connector: openai
    source: passthrough
```

This is the most "Kave philosophy" option: we're entirely out of the custody
business. Use it when the agent already has its own credential management.

### 4. Encrypted local (`source: encrypted`) — **local dev only**

This is the one tier where Kave holds secret material. It exists so a
developer can run `kave credential create --source encrypted` on their
laptop and not have to set up Vault just to try the product.

- The secret is wrapped with AES-256-GCM using a master key derived from
  the local keyring (macOS Keychain, GNOME Keyring, Windows DPAPI).
- Never committed to `kave.yaml`. Created only through the CLI, which
  prompts for the value via stdin.
- The daemon refuses to start if the keyring is unavailable and there are
  encrypted credentials to unwrap.

**We do not recommend this for production.** The docs say so. The
`kave doctor` output says so. If you are running `source: encrypted` in
prod, you are using Kave as a vault and you should not be.

## What Kave deliberately does not do

These are out of scope. Not "not yet" — not ever, as a matter of design.

- **We do not rotate external secrets.** Your secret manager does that. Kave
  reads the new value next time it's requested.
- **We do not broker SSO or OIDC for external services.** If an agent needs
  an OAuth token for Google, that dance happens outside Kave. We can hold
  the resulting refresh token as a credential reference, but we don't
  implement the flow.
- **We do not provide a secrets API.** There is no `GET /secrets/:name`
  endpoint. Credentials are opaque by design: you can list them, see their
  metadata, test them, and revoke them. You cannot retrieve the value.
- **We do not replace your keyring, Vault, or Kubernetes Secrets.** If Kave
  is the only place your secret lives, you have made a mistake. The only
  exception is the local encrypted tier above, which is explicitly a
  dev-loop convenience.
- **We do not encrypt the `kave.yaml` config file.** The file holds
  references, not secrets. If you find yourself wanting to encrypt it,
  something has gone wrong upstream.

## Security guarantees we do make

For the narrow surface Kave *does* own:

- **User and agent tokens are never stored in plaintext.** Only the SHA-256
  hash is persisted; the raw token is shown once at creation.
- **Credential blobs in the encrypted tier are AES-256-GCM.** The wrapping
  key lives in the OS keyring, not on disk alongside the data.
- **Every mutation is audited.** Creation, rotation, revocation, and
  deletion of tokens and credentials all produce append-only audit records.
- **The daemon refuses insecure configurations.** Credentials sourced from
  `file:` must have `0600` or tighter permissions. `source: encrypted`
  without a reachable keyring is a hard startup failure.
- **Secrets never appear in logs, traces, or `kave apply` output.** The only
  context where a raw secret value flows through Kave at all is the brief
  moment between reading the source and forwarding to the upstream service.
  It is not logged, not traced, and not retained.

## The one-sentence philosophy

> Kave knows **which** credential to use and **whether** a policy permits
> its use — it does not want to know, keep, or serve the credential itself.
