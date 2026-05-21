# Releasing Kave

This page covers the tag-driven release flow for Kave server, CLI, SDKs, and
docs.

## Prerequisites

- GitHub repository secrets are configured: `PYPI_API_TOKEN`.
- npm trusted publishing is enabled for `@kave-io/kave`.
- GitHub Actions has `contents: write`, `packages: write`, and `id-token:
  write` where the workflows request them.
- `cosign`, `syft`, Docker Buildx, QEMU, Go, Bun, Python, and `uv` are
  available in CI. Local rehearsals need `goreleaser`, `bun`, `uv`, and Docker.

## Local Rehearsal

From the core repo:

```bash
make release-snapshot
```

This creates a snapshot server/CLI release plus SDK artifacts under `dist/`
without publishing.

To rebuild docs against a release candidate:

```bash
KAVE_DOCS_DIR=../docs KAVE_VERSION=v0.2.0-rc1 make docs-publish
```

## Server and CLI

Create and push a root release tag:

```bash
git tag -a v0.2.0 -m "Release v0.2.0"
git push origin v0.2.0
```

The `release` workflow builds server and CLI archives, `.deb` and `.rpm`
packages, multi-arch GHCR images, checksums, SBOMs, cosign signatures,
SLSA provenance, the compose tarball, `compose.yml`, and `install.sh`.

After CI finishes, verify:

```bash
docker run --rm --platform linux/amd64 ghcr.io/kave-io/kave-server:0.2.0-amd64 --version
docker run --rm --platform linux/arm64 ghcr.io/kave-io/kave-server:0.2.0-arm64 --version
curl -fsSL https://kave.io/install.sh | KAVE_VERSION=v0.2.0 sh
```

## SDKs

Use the bump helper from the core repo:

```bash
scripts/bump-sdk.sh go 0.1.0
scripts/bump-sdk.sh py 0.1.0
scripts/bump-sdk.sh ts 0.1.0
```

Edit each `CHANGELOG.md` entry before pushing. The release workflows reject
empty entries and entries that still contain `TODO`.

Push the annotated tags:

```bash
git push origin sdk/go/v0.1.0
git push origin sdk/py/v0.1.0
git push origin sdk/ts/v0.1.0
```

The Go SDK workflow tests the SDK, runs contract tests against a freshly built
server image, and verifies clean `go install` against the `sdk/go/vX.Y.Z`
module tag.

The Python SDK workflow builds and tests the wheel, signs artifacts with
sigstore, publishes `kave-sdk` to PyPI, attaches artifacts to the GitHub
Release, and emits SLSA provenance.

The TypeScript SDK workflow typechecks, tests, builds, publishes
`@kave-io/kave` to npm with provenance, attaches the packed tarball and SBOM,
and emits SLSA provenance.

## Compose

The root release attaches `kave-compose_<version>.tar.gz` with:

- `standalone-sqlite/`
- `standalone-postgres/`
- `sidecar/`

The standalone SQLite compose file is also published as `compose.yml` for
self-hosters who want:

```bash
curl -fsSL https://kave.io/compose.yml | docker compose -f - up -d
```
