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
- `src/config/env.ts` is the source of truth for environment validation. Required settings are `MONGO_URI`, `JWT_SECRET` (at least 32 characters), `JWT_ISSUER`, and `JWT_AUDIENCE`. In production, `COOKIE_SECURE` must be `true`.

## Authentication and HTTP Behavior

- `POST /api/users/signup` creates a user; `POST /api/users/signin` authenticates one. Both validate strict Zod request schemas and share a rate limiter (20 requests per 15 minutes).
- `POST /api/users/signout` clears the session. `GET /api/users/currentuser` verifies the session JWT and returns `{ "currentUser": ... }`, or `null` when unauthenticated.
- JWTs are stored in the `cookie-session` session as `req.session.jwt`. The `currentUser` middleware verifies the token and clears an invalid session.
- Passwords are hashed with Node.js `scrypt`; never return or log password hashes or credentials. User model password fields are excluded from queries by default.
- `/health/live` reports process liveness. `/health/ready` reports database readiness.
- Preserve the existing HTTP protections and behavior in `src/app.ts`, including Helmet, the 16 KB JSON body limit, cookie settings, proxy trust configuration, centralized error handling, and authentication rate limiting. Use the existing error classes and `errorHandler` from `@ticketing-server/common`.

## Shared Package and Local Setup

`@ticketing-server/common` is installed from `../ticketing-server-common-0.1.0.tgz`; the tarball must be present one directory above this checkout when installing dependencies. It provides JWT, request-validation, and shared error-handling utilities.

Create a local `.env` with the required settings before running the service. Do not commit `.env` files, secrets, or credentials.

- `npm run dev` starts the service with `tsx`, watches source files, and loads `.env`.
- `npm run build` cleans and compiles the service to `dist/`; `npm start` runs the compiled service.
- `npm run typecheck`, `npm run lint`, and `npm run format:check` run the individual static checks.
- `npm test` runs Vitest. `npm run test:watch` runs it in watch mode; `npm run test:coverage` generates a coverage report.
- `npm run check` runs type-checking, lint, formatting, and tests. `npm run validate` runs those checks and the production build.

## Code and Test Conventions

- Use TypeScript strict typing. Avoid `any`, non-null assertions, floating promises, and unchecked error handling; ESLint treats warnings as errors.
- Use NodeNext-compatible `.js` extensions for relative imports and `import type` for type-only imports. Keep ESM conventions and existing barrel files (`index.ts`) where present.
- Follow the repository formatting: two spaces, single quotes, no semicolons, and Prettier formatting.
- Keep code comments and user-facing error messages in Spanish, matching the existing application. This instruction file is written in English.
- Add focused Vitest tests named `*.test.ts`. For HTTP tests, pass the app from `createApp` to Supertest; use `mongodb-memory-server` when a test requires persistence. Do not introduce a real database dependency into tests that can use injected dependencies.
- There are currently no test files. Add tests for new behavior and regressions without creating unrelated test infrastructure.