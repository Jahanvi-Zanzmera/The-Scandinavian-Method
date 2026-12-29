# The Scandinavian Method

A guided 90-day program with assessments, exercises, nutrition and stress content, an admin area and payments.

| Folder | Content |
| --- | --- |
| [`Backend`](Backend/README.md) | REST API: Express, TypeScript, MongoDB |
| [`Frontend`](Frontend/README.md) | Web app: Next.js, React, TypeScript |

Each folder is an independent npm project with its own README, checks and pipeline.
Rules for changes, also for AI assistants, are in [`CLAUDE.md`](CLAUDE.md).

Before a commit, run in each changed project:

```bash
npm run lint && npm run typecheck && npm test && npm run build
```
