# Frontend

Web app for The Scandinavian Method: Next.js (pages router), React 18, TypeScript and Tailwind CSS.

## Setup

1. Use Node 20 or later and run `npm ci`.
2. Copy `.env.example` to `.env` and fill it in. Every `NEXT_PUBLIC_` value is public.
3. Start the API (see `../Backend`), then run `npm run dev`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build`, `npm start` | Production build and server |
| `npm run typecheck` | Check types |
| `npm run lint` | Lint |
| `npm test` | Unit tests |

## Structure

| Folder | Responsibility |
| --- | --- |
| `pages` | One file per URL: page title and one view |
| `middleware.ts` | Sends visitors to the area of their role. The API does the real access control |
| `src/views` | Screens: load data, hold state |
| `src/components` | Reusable parts of screens |
| `src/hooks` | Shared state logic |
| `src/contexts` | The session |
| `src/domain` | Product rules, free of React and HTTP |
| `src/api` | All requests to the API |
| `src/libs` | Constants, types and small helpers |

`src/components/RichText.tsx` is the only place that renders stored HTML, after sanitising it.
Security headers, including the Content Security Policy, are in `next.config.js`. A new external host must be added there.
