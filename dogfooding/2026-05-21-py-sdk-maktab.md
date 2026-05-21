# Python SDK + Maktab Dogfood Notes - 2026-05-21

## What worked

- Generated Python gRPC stubs were already present under `sdk/py/kave/{control,runtime,audit,common}` and import cleanly after the SDK client rewrite.
- The sync client surface fits Django better than forcing `asyncio.run` around DRF views.
- The Django integration can remain thin: settings loader, singleton client, decorators, DRF hooks, and an idempotent management command.

## Friction

- The published/package-resolved `kave-sdk[django]` dependency is not available locally at `0.1.0` yet, so Maktab validation used `PYTHONPATH=/home/ali/Projects/kave/sdk/py` instead of a real package install.
- Maktab's current virtualenv is missing `pgvector`, so `manage.py check` cannot complete independently of Kave. Syntax checks for the edited Maktab files pass.
- There is no existing Maktab compose stack in the backend checkout, so the Kave integration adds a focused `docker-compose.kave.yml` rather than modifying an existing compose file.
- Kave currently lacks a single budget-check RPC. `@kave_budget` validates that the agent budget exists by calling `GetBudget`; enforcement remains server/proxy-side.
- The LLM proxy needs a Kave-issued agent token. The Maktab integration caches one runtime token per process, issued through the Django helper.

## Follow-up

- Once Plan 02 publishes the SDK, replace local `PYTHONPATH` validation with `uv sync && uv run python manage.py check` in Maktab.
- Add a first-class budget/admission RPC if Django/DRF apps need preflight budget denial before hitting the proxy.
- Add a real Maktab deploy hook for `python manage.py kave_reconcile` when the deployment pipeline is available.
