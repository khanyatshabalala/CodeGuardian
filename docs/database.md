# Database Design

CodeGuardian uses **Amazon DynamoDB** as its primary database. This document describes the tables, their schemas, access patterns, and key design decisions.

---

## Overview

DynamoDB is a NoSQL key-value and document store. Unlike relational databases, table design starts from the access patterns — not the entities. Each table is designed to serve specific queries efficiently.

---

## Tables

### Users

Stores registered CodeGuardian users.

**Table name:** `cg-users`

**Primary key:**
- Partition key: `userId` (string)

**Schema:**

| Attribute | Type | Description |
|-----------|------|-------------|
| `userId` | `string` | Unique internal user ID (`usr_<uuid>`) |
| `githubId` | `string` | GitHub user ID |
| `githubUsername` | `string` | GitHub username |
| `email` | `string` | User email from GitHub |
| `createdAt` | `string` | ISO 8601 timestamp |
| `lastLoginAt` | `string` | ISO 8601 timestamp |

**Example item:**

```json
{
  "userId": "usr_a1b2c3",
  "githubId": "12345678",
  "githubUsername": "khanya",
  "email": "khanya@example.com",
  "createdAt": "2026-12-01T10:00:00Z",
  "lastLoginAt": "2026-12-09T08:30:00Z"
}
```

---

### Monitored Repositories

Tracks which repositories each user has selected for monitoring.

**Table name:** `cg-monitored-repositories`

**Primary key:**
- Partition key: `userId` (string)
- Sort key: `repositoryId` (string)

**Schema:**

| Attribute | Type | Description |
|-----------|------|-------------|
| `userId` | `string` | Owner's internal user ID |
| `repositoryId` | `string` | Internal repository ID (`repo_<uuid>`) |
| `githubId` | `string` | GitHub repository ID |
| `fullName` | `string` | `owner/repo` format |
| `name` | `string` | Repository name |
| `isPrivate` | `boolean` | Whether the repository is private |
| `healthScore` | `number` | Latest health score (0–100) |
| `addedAt` | `string` | When monitoring started |
| `lastScannedAt` | `string` | Timestamp of last scan |
| `status` | `string` | `active`, `pending_scan`, `error` |

**Example item:**

```json
{
  "userId": "usr_a1b2c3",
  "repositoryId": "repo_x9y8z7",
  "githubId": "987654321",
  "fullName": "khanya/CodeGuardian",
  "name": "CodeGuardian",
  "isPrivate": false,
  "healthScore": 92,
  "addedAt": "2026-12-01T10:05:00Z",
  "lastScannedAt": "2026-12-09T02:00:00Z",
  "status": "active"
}
```

---

### Findings

Stores individual findings generated during a scan.

**Table name:** `cg-findings`

**Primary key:**
- Partition key: `repositoryId` (string)
- Sort key: `findingId` (string)

**Schema:**

| Attribute | Type | Description |
|-----------|------|-------------|
| `repositoryId` | `string` | Repository this finding belongs to |
| `findingId` | `string` | Unique finding ID (`f_<uuid>`) |
| `type` | `string` | Finding type (see types below) |
| `severity` | `string` | `HIGH`, `MEDIUM`, `LOW` |
| `title` | `string` | Short summary of the finding |
| `detail` | `string` | Full description |
| `recommendation` | `string` | Suggested fix |
| `detectedAt` | `string` | When the finding was first detected |
| `resolvedAt` | `string` \| `null` | When resolved, or `null` if still open |

**Finding types:**

| Type | Description |
|------|-------------|
| `OUTDATED_DEPENDENCY` | A dependency is behind its latest version |
| `SECURITY_VULNERABILITY` | A known CVE exists for a dependency |
| `MISSING_README` | No README file found |
| `MISSING_LICENSE` | No license file found |
| `INACTIVE_REPOSITORY` | No commits in 6+ months |
| `FAILING_WORKFLOW` | GitHub Actions workflow is failing |
| `UNSUPPORTED_RUNTIME` | Runtime version is end-of-life |

---

### Scan History

Records every scan run against a repository, used for health score trend analysis.

**Table name:** `cg-scan-history`

**Primary key:**
- Partition key: `repositoryId` (string)
- Sort key: `scannedAt` (string — ISO 8601, enables range queries)

**Schema:**

| Attribute | Type | Description |
|-----------|------|-------------|
| `repositoryId` | `string` | Repository that was scanned |
| `scannedAt` | `string` | ISO 8601 scan timestamp |
| `healthScore` | `number` | Score at time of scan |
| `categoryScores` | `map` | Per-category breakdown |
| `findingCount` | `number` | Total findings at time of scan |
| `triggerType` | `string` | `scheduled`, `manual` |

**Example item:**

```json
{
  "repositoryId": "repo_x9y8z7",
  "scannedAt": "2026-12-09T02:00:00Z",
  "healthScore": 92,
  "categoryScores": {
    "dependencies": 85,
    "security": 100,
    "documentation": 90,
    "activity": 95,
    "cicd": 88
  },
  "findingCount": 3,
  "triggerType": "scheduled"
}
```

---

## Access Patterns

| Pattern | Table | Query |
|---------|-------|-------|
| Get user by ID | `cg-users` | PK: `userId` |
| Get user by GitHub ID | `cg-users` | GSI on `githubId` |
| List user's monitored repos | `cg-monitored-repositories` | PK: `userId` |
| Get a specific monitored repo | `cg-monitored-repositories` | PK: `userId`, SK: `repositoryId` |
| Get findings for a repository | `cg-findings` | PK: `repositoryId` |
| Get open findings only | `cg-findings` | PK: `repositoryId`, filter `resolvedAt = null` |
| Get scan history (last 30 days) | `cg-scan-history` | PK: `repositoryId`, SK between dates |

---

## Design Decisions

**Why DynamoDB?**
CodeGuardian runs on AWS Lambda. DynamoDB is serverless, scales automatically, and has no idle cost — a natural fit for the architecture.

**Why ISO 8601 strings for timestamps?**
DynamoDB does not have a native date type. ISO 8601 strings sort lexicographically in the correct chronological order, which makes range queries on sort keys work correctly.

**Why separate the Findings and ScanHistory tables?**
Findings are living records (they open and close). Scan history is an immutable log of point-in-time scores. Keeping them separate makes each query simpler and avoids overloading a single table.
