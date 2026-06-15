# Kave Personas and ICP

**Status:** Draft canonical positioning
**Source:** Synthesized from Cloud plans, paid-feature roadmap, pricing copy, and developer docs.
**Purpose:** Keep product, docs, pricing, and sales language aligned around who Kave is for and what each segment buys.

---

## Positioning

Kave is the control plane for production AI agents. It sits between an agent and the tools, APIs, databases, models, and services the agent touches, adding observability, scoped permissions, output validation, budget enforcement, and auditability.

The core buyer pattern is:

- Developers adopt Kave because it makes agent behavior visible and controllable.
- Teams pay for Kave when agent workflows become production infrastructure.
- Enterprises buy Kave when agent infrastructure touches regulated data, real customers, procurement, or internal security review.

Core stays the lean self-hosted baseline. Cloud sells the multi-tenant, team, governance, compliance, and enterprise surfaces that only matter once multiple people, customers, or organizations depend on the system.

## Ideal Customer Profile

The strongest ICP is a technical team building AI agents that call real tools on behalf of real users or clients.

They usually have at least one of these traits:

- Agents are already in production or close to production.
- Agents touch external APIs, databases, CRMs, email, payment systems, or internal tools.
- Failures are costly because a wrong answer, wrong action, runaway cost, or broad credential can hurt a client or business workflow.
- The team needs traceability across model calls, tool calls, retries, costs, and policy decisions.
- The team is starting to face customer trust, security, compliance, or procurement questions.

Weak-fit customers are teams only experimenting with chatbots, teams with no tool-calling agents, or teams whose agent workflows have no operational, financial, or compliance risk yet.

## Persona 1: Solo Developer / Builder

**Plan fit:** Hobby / Free / Open Source

Solo developers want to get an agent working quickly without building observability, auth, cost tracking, and validation from scratch. They care about local-first setup, clear errors, SDKs, and a dashboard that works on their own machine.

They buy or adopt when:

- They need to inspect what an agent did during a run.
- They want basic trace viewing and token/cost tracking.
- They are proving a workflow before rolling it out to a client or team.
- They prefer self-hosting or open-source tools while the project is early.

Primary message:

> See and control every agent run without changing your stack.

## Persona 2: Freelancer / Agency / Client-Facing Builder

**Plan fit:** Startup

This persona ships agents for clients. Their problem is not just building the agent; it is making the agent trustworthy enough to hand to someone else. They need repeatable setup, client-specific projects, cost visibility, and enough governance to avoid surprises.

They buy when:

- They are delivering agent workflows to multiple clients.
- They need to debug client issues quickly.
- They cannot afford silent failures or runaway costs.
- They want to clone a proven configuration instead of rebuilding control logic for every project.

Primary message:

> Ship agents your clients can trust, with traces, budgets, and scoped credentials already built in.

## Persona 3: AI Product Team / Engineering Team

**Plan fit:** Team

AI product teams need governance once agents move from prototypes to shared production systems. Multiple developers, projects, environments, and stakeholders create a need for RBAC, retention, budgets, alerts, audit logs, and operational dashboards.

They buy when:

- Several people or teams work on the same agent platform.
- They need project-level cost dashboards and budget enforcement.
- They need to understand errors, policy blocks, retries, latency, and model spend.
- They need team-level governance without running a dedicated platform team.

Primary message:

> Govern production agents across teams, projects, budgets, and audit trails.

## Persona 4: Security / Compliance Buyer

**Plan fit:** Team / Enterprise

Security and compliance buyers care less about agent ergonomics and more about control, evidence, and risk reduction. They need scoped credentials, audit retention, exports, policy history, access logs, and evidence that the organization can explain what an agent did.

They buy or influence purchase when:

- Agents touch sensitive customer, financial, healthcare, enterprise, or internal data.
- A customer asks for audit evidence, SOC 2 posture, retention, access logs, or data controls.
- A broad API key or unmanaged tool access becomes unacceptable.
- The team needs SIEM export, long-term audit retention, or compliance evidence packs.

