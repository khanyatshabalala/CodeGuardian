# Coding Standards

This document defines how code should be written across the CodeGuardian codebase. Following these standards keeps the code consistent, readable, and maintainable — for everyone who works on it, including future you.

---

## Table of Contents

- [General Principles](#general-principles)
- [Architecture Principles](#architecture-principles)
- [File and Folder Structure](#file-and-folder-structure)
- [Naming Conventions](#naming-conventions)
- [TypeScript](#typescript)
- [Component Design](#component-design)
- [State Management](#state-management)
- [API Design Standards](#api-design-standards)
- [Formatting](#formatting)
- [Imports](#imports)
- [Comments](#comments)
- [Functions](#functions)
- [Error Handling](#error-handling)
- [Logging Standards](#logging-standards)
- [Security Standards](#security-standards)
- [Environment Variables](#environment-variables)
- [Testing Standards](#testing-standards)
- [Git Standards](#git-standards)
- [Definition of Done](#definition-of-done)

---

## General Principles

- **Small, focused files.** One responsibility per file.
- **Meaningful names.** Names should explain intent, not implementation.
- **No magic numbers or strings.** Use named constants.
- **Consistency over cleverness.** Write code that is easy to read, not impressive to write.
- **Leave things better than you found them.** Small improvements are always welcome.

---

## Architecture Principles

These principles explain why the codebase is structured the way it is. Understanding them helps you make decisions that fit the architecture, not just follow rules mechanically.

- **Feature cohesion.** Code that changes together lives together. A feature's components, hooks, services, and types are co-located in one folder. This makes it easy to understand a feature in full without navigating across the project.
- **Shared code earns its place.** Code only moves to `shared/` when it is genuinely used by more than one feature. Premature sharing creates coupling that is hard to undo.
- **Thin boundaries.** Lambda handlers and React pages are entry points, not logic containers. They receive a request, call a service, and return a result. Business logic belongs in services.
- **Explicit dependencies.** Avoid implicit global state. Prefer passing dependencies as arguments or through context — it makes code easier to test and reason about.
- **Fail loudly.** Unexpected states should throw or log, never be silently swallowed. This is especially important in Lambda functions where silent failures are hard to detect.
- **Infrastructure is code.** AWS resources (Lambda, DynamoDB, EventBridge, SNS) are defined in code. No manual console changes that aren't reflected in the codebase.

---

## File and Folder Structure

Code is organised by **feature**, not by type. Each feature folder contains everything that belongs to that feature — its components, hooks, services, and types — so that related code lives together and can be understood or changed without jumping across the project.

### Frontend

```
frontend/
  src/
    app/
      routes/           # Route definitions and lazy-loaded page imports
      providers/        # App-level context providers (auth, theme, query client)
      layouts/          # Shell layouts (authenticated layout, public layout)

    features/
      auth/             # GitHub OAuth, session, login
        components/
        hooks/
        services/
        types/
      repositories/     # Repository selection and monitoring
        components/
        hooks/
        services/
        types/
      health/           # Health scores, category breakdowns, history
        components/
        hooks/
        services/
        types/
      findings/         # Individual findings per repository
        components/
        hooks/
        services/
        types/
      alerts/           # User alerts and notifications
        components/
        hooks/
        services/
        types/

    shared/
      components/       # UI components used across multiple features
      hooks/            # Hooks used across multiple features
      utils/            # Pure utility functions
      types/            # Types shared across features
      constants/        # App-wide constants
```

**Why `app/` instead of `pages/`:** `app/` separates the application shell (routing, providers, layouts) from business features. Routes and providers are infrastructure concerns; they don't belong inside `features/` or `shared/`.

### Backend

```
backend/
  src/
    features/
      auth/             # GitHub OAuth, user creation, session management
        handler.ts
        service.ts
        repository.ts
        types.ts
      repositories/     # Repository discovery and monitoring
        handler.ts
        service.ts
        repository.ts
        types.ts
      health/           # Health score calculation and history
        handler.ts
        service.ts
        repository.ts
        types.ts
      findings/         # Scan findings storage and retrieval
        handler.ts
        service.ts
        repository.ts
        types.ts
      alerts/           # Alert creation and SNS publishing
        handler.ts
        service.ts
        types.ts
      scanner/          # Repository scanning and EventBridge integration
        handler.ts
        service.ts
        types.ts

    shared/
      utils/            # Shared utility functions
      types/            # Types shared across features
      config/           # Environment config (see Environment Variables)
```

### Rules

- One component per file.
- Each feature folder is self-contained. If code is used by more than one feature, move it to `shared/`.
- `app/` (frontend) contains only routing, providers, and layouts — no business logic.
- Lambda handlers (`handler.ts`) are thin entry points. Business logic belongs in `service.ts`.

---

## Naming Conventions

| Thing | Convention | Example |
|-------|-----------|---------|
| Files (components) | PascalCase | `HealthScore.tsx` |
| Files (utils, hooks) | camelCase | `useRepositories.ts` |
| Variables | camelCase | `healthScore` |
| Functions | camelCase | `calculateHealthScore()` |
| Constants | UPPER_SNAKE_CASE | `MAX_REPOSITORIES` |
| Types / Interfaces | PascalCase | `RepositoryHealth` |
| Enums | PascalCase | `FindingSeverity` |
| CSS classes | kebab-case | `health-score-card` |

---

## TypeScript

- **Always type function parameters and return values.**
- **Avoid `any`.** Use `unknown` and narrow the type instead.
- **Prefer interfaces for object shapes**, types for unions and primitives.
- **Use enums for fixed sets of values** (e.g. severity levels, scan statuses).

```typescript
// ✅ Good
interface Repository {
  id: string;
  name: string;
  healthScore: number;
}

function getHealthScore(repository: Repository): number {
  return repository.healthScore;
}

// ❌ Avoid
function getHealthScore(repo: any): any {
  return repo.healthScore;
}
```

---

## Component Design

- **Separate display from logic.** A component that fetches data, transforms it, and renders it is doing too much. Use a custom hook for data fetching and pass the result as props to a presentational component.
- **Keep components small.** If a component's JSX is hard to scan, extract a child component.
- **Props interfaces are explicit.** Define a named interface for every component's props — no inline object types.
- **Avoid prop drilling beyond two levels.** If you are passing props through two or more intermediaries, use context or lift the state.
- **No business logic in components.** Calculations, transformations, and API calls belong in hooks or services, not inside the component body.

```typescript
// ✅ Good — logic in hook, component only renders
function RepositoryHealthCard({ repositoryId }: { repositoryId: string }) {
  const { health, isLoading } = useRepositoryHealth(repositoryId);

  if (isLoading) return <Spinner />;
  return <HealthScore score={health.score} categories={health.categories} />;
}

// ❌ Avoid — fetching and rendering mixed together
function RepositoryHealthCard({ repositoryId }: { repositoryId: string }) {
  const [health, setHealth] = useState(null);
  useEffect(() => {
    fetch(`/repositories/${repositoryId}/health`).then(r => r.json()).then(setHealth);
  }, [repositoryId]);
  // ...
}
```

---

## State Management

- **Local state first.** Use `useState` for state that only one component needs. Only promote state upward when a sibling or parent genuinely needs it.
- **Server state is not application state.** Data fetched from the API (repositories, health scores, findings) lives in a server-state library (React Query). Do not put API responses in `useState` or a global store.
- **Global client state is for session-scoped data only.** Things like the authenticated user and UI preferences (theme, sidebar open/closed) are appropriate for a global store. Business data is not.
- **Derived state is not stored.** If a value can be calculated from existing state, calculate it at render time — don't store it separately and keep it in sync.

```typescript
// ✅ Good — derived value computed, not stored
const criticalFindings = findings.filter(f => f.severity === 'HIGH');

// ❌ Avoid — duplicated state that can drift
const [criticalFindings, setCriticalFindings] = useState([]);
useEffect(() => {
  setCriticalFindings(findings.filter(f => f.severity === 'HIGH'));
}, [findings]);
```

---

## API Design Standards

These standards apply to all endpoints exposed through API Gateway.

- **Use resource-oriented URLs.** URLs identify resources, not actions. Use HTTP methods to express the action.

```
✅ GET    /repositories/:id/findings
✅ POST   /repositories
✅ DELETE /repositories/:id

❌ POST   /getFindings
❌ POST   /addRepository
```

- **Version the API.** All endpoints live under `/v1`. Breaking changes require a new version prefix.
- **Return consistent error shapes.** Every error response uses the same envelope (see Error Handling).
- **Use appropriate HTTP status codes.** `200` for success, `201` for created, `204` for no content, `400` for bad input, `401` for unauthenticated, `403` for unauthorised, `404` for not found, `500` for server error. Never return `200` with an error body.
- **Validate all input at the handler.** Lambda handlers validate request shape before passing data to the service layer. Use a schema validation library (e.g. Zod) rather than manual checks.
- **Paginate list endpoints.** Any endpoint that returns a collection supports `limit` and `nextToken` query parameters. Never return unbounded lists.

---

## Formatting

- **Indentation:** 2 spaces
- **Quotes:** Single quotes for strings
- **Semicolons:** Always
- **Line length:** 100 characters max
- **Trailing commas:** Yes (ES5 style)

Use Prettier for automatic formatting. Config is in `.prettierrc`.

---

## Imports

Order imports as follows:

1. External libraries (`react`, `aws-sdk`, etc.)
2. Internal modules (absolute paths)
3. Relative imports

Separate each group with a blank line.

```typescript
import React from 'react';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';

import { calculateScore } from 'features/health/service';

import { Repository } from '../types';
```

---

## Comments

- **Don't comment what the code does.** Comment why, when it isn't obvious.
- **Remove commented-out code** before merging. Use git history instead.
- **Use JSDoc** on exported functions and types.

```typescript
/**
 * Calculates a health score (0–100) for a repository
 * based on dependency age, security findings, and activity.
 */
export function calculateHealthScore(findings: Finding[]): number {
  // ...
}
```

---

## Functions

- **Keep functions short.** If a function needs a scroll to read, it's doing too much.
- **One responsibility per function.**
- **Prefer pure functions** where possible (same input → same output, no side effects).
- **Name functions as verbs:** `getRepository`, `calculateScore`, `sendAlert`.

---

## Error Handling

- **Never silently swallow errors.** Log or rethrow.
- **Use typed errors** where possible.
- **In Lambda functions**, always return an appropriate HTTP status code — never let an unhandled error return a 200.

```typescript
try {
  const result = await scanRepository(repositoryId);
  return { statusCode: 200, body: JSON.stringify(result) };
} catch (error) {
  console.error('Repository scan failed:', error);
  return { statusCode: 500, body: JSON.stringify({ message: 'Scan failed' }) };
}
```

---

## Logging Standards

CloudWatch is the primary log destination for all Lambda functions. Logs that are inconsistent or unstructured are hard to search and alert on.

- **Use structured JSON logging.** Log objects, not concatenated strings. CloudWatch Logs Insights queries work on JSON fields.
- **Every log entry includes context.** At minimum: `service`, `function`, `requestId`, and any relevant resource IDs (e.g. `repositoryId`, `userId`).
- **Use consistent severity levels:** `INFO` for normal operations, `WARN` for unexpected but recoverable states, `ERROR` for failures that need attention.
- **Never log secrets or tokens.** GitHub tokens, session tokens, and credentials must never appear in logs.
- **Log at the boundary.** Log when a Lambda receives a request and when it completes (with duration and outcome). Log errors with stack traces. Do not add log statements throughout business logic unless debugging a specific issue.

```typescript
// ✅ Good
console.log(JSON.stringify({
  level: 'INFO',
  service: 'scanner',
  function: 'scanRepository',
  requestId: event.requestContext?.requestId,
  repositoryId,
  message: 'Scan completed',
  durationMs: Date.now() - startTime,
}));

// ❌ Avoid
console.log('Scan done for ' + repositoryId);
```

---

## Security Standards

CodeGuardian handles GitHub OAuth tokens and accesses private repository data. Security is not optional.

- **Validate ownership on every request.** Before returning or modifying any resource, confirm that the authenticated user owns it. Never rely on the client to pass the correct `userId`.
- **GitHub tokens are never stored in DynamoDB.** Use them in-memory for the duration of a request, or store them encrypted in AWS Secrets Manager if persistence is needed.
- **All API endpoints require authentication** except `/auth/*`. The API Gateway authoriser enforces this — do not add manual token checks inside each Lambda.
- **Treat all GitHub API responses as untrusted input.** Validate and sanitise before storing or processing.
- **Apply least-privilege IAM roles.** Each Lambda function has its own IAM role with only the permissions it needs. No shared catch-all roles.
- **No secrets in environment variables for sensitive values.** Use AWS Secrets Manager for GitHub client secrets and tokens. Environment variables are acceptable for non-sensitive config (table names, region).
- **Enable CORS only for known origins.** The API Gateway CORS policy lists allowed origins explicitly — no wildcards in production.

---

## Environment Variables

- **Never hardcode secrets, API keys, or environment-specific values.**
- Store secrets in AWS Secrets Manager or SSM Parameter Store.
- Use `.env.example` to document required variables — never commit `.env`.
- Access variables through a typed config module, not `process.env` scattered across the codebase.

```typescript
// shared/config/env.ts
export const config = {
  githubClientId: process.env.GITHUB_CLIENT_ID!,
  dynamoTableName: process.env.DYNAMO_TABLE_NAME!,
};
```

---

## Testing Standards

Tests are written alongside the code they cover, inside the same feature folder.

```
features/health/
  service.ts
  service.test.ts
  repository.ts
  repository.test.ts
```

### What to test

| Layer | Test type | Focus |
|-------|-----------|-------|
| Services | Unit | Business logic, score calculations, edge cases |
| Repositories | Unit (mocked DynamoDB) | Query construction, response mapping |
| Lambda handlers | Integration | Request validation, response shape, error codes |
| React hooks | Unit | State transitions, loading and error states |
| React components | Component | Renders correctly, user interactions |

### Rules

- **Test behaviour, not implementation.** Tests should survive a refactor of the internals. If a test breaks because you renamed a private variable, the test is wrong.
- **One assertion focus per test.** A test can have multiple `expect` calls, but it should be testing one scenario.
- **Mock at the boundary.** Mock DynamoDB clients and GitHub API calls, not internal service functions.
- **No skipped tests in `main`.** A skipped test is a known failure. Fix it or delete it before merging.
- **Aim for high coverage on services.** Services contain the business logic and scoring rules — they must be well-covered. Coverage targets are not enforced on UI components.

```typescript
// ✅ Good — tests the behaviour
it('returns a score of 0 when all findings are HIGH severity', () => {
  const findings = [
    { severity: 'HIGH' }, { severity: 'HIGH' },
  ] as Finding[];
  expect(calculateHealthScore(findings)).toBe(0);
});
```

---

## Git Standards

### Branch naming

```
feature/<short-description>     # New features
fix/<short-description>         # Bug fixes
chore/<short-description>       # Maintenance, dependency updates, config
docs/<short-description>        # Documentation only
```

Examples: `feature/repository-health-dashboard`, `fix/scan-timeout-error`

### Commit messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>(<scope>): <short description>

[optional body]
```

Types: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`, `perf`

```
feat(health): add category breakdown to health score response
fix(scanner): handle missing package.json without throwing
docs(standards): add testing and git standards
```

- Use the present tense: "add feature" not "added feature".
- Keep the subject line under 72 characters.
- Reference issue numbers in the body when relevant: `Closes #42`.

### Pull requests

- One PR per feature or fix. Keep PRs small and focused.
- Every PR requires at least one review before merging to `main`.
- The PR description explains *what* changed and *why*, not just what files were touched.
- All CI checks must pass before merging. No bypassing CI.
- Delete the branch after merging.

---

## Definition of Done

A piece of work is done when all of the following are true:

- [ ] The feature or fix works as described and has been tested manually.
- [ ] Unit tests are written and passing for any new service or utility logic.
- [ ] No TypeScript errors (`tsc --noEmit` passes).
- [ ] No linting errors (`eslint` passes).
- [ ] Code is formatted (`prettier --check` passes).
- [ ] No `console.log` debug statements left in the code.
- [ ] No hardcoded secrets, tokens, or environment-specific values.
- [ ] The PR description explains what changed and why.
- [ ] At least one peer review is approved.
- [ ] All CI checks pass.
- [ ] Relevant documentation is updated (API docs, database schema, this file) if the change affects them.
