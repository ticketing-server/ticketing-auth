# Repository Guidelines

## Project Structure

This TypeScript ESM service uses Express and MongoDB through Mongoose. `src/index.ts` starts the server, `src/app.ts` builds the Express app, and `src/container.ts` wires dependencies. Routes use Zod schemas in `src/schemas/` and delegate to controllers, services, and repositories. Mongoose models live in `src/models/`. Authentication endpoints are mounted under `/api/users`, and the health endpoint is `/health`.

## Local Development and Validation

Use Node 24.21.0 from `.nvmrc`. Place `ticketing-server-common-0.1.0.tgz` one directory above the checkout before running `npm ci`. Create a local `.env` with `MONGO_URI`, `JWT_SECRET` (at least 32 characters), `JWT_ISSUER`, and `JWT_AUDIENCE`. Keep secrets out of Git. Production requires `COOKIE_SECURE=true`.

- `npm run dev` loads `.env` and watches source files with tsx.
- `npm run build` cleans and compiles to `dist/`. With environment variables set, `npm start` runs the compiled service.
- `npm run check` runs TypeScript, ESLint, Prettier, and Vitest checks. `npm run validate` also builds the service.

## Coding Style

Use two spaces, single quotes, LF line endings, and no semicolons. Use `.js` extensions on relative imports and `import type` for type-only imports. Follow the existing filenames, such as `auth.service.ts` and `current-user.middleware.ts`. Write code comments and user-facing error messages in Spanish. ESLint treats warnings as failures. Run `npm run format:check` to check formatting.

## Testing

Use Vitest and name new suites `*.test.ts`. The TypeScript configuration includes `tests/**/*.ts`, and the production build excludes tests. For HTTP integration tests, pass the app returned by `createApp` to Supertest and use `mongodb-memory-server` when persistence is needed. Run `npm test` once, `npm run test:watch` during development, or `npm run test:coverage` for a coverage report. The repository currently has no test files or configured coverage threshold.

## Commits and Pull Requests

Follow the Git history with short, descriptive Spanish commit subjects. In pull requests, summarize the behavior change, note any API or environment changes, report validation results, and link the issue when applicable.
