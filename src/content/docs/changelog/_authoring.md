---
title: "Changelog Authoring Guide"
description: "How to write release notes for Kave changelog entries."
---

# Changelog authoring

Create entries under `docs/src/content/docs/changelog/`.

## File name

Use: `YYYY-MM-DD-short-slug.md`

Example: `2026-06-01-anthropic-python-sdk.md`

## Frontmatter contract

```yaml
---
title: "v0.2.0 — Anthropic connector, Python SDK"
date: 2026-06-01
authors: [ali]
excerpt: "One-paragraph summary suitable for the index page."
---
```

## Required sections

Every entry must contain these sections in order:

1. `## Highlights`
2. `## Breaking changes` (write `None` when there are no breaking changes)
3. `## Migration`
4. `## Downloads` (link to the GitHub release)

## Length and tone

- Keep entries under 600 words.
- Use factual release-note style.
- Avoid marketing language.