Primary message:

> Give security and compliance teams evidence for every agent action.

## Persona 5: Enterprise IT / Procurement

**Plan fit:** Enterprise

Enterprise IT and procurement care about deployment model, identity, isolation, support, and contractual guarantees. They are the buyers for SSO/OIDC/SAML, SCIM, private cloud, air-gapped or self-hosted deployments, data residency, BYOK, custom retention, VPC peering, SLAs, and dedicated support.

They buy when:

- The organization needs private cloud, on-prem, or air-gapped deployment.
- Procurement requires SSO, SCIM, SOC 2 reports, SLA, support commitments, or vendor review.
- Data residency, dedicated runtime cells, BYOK, or tenant isolation is mandatory.
- An enterprise contract justifies dedicated infrastructure work.

Primary message:

> Run agent governance inside your enterprise security, identity, and deployment boundaries.

## Buying Journey

Kave usually enters through developers, then expands through governance pressure.

1. A developer adopts Kave locally to trace and debug agent behavior.
2. A freelancer, startup, or product team uses it for client-facing or production agents.
3. The team adds budgets, alerts, RBAC, audit logs, and longer retention.
4. Security or compliance asks for evidence, exports, access control, and retention guarantees.
5. Enterprise IT asks for SSO, SCIM, data isolation, private deployment, SLA, and support.

This means developer experience is the top-of-funnel motion, but governance and compliance are the paid expansion motion.

## Segment-To-Feature Map

| Segment | Primary need | Features that matter |
|---|---|---|
| Solo developer | See and debug agent runs | Local-first setup, SDKs, trace viewer, basic cost tracking |
| Freelancer / agency | Deliver trustworthy client work | Projects, reusable config, trace history, cost dashboards, alerts |
| AI product team | Govern production usage | RBAC, SSO, budget enforcement, audit logs, webhooks, 90-day retention |
| Security / compliance | Reduce risk and produce evidence | Scoped credentials, audit retention, SIEM/S3 export, policy history, SOC 2 evidence packs |
| Enterprise IT | Fit enterprise deployment and identity requirements | SSO/OIDC/SAML, SCIM, private cloud, air-gapped support, BYOK, data residency, custom SLA |

## Pricing Alignment

- **Hobby / Free:** experiments, internal demos, solo builders, and local proof-of-concept work.
- **Startup:** freelancers and small teams shipping client-facing agents.
- **Team:** product and engineering teams that need governance, budgets, SSO/RBAC, audit trails, and longer retention.
- **Enterprise:** regulated deployments, private cloud, air-gapped support, custom retention, compliance exports, dedicated support, and on-prem options.

## Messaging Guardrails

Use developer-first language at the top of the funnel:

- Trace every run.
- Control every tool call.
- Stop malformed outputs before production.
- Track and enforce spend.
- Avoid shared credentials.

Use governance language for paid team expansion:

- Budgets, RBAC, audit logs, retention, alerts.
- Production agent governance.
- Cost, policy, and access control across teams.

Use enterprise language only when the buyer has enterprise constraints:

- SSO, SCIM, SOC 2 evidence, VPC peering, private cloud, air-gapped, BYOK, data residency, SLA.

Avoid leading with generic AI platform language. Kave is strongest when the agent touches real tools, real clients, real data, or real budgets.

## Open Questions

- Which verticals should be prioritized first: devtools/SaaS, agencies, healthcare, fintech, internal enterprise automation, or AI-native startups?
- Is Startup priced for freelancers/agencies, small product teams, or both?
- Should Team include SSO by default, or should SSO remain Enterprise-only until customer validation?
- Which five target customers should validate the Team pricing anchor?
- Which compliance artifact matters first: audit export, SOC 2 evidence pack, access review report, or SIEM integration?
