# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`ticketing-auth` is the authentication microservice of a ticketing system (Express 5 + MongoDB/Mongoose + TypeScript, ESM). It exposes signup/signin/signout/currentuser under `/api/users` plus `/health`. Code comments and user-facing error messages are written in Spanish; keep that convention.

Requires Node `>=24.21.0 <25` (see `.nvmrc`).

## Commands

- `npm run dev` — run with `tsx watch` loading `.env`
- `npm run build` / `npm start` — compile with `tsconfig.build.json` to `dist/`, then run
- `npm run typecheck`, `npm run lint` (zero warnings allowed), `npm run format:check`
- `npm test` — Vitest (`vitest run`); single test: `npx vitest run path/to/file.test.ts` or `-t "name"`
- `npm run check` — typecheck + lint + format check + tests; `npm run validate` adds build
- `npm run docs:generate` — regenerates `docs/openapi.json` (OpenAPI 3.1) from `src/docs/`; `docs:lint` runs Redocly (`redocly.yaml`); `docs:postman` regenerates `docs/postman/ticketing-auth.postman_collection.json`; `docs:build` runs all three

No test files exist yet. `tsconfig.json` anticipates `tests/**/*.ts` and `vitest.config.ts`; `mongodb-memory-server` and `supertest` are installed for integration tests.

## Architecture

Layered with manual dependency injection:

- `src/index.ts` — bootstrap: `loadEnv` → `createContainer` → `connectDatabase` → `createApp` → listen, with graceful SIGTERM/SIGINT shutdown.
- `src/container.ts` — the composition root; wires `MongoUserRepository`, `PasswordService`, `JwtService`, `AuthService`, `AuthController`. New dependencies are added here, and `Container` type is inferred from it.
- `src/app.ts` — `createApp(env, container)` builds the Express app (helmet, 16kb JSON limit, `cookie-session`, rate limiter on signup/signin, health and auth routers, Swagger UI only when `NODE_ENV=development`, 404, JSON-parse error mapping, then shared `errorHandler`). It takes its dependencies as arguments, so it can be tested without a real server.
- `src/constants/` — route path constants (`GENERAL_ROUTES_PATH`, `AUTH_ROUTES_PATH`, `HEALTH_ROUTES_PATH`, `ROUTES_PATH`); use them instead of string literals for routes.
- `src/docs/` — OpenAPI documentation: `openapi.registry.ts` (zod-to-openapi registry), `auth.openapi.ts` / `error.openapi.ts` (operations and error schemas), `openapi.config.ts` (document generator), `swagger.ts` (serves `/api/docs` and `/api/docs/openapi.json` from `docs/openapi.json`). `scripts/generate-openapi.ts` writes the generated files. After changing routes or schemas, update `src/docs/` and run `npm run docs:build`.
- Request flow: `routes/` (validate with zod schemas from `schemas/`) → `controllers/` → `services/` → `repositories/` (Mongoose models in `models/`).
- `interfaces/` define `UserRepository` and `PasswordHasher`; services depend on these, not on concrete classes.
- Authentication: the JWT is stored in the cookie session (`req.session.jwt`); the `currentUser` middleware verifies it and sets `req.currentUser` (typed in `src/types/express.d.ts`), clearing the session if invalid.
- Env config is zod-validated in `config/env.ts`; required: `MONGO_URI`, `JWT_SECRET` (≥32 chars), `JWT_ISSUER`, `JWT_AUDIENCE`. In production `COOKIE_SECURE` must be `true`.

## Shared packages

`@ticketing-server/common` (`^0.1.0`) is installed from the GitHub Packages registry (`.npmrc` maps the `@ticketing-server` scope to `https://npm.pkg.github.com`). Installing requires a GitHub token with `read:packages` configured in the user-level `~/.npmrc`; never commit tokens. It provides `JwtService`, `errorHandler`, `validateRequest`, and the error classes (`BadRequestError`, `NotAuthorizedError`, `NotFoundError`).

Lint and format rules come from `@ticketing-server/eslint-config` (`eslint.config.js` uses its `node` preset) and `@ticketing-server/prettier-config` (`prettier.config.js` re-exports it).

## Conventions

- Relative imports use the `.js` extension (NodeNext + `verbatimModuleSyntax`); use `import type` for type-only imports.
- Each directory has an `index.ts` barrel.
- `noUncheckedIndexedAccess` is on.
