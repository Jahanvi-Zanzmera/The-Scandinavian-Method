# Rules for this repository

These rules are strict. They apply to every change, by people and AI assistants.
If a rule blocks the task, stop and ask. Do not work around it.

## Before you finish

1. Run `npm run lint && npm run typecheck && npm test && npm run build` in each project you changed. All must pass.
2. Report failures as they are. Never skip, delete or weaken a test, a lint rule or a type to get a pass.
3. Read your own diff. Remove debug code, unrelated changes and leftovers.

## Architecture

- Backend: `routes → controllers → services → domain / models`. Never import upwards.
  - Routes only map a URL to guards and a controller.
  - Controllers only validate input, call a service and send the response. No database, Stripe, S3 or email calls.
  - Services do the application work. They never use `req` or `res`.
- Frontend: `pages → views → components`. Requests go through `src/api`, never `axios` or `fetch` in a component.
- **Product rules live only in `Backend/app/domain` and `Frontend/src/domain`.** Calculations, scoring, pricing, selection,
  scheduling and decision rules are typed functions without HTTP, React or environment access. Keep calculations pure.
  Only a backend flow that has to load data may use a model.
- Never put a product rule, or a description of one, in a component, controller, route, model, comment, README or API example.
- A change to a domain function needs a test of the new behaviour.
- Reuse what exists before you add a file. Do not add an abstraction, option or dependency without a present need.

## Code

- TypeScript strict. No `any` (except in backend tests), `@ts-ignore` or non-null `!` to silence an error. Fix the type.
- At most 300 lines per file. Split by responsibility, not by size.
- No dead code, commented-out code, `console` calls or TODOs without an issue.
- Comments explain why, not what.
- Read environment variables only in `Backend/app/configurations/config.ts`, `Backend/app/scripts` and `Frontend/src/libs/constants.ts`
  (build settings: `Frontend/next.config.js`).
- A new backend setting goes into `config.ts`, `.env.example` and `env-keys-array.txt` together.
- Backend errors: throw an `HttpException`. The error handler writes the response. Never send `error.message` of an unknown error.
- Frontend errors: `src/api/client.ts` shows them. API functions return `undefined` on failure, so check the result.

## Security

- Never commit secrets, `.env` files, keys, tokens, customer data or real email addresses. Never print them in logs or CI.
- If you find a secret, report its location and type without its value, and ask for it to be rotated.
- Every new route needs an explicit guard. `tests/security/authorization.test.ts` lists every route and fails for a route without a decision.
- Users only reach their own data. Take the user id from the verified token, never from the request.
- Validate and convert every input in the controller. Never pass `req.body` or `req.query` into a query. Escape text used in a regular expression.
- Prices, payment state, roles and progress come from the server or Stripe, never from the browser.
- Verify the signature of every webhook, and make its handling safe to repeat.
- Never return password hashes, tokens or whole database documents of a user.
- Render stored HTML only with `RichText`. Never use `dangerouslySetInnerHTML` elsewhere.
- Uploads: check type, content and size on the server.
- Do not loosen CORS, the Content Security Policy, cookies or rate limits without approval.
- Run `npm audit` when you add or update a dependency.

## Git

- Small commits with a clear message in the imperative. No AI co-author lines.
- Never push, deploy, rewrite history or change production data without explicit approval.
