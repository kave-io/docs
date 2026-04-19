---
title: Core concepts
description: Understand the fundamental model of Kave.
sidebar:
  label: Overview
---

import { LinkCard, CardGrid } from "@astrojs/starlight/components";

Learn the concepts that power Kave: traces, policies, credentials, and more.

<CardGrid>
  <LinkCard
    title="Overview"
    description="What Kave does and why it matters."
    href="/concepts/01-overview/"
  />
  <LinkCard
    title="The three auths"
    description="Service, user, and delegation authentication."
    href="/concepts/02-the-three-auths/"
  />
  <LinkCard
    title="The policy pipeline"
    description="How requests flow through policy evaluation."
    href="/concepts/03-pipeline/"
  />
  <LinkCard
    title="Traces and spans"
    description="Observability primitives for agent actions."
    href="/concepts/04-traces-and-spans/"
  />
  <LinkCard
    title="Policies"
    description="Write rules to control agent behavior."
    href="/concepts/05-policies/"
  />
  <LinkCard
    title="Credentials"
    description="Manage secrets and service account keys."
    href="/concepts/06-credentials/"
  />
  <LinkCard
    title="Connectors"
    description="Integrations with LLMs, frameworks, and tools."
    href="/concepts/07-connectors/"
  />
  <LinkCard
    title="Cost and budget"
    description="Track and control spending."
    href="/concepts/08-cost-and-budget/"
  />
  <LinkCard
    title="Local-first"
    description="Why Kave runs on your machine."
    href="/concepts/09-local-first/"
  />
</CardGrid>
