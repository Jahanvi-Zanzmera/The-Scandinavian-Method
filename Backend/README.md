# Backend

REST API for The Scandinavian Method: Express 4, TypeScript, MongoDB (Mongoose), Stripe, SendGrid and S3.

## Setup

1. Use Node 16 or later and run `npm ci`.
2. Copy `.env.example` to `.env` and fill it in. The server lists missing settings and refuses to start without them.
3. Create the first admin: `ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run create-admin`.
4. Run `npm run serve`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run serve` | Development server with reload |
| `npm run build` | Compile to `build/` |
| `npm run serve-build` | Run the compiled server |
| `npm run typecheck` | Check types, including tests |
| `npm run lint` | Lint, including tests |
| `npm test` | Unit and route tests. No database or network needed |

## Structure

| Folder in `app/` | Responsibility |
| --- | --- |
| `routes` | Maps URLs to guards and controllers |
| `middleware` | Authentication guards, rate limits, upload limits, error handler |
| `controllers` | Validate input, call one service, send the response |
| `services` | Application work: database access, email, payments |
| `domain` | Product rules, isolated from HTTP |
| `models` | Mongoose schemas |
| `interfaces` | Shared types |
| `utils` | Small helpers without product knowledge |
| `configurations` | Environment settings and third-party clients |

Dependencies point downwards: routes → controllers → services → domain and models.

## Responses

Success: `{ "status": true, "message": string, "data": ... }`. Failure: `{ "status": false, "message": string }`.
`GET /financial` is the exception and returns a plain array.

## Deployment

Bitbucket Pipelines builds `build.zip` for AWS CodeDeploy. The pipeline compares `env-keys-array.txt` with the
environment repository and stops when the keys differ, so change both together.
