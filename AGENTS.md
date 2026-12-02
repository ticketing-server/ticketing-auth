# Repository Guidelines

## Project Structure

This TypeScript ESM service uses Express and MongoDB through Mongoose. `src/index.ts` starts the server, `src/app.ts` builds the Express app, and `src/container.ts` wires dependencies. Routes use Zod schemas in `src/schemas/` and delegate to controllers, services, and repositories. Mongoose models live in `src/models/`. Route paths are centralized in `src/constants/`. Authentication endpoints are mounted under `/api/users`, and the health endpoints are under `/health`. OpenAPI sources live in `src/docs/`, `scripts/generate-openapi.ts` generates `docs/openapi.json` and the Postman collection, and `redocly.yaml` configures API linting. In development, Swagger UI is served at `/api/docs`.

## Local Development and Validation

Use Node 24.21.0 from `.nvmrc`. `@ticketing-server/common`, `@ticketing-server/eslint-config`, and `@ticketing-server/prettier-config` come from GitHub Packages (see `.npmrc`); configure a GitHub token with `read:packages` in your user-level `~/.npmrc` before running `npm ci`. Create a local `.env` with `MONGO_URI`, `JWT_SECRET` (at least 32 characters), `JWT_ISSUER`, and `JWT_AUDIENCE`. Keep secrets out of Git. Production requires `COOKIE_SECURE=true`.

- `npm run dev` loads `.env` and watches source files with tsx.
- `npm run build` cleans and compiles to `dist/`. With environment variables set, `npm start` runs the compiled service.
- `npm run check` runs TypeScript, ESLint, Prettier, and Vitest checks. `npm run validate` also builds the service.
- `npm run docs:generate`, `docs:lint`, and `docs:postman` regenerate and lint the OpenAPI document and Postman collection; `npm run docs:build` runs all three. Run it after changing routes or schemas.

## Coding Style

Use two spaces, single quotes, LF line endings, and no semicolons; ESLint and Prettier rules come from the shared `@ticketing-server/*-config` packages. Use the route constants from `src/constants/` instead of string literals. Use `.js` extensions on relative imports and `import type` for type-only imports. Follow the existing filenames, such as `auth.service.ts` and `current-user.middleware.ts`. Write code comments and user-facing error messages in Spanish. ESLint treats warnings as failures. Run `npm run format:check` to check formatting.

## Testing

Use Vitest and name new suites `*.test.ts`. The TypeScript configuration includes `tests/**/*.ts`, and the production build excludes tests. For HTTP integration tests, pass the app returned by `createApp` to Supertest and use `mongodb-memory-server` when persistence is needed. Run `npm test` once, `npm run test:watch` during development, or `npm run test:coverage` for a coverage report. The repository currently has no test files or configured coverage threshold.

## Commits and Pull Requests

Follow the Git history with short, descriptive Spanish commit subjects. In pull requests, summarize the behavior change, note any API or environment changes, report validation results, and link the issue when applicable.
