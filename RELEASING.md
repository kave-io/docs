# Releasing Kave

This page is the operational release path for Kave core and the SDKs.

## Prerequisites

- GitHub repository secrets are configured: `PYPI_API_TOKEN`.
- npm trusted publishing is enabled for `@kave-io/kave`.
- GitHub Actions has `contents: write`, `packages: write`, and `id-token:
  write` where the workflows request them.
- `cosign`, `syft`, Docker Buildx, QEMU, Go, Bun, Python, and `uv` are
  available in CI. Local rehearsals need `goreleaser`, `bun`, `uv`, and Docker.

## Release Order

1. Run a local rehearsal from `core/`.
2. Push the core tag (`vX.Y.Z`) and wait for the `release` workflow.
3. Verify the server image and CLI artifacts.
4. Push SDK tags only after the core release is good.
5. Publish or update docs after all tags are green.

## Local Rehearsal

From the core repo:

```bash
cd core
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
cd core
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

## Server-Only Docker Image

Use this when another app only needs the Kave daemon image.

### Local Tarball

Build a single-platform server image and save it as a Docker archive:

```bash
cd core
make docker-save-server VERSION=0.2.0 LOCAL_PLATFORM=linux/amd64
```

This writes:

```text
core/dist/images/kave-server-0.2.0-linux-amd64.tar
```

Copy that tarball to the host that will run Kave, then load and start it:

```bash
docker load -i kave-server-0.2.0-linux-amd64.tar
docker run -d --name kave-server \
  -p 18080:18080 \
  -p 19090:19090 \
  -v kave-data:/data \
  -e KAVE_DATA_DIR=/data \
  ghcr.io/kave-io/kave-server:0.2.0
```

For ARM hosts, build the ARM archive instead:

```bash
make docker-save-server VERSION=0.2.0 LOCAL_PLATFORM=linux/arm64
```

### Push To GHCR

Log in to GHCR with a GitHub token that has `write:packages`:

```bash
export GHCR_TOKEN=github_pat_...
echo "$GHCR_TOKEN" | docker login ghcr.io -u <github-username> --password-stdin
```

Build and push a versioned server-only image from `core/`:

```bash
cd core
export VERSION=0.2.0
export IMAGE=ghcr.io/kave-io/kave-server:$VERSION
docker buildx create --use --name kave-release 2>/dev/null || docker buildx use kave-release
docker buildx build --platform linux/amd64,linux/arm64 --target server -t "$IMAGE" --push .
```

Optional Arch Linux runtime image:

```bash
export IMAGE=ghcr.io/kave-io/kave-server:$VERSION-arch
docker buildx build --platform linux/amd64,linux/arm64 --target server-arch -t "$IMAGE" --push .
```

Run it:

```bash
docker run -d --name kave-server \
  -p 18080:18080 \
  -p 19090:19090 \
  -v kave-data:/data \
  -e KAVE_DATA_DIR=/data \
  ghcr.io/kave-io/kave-server:0.2.0
```

## Public Bind and Permissive Mode

Kave seeds a local/dev environment with `trust_mode: permissive`. That is useful
for local setup, but unsafe on a public bind address because unauthenticated
traffic can reach permissive environments.

If the server binds to `0.0.0.0`, `::`, or another non-loopback address and any
environment is permissive, startup fails unless this override is set:

```bash
KAVE_ALLOW_PERMISSIVE_PUBLIC=1
```

Use that override only for dev, sandbox, or private test networks. For production,
either bind Kave to loopback behind a trusted reverse proxy, or migrate the
environment to strict trust mode before exposing the service.

## SDKs

SDK releases are independent tags. Do them after the core server release has
passed, because the SDK workflows run tests against a freshly built Kave server.

Use the bump helper from the core repo:

```bash
cd core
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

The Go SDK tag publishes from `kave-io/go-sdk`, the Python SDK tag publishes
`kave-sdk` to PyPI, and the TypeScript SDK tag publishes `@kave-io/kave` to npm.
Keep the SDK changelog entry non-empty and remove `TODO` before pushing tags.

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
