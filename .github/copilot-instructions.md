# Copilot Instructions

## Project Overview

`ticketing-auth` is the authentication microservice for a ticketing system. It is an Express 5 and TypeScript ESM service backed by MongoDB through Mongoose. It exposes user authentication endpoints under `/api/users` and health endpoints under `/health`.

Use Node.js `24.21.0` (`.nvmrc`; supported range `>=24.21.0 <25`).

## Architecture

- `src/index.ts` loads and validates the environment, creates dependencies, connects to MongoDB, starts the HTTP server, and handles graceful shutdown.
- `src/app.ts` configures Express middleware and routes. `createApp(env, container)` accepts its dependencies so it can be tested without starting the server.
- `src/container.ts` is the composition root. Wire new dependencies here; the `Container` type is inferred from `createContainer`.
- Keep the request flow layered: `routes/` validate input with Zod schemas from `schemas/`, then delegate to `controllers/`, `services/`, and `repositories/`. Mongoose models belong in `models/`.
- Services depend on contracts in `interfaces/`, not concrete persistence or hashing implementations. Keep public response types in `dto/`.
- `src/constants/` holds route path constants (`GENERAL_ROUTES_PATH`, `AUTH_ROUTES_PATH`, `HEALTH_ROUTES_PATH`, `ROUTES_PATH`); use them instead of string literals.
- `src/docs/` contains the OpenAPI definitions (zod-to-openapi registry, auth and error operations, document generator) and the Swagger UI setup. `scripts/generate-openapi.ts` writes `docs/openapi.json`; `docs/postman/` holds the generated Postman collection; `redocly.yaml` configures linting.
- `src/config/env.ts` is the source of truth for environment validation. Required settings are `MONGO_URI`, `JWT_SECRET` (at least 32 characters), `JWT_ISSUER`, and `JWT_AUDIENCE`. In production, `COOKIE_SECURE` must be `true`.

## Authentication and HTTP Behavior

- `POST /api/users/signup` creates a user; `POST /api/users/signin` authenticates one. Both validate strict Zod request schemas and share a rate limiter (20 requests per 15 minutes).
- `POST /api/users/signout` clears the session. `GET /api/users/currentuser` verifies the session JWT and returns `{ "currentUser": ... }`, or `null` when unauthenticated.
- JWTs are stored in the `cookie-session` session as `req.session.jwt`. The `currentUser` middleware verifies the token and clears an invalid session.
- Passwords are hashed with Node.js `scrypt`; never return or log password hashes or credentials. User model password fields are excluded from queries by default.
- `/health/live` reports process liveness. `/health/ready` reports database readiness.
- Swagger UI is served at `/api/docs` (spec at `/api/docs/openapi.json`) only when `NODE_ENV=development`. Keep `src/docs/` and the generated files in `docs/` in sync with route and schema changes.
- Preserve the existing HTTP protections and behavior in `src/app.ts`, including Helmet, the 16 KB JSON body limit, cookie settings, proxy trust configuration, centralized error handling, and authentication rate limiting. Use the existing error classes and `errorHandler` from `@ticketing-server/common`.

## Shared Packages and Local Setup

`@ticketing-server/common` (`^0.1.0`) is installed from the GitHub Packages registry; `.npmrc` maps the `@ticketing-server` scope to `https://npm.pkg.github.com`, and a GitHub token with `read:packages` must be configured in the user-level `~/.npmrc` (never commit it). It provides JWT, request-validation, and shared error-handling utilities. ESLint and Prettier configuration comes from `@ticketing-server/eslint-config` and `@ticketing-server/prettier-config`.

Create a local `.env` with the required settings before running the service. Do not commit `.env` files, secrets, or credentials.

- `npm run dev` starts the service with `tsx`, watches source files, and loads `.env`.
- `npm run build` cleans and compiles the service to `dist/`; `npm start` runs the compiled service.
- `npm run typecheck`, `npm run lint`, and `npm run format:check` run the individual static checks.
- `npm test` runs Vitest. `npm run test:watch` runs it in watch mode; `npm run test:coverage` generates a coverage report.
- `npm run docs:generate` builds `docs/openapi.json`, `docs:lint` runs Redocly, `docs:postman` generates the Postman collection, and `docs:build` runs all three.
- `npm run check` runs type-checking, lint, formatting, and tests. `npm run validate` runs those checks and the production build.

## Code and Test Conventions

- Use TypeScript strict typing. Avoid `any`, non-null assertions, floating promises, and unchecked error handling; ESLint treats warnings as errors.
- Use NodeNext-compatible `.js` extensions for relative imports and `import type` for type-only imports. Keep ESM conventions and existing barrel files (`index.ts`) where present.
- Follow the repository formatting: two spaces, single quotes, no semicolons, and Prettier formatting.
- Keep code comments and user-facing error messages in Spanish, matching the existing application. This instruction file is written in English.
- Add focused Vitest tests named `*.test.ts`. For HTTP tests, pass the app from `createApp` to Supertest; use `mongodb-memory-server` when a test requires persistence. Do not introduce a real database dependency into tests that can use injected dependencies.
- There are currently no test files. Add tests for new behavior and regressions without creating unrelated test infrastructure.