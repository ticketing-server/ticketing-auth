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

No test files exist yet. `tsconfig.json` anticipates `tests/**/*.ts` and `vitest.config.ts`; `mongodb-memory-server` and `supertest` are installed for integration tests.

## Architecture

Layered with manual dependency injection:

- `src/index.ts` — bootstrap: `loadEnv` → `createContainer` → `connectDatabase` → `createApp` → listen, with graceful SIGTERM/SIGINT shutdown.
- `src/container.ts` — the composition root; wires `MongoUserRepository`, `PasswordService`, `JwtService`, `AuthService`, `AuthController`. New dependencies are added here, and `Container` type is inferred from it.
- `src/app.ts` — `createApp(env, container)` builds the Express app (helmet, 16kb JSON limit, `cookie-session`, rate limiter on signup/signin, 404, JSON-parse error mapping, then shared `errorHandler`). It takes its dependencies as arguments, so it can be tested without a real server.
- Request flow: `routes/` (validate with zod schemas from `schemas/`) → `controllers/` → `services/` → `repositories/` (Mongoose models in `models/`).
- `interfaces/` define `UserRepository` and `PasswordHasher`; services depend on these, not on concrete classes.
- Authentication: the JWT is stored in the cookie session (`req.session.jwt`); the `currentUser` middleware verifies it and sets `req.currentUser` (typed in `src/types/express.d.ts`), clearing the session if invalid.
- Env config is zod-validated in `config/env.ts`; required: `MONGO_URI`, `JWT_SECRET` (≥32 chars), `JWT_ISSUER`, `JWT_AUDIENCE`. In production `COOKIE_SECURE` must be `true`.

## Shared package

`@ticketing-server/common` is installed from a local tarball (`file:../ticketing-server-common-0.1.0.tgz`, one directory above this repo). It provides `JwtService`, `errorHandler`, `validateRequest`, and the error classes (`BadRequestError`, `NotAuthorizedError`, `NotFoundError`). The tarball must exist for `npm install` to work.

## Conventions

- Relative imports use the `.js` extension (NodeNext + `verbatimModuleSyntax`); use `import type` for type-only imports.
- Each directory has an `index.ts` barrel.
- `noUncheckedIndexedAccess` is on.
