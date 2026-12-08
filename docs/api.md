# API Reference

This document describes the REST API exposed by CodeGuardian's API Gateway. All endpoints require a valid session token unless marked otherwise.

---

## Base URL

```
https://api.codeguardian.dev/v1
```

> During local development, the base URL is `http://localhost:3001/v1`.

---

## Authentication

All requests (except `/auth/*`) require an `Authorization` header:

```
Authorization: Bearer <session_token>
```

Tokens are issued after completing GitHub OAuth and are stored in the session.

---

## Endpoints

### Auth

#### `GET /auth/github`
Initiates the GitHub OAuth flow.

**Response:** Redirects to GitHub authorization page.

---

#### `GET /auth/github/callback`
GitHub redirects here after authorisation. Exchanges the code for a session token.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `code` | `string` | OAuth code from GitHub |
| `state` | `string` | CSRF state token |

**Response:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": "usr_123",
    "githubUsername": "khanya",
    "email": "khanya@example.com"
  }
}
```

---

### Repositories

#### `GET /repositories`
Returns all repositories the authenticated user has selected for monitoring.

**Response:**

```json
[
  {
    "id": "repo_abc123",
    "name": "CodeGuardian",
    "fullName": "khanya/CodeGuardian",
    "healthScore": 92,
    "lastScannedAt": "2026-12-09T02:00:00Z"
  }
]
```

---

#### `GET /repositories/available`
Returns repositories from the user's GitHub account that are not yet monitored.

**Response:**

```json
[
  {
    "githubId": "987654",
    "name": "my-portfolio",
    "fullName": "khanya/my-portfolio",
    "isPrivate": false
  }
]
```

---

#### `POST /repositories`
Adds a repository to monitoring.

**Request Body:**

```json
{
  "githubId": "987654",
  "name": "my-portfolio",
  "fullName": "khanya/my-portfolio"
}
```

**Response:** `201 Created`

```json
{
  "id": "repo_xyz789",
  "name": "my-portfolio",
  "healthScore": null,
  "status": "pending_scan"
}
```

---

#### `DELETE /repositories/:id`
Removes a repository from monitoring.

**Response:** `204 No Content`

---

### Health

#### `GET /repositories/:id/health`
Returns the current health score and category breakdown for a repository.

**Response:**

```json
{
  "repositoryId": "repo_abc123",
  "healthScore": 92,
  "categories": {
    "dependencies": 85,
    "security": 100,
    "documentation": 90,
    "activity": 95,
    "cicd": 88
  },
  "lastScannedAt": "2026-12-09T02:00:00Z"
}
```

---

#### `GET /repositories/:id/health/history`
Returns health score history for a repository.

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `days` | `number` | `30` | Number of days of history to return |

**Response:**

```json
[
  { "date": "2026-12-09", "healthScore": 92 },
  { "date": "2026-12-08", "healthScore": 89 },
  { "date": "2026-12-07", "healthScore": 89 }
]
```

---

### Findings

#### `GET /repositories/:id/findings`
Returns all current findings for a repository.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `severity` | `HIGH \| MEDIUM \| LOW` | Filter by severity |

**Response:**

```json
[
  {
    "id": "f_001",
    "type": "OUTDATED_DEPENDENCY",
    "severity": "HIGH",
    "title": "react is 3 major versions behind",
    "recommendation": "Upgrade react from 17.0.2 to 18.3.1"
  }
]
```

---

### Alerts

#### `GET /alerts`
Returns all alerts for the authenticated user.

**Response:**

```json
[
  {
    "id": "alert_001",
    "repositoryName": "my-portfolio",
    "message": "Health score dropped from 85 to 71",
    "createdAt": "2026-12-09T02:05:00Z",
    "read": false
  }
]
```

---

#### `PATCH /alerts/:id`
Marks an alert as read.

**Request Body:**

```json
{ "read": true }
```

**Response:** `200 OK`

---

## Error Responses

All errors follow this shape:

```json
{
  "error": {
    "code": "REPOSITORY_NOT_FOUND",
    "message": "No repository found with id repo_xyz"
  }
}
```

| Status | Meaning |
|--------|---------|
| `400` | Bad request — invalid input |
| `401` | Unauthorised — missing or invalid token |
| `403` | Forbidden — resource belongs to another user |
| `404` | Not found |
| `500` | Internal server error |
