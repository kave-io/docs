---
title: Guides & tutorials
description: How-to guides for common Kave workflows.
sidebar:
  label: Overview
---

import { LinkCard, CardGrid } from "@astrojs/starlight/components";

Step-by-step guides for shipping agents, managing configuration, and operating Kave.

<CardGrid>
  <LinkCard
    title="Ship your first agent"
    description="From setup to production deployment."
    href="/guides/ship-your-first-agent/"
  />
  <LinkCard
    title="Write a kave.yaml"
    description="Configure agents, credentials, and policies."
    href="/guides/write-a-kave-yaml/"
  />
  <LinkCard
    title="Debug a blocked action"
    description="Understand and troubleshoot policy violations."
    href="/guides/debug-a-blocked-action/"
  />
  <LinkCard
    title="Rotate a credential"
    description="Update secrets safely without downtime."
    href="/guides/rotate-a-credential/"
  />
  <LinkCard
    title="Set a monthly budget"
    description="Define and monitor spending limits."
    href="/guides/set-a-monthly-budget/"
  />
  <LinkCard
    title="Migrate from SQLite to PostgreSQL"
    description="Scale from local to cloud storage."
    href="/guides/migrate-from-sqlite-to-postgres/"
  />
  <LinkCard
    title="Export traces to OpenTelemetry"
    description="Send Kave traces to your observability platform."
    href="/guides/export-traces-to-otel/"
  />
  <LinkCard
    title="Self-host Kave"
    description="Deploy on your own infrastructure."
    href="/guides/self-host-kave/"
  />
</CardGrid>
