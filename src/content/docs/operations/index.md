---
title: Operations & self-hosting
description: Deployment, scaling, and operational guidance.
sidebar:
  label: Overview
diataxis: how-to
---

import { LinkCard, CardGrid } from "@astrojs/starlight/components";

Deploy, operate, and scale Kave in production.

<CardGrid>
  <LinkCard
    title="Deployment"
    description="Deploy Kave on your infrastructure."
    href="/operations/deployment/"
  />
  <LinkCard
    title="PostgreSQL backend"
    description="Configure and manage PostgreSQL for scale."
    href="/operations/postgres-backend/"
  />
  <LinkCard
    title="Backup and restore"
    description="Back up and recover Kave data."
    href="/operations/backup-and-restore/"
  />
  <LinkCard
    title="Audit and compliance"
    description="Audit logs and compliance features."
    href="/operations/audit-compliance/"
  />
  <LinkCard
    title="Observability"
    description="Monitoring, logging, and metrics."
    href="/operations/observability/"
  />
  <LinkCard
    title="Security hardening"
    description="Best practices for secure deployments."
    href="/operations/security-hardening/"
  />
</CardGrid>
