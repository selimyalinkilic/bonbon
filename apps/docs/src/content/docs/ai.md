---
title: 'AI tooling'
description: 'llms.txt, llms-full.txt and a consumer skill for coding agents.'
---

bonbonUI publishes machine-readable docs so coding assistants use the real API instead of guessing. All of it is generated from the Custom Elements Manifest on every build, so it cannot drift from the code.

## llms.txt and llms-full.txt

- [`/llms.txt`](/llms.txt): a short index of every element.
- [`/llms-full.txt`](/llms-full.txt): install steps, theming, the test contract, the do and don't list, the tokens and the complete API of every element.
- [`/api.json`](/api.json): the same API as JSON.

Point your assistant at `llms-full.txt`, or add it as context.

## Consumer skill for Claude Code

The `bonbon-ui` package ships a skill at `skills/bonbon-ui`. It teaches an assistant how to install and theme the library, which elements exist, the test contract and the do and don't list.

To use it, copy the folder into your project:

```bash
mkdir -p .claude/skills
cp -r node_modules/bonbon-ui/skills/bonbon-ui .claude/skills/
```

The skill's component list and `data-state` table are generated from the manifest, so reinstalling after an upgrade refreshes them.
