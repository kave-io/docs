---
title: Configuration
description: Kave configuration files, layering, and schema reference.
sidebar:
  label: Overview
diataxis: reference
---

import { LinkCard, CardGrid } from "@astrojs/starlight/components";

Learn how to configure Kave through YAML files, environment variables, and the CLI.

<CardGrid>
  <LinkCard
    title="Layering"
    description="How configuration sources are merged and prioritized."
    href="/config/layering/"
  />
  <LinkCard
    title="Hot reload"
    description="Apply configuration changes without restarting."
    href="/config/hot-reload/"
  />
  <LinkCard
    title="Secrets"
    description="Store and manage sensitive configuration."
    href="/config/secrets/"
  />
  <LinkCard
    title="Environment variables"
    description="Use environment variables in configuration."
    href="/config/env-variables/"
  />
  <LinkCard
    title="Schema reference"
    description="Complete kave.yaml schema documentation."
    href="/config/reference/"
  />
</CardGrid>
