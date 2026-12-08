# CodeGuardian Architecture

## Overview

CodeGuardian is a cloud-based application that monitors GitHub repositories and provides developers with visibility into project health, maintenance risks, dependency updates, and repository activity.

The system is built on a serverless AWS architecture and integrates with GitHub to continuously analyse selected repositories.

---

## High-Level Architecture

```
┌─────────────┐
│   React UI  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ API Gateway │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Lambda    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  DynamoDB   │
└──────┬──────┘
       │
 ┌─────┴───────┐
 │             │
 ▼             ▼
GitHub API    SNS
 │             │
 ▼             ▼
Repositories Notifications
```

---

## Components

### Frontend

**Technology**
- React
- TypeScript
- Tailwind CSS

**Responsibilities**
- User authentication
- Repository selection
- Dashboard display
- Health reports
- Settings management
- Alert management

---

### API Gateway

**Purpose**

Acts as the entry point for all requests from the frontend.

**Responsibilities**
- Route requests to Lambda functions
- Handle authentication
- Expose REST APIs

**Example Endpoints**

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/repositories` | List monitored repositories |
| `POST` | `/monitor` | Add a repository to monitoring |
| `GET` | `/health` | Retrieve health scores |
| `GET` | `/alerts` | List active alerts |

---

### Lambda Functions

#### Authentication Lambda

Responsibilities:
- Process GitHub OAuth
- Create users
- Manage sessions

#### Repository Scanner Lambda

Responsibilities:
- Retrieve repository information
- Analyse project files
- Generate findings

Scanned files:
- `package.json`
- `pom.xml`
- `build.gradle`
- `requirements.txt`
- `Dockerfile`

#### Health Engine Lambda

Responsibilities:
- Calculate project health score
- Evaluate maintenance status
- Generate recommendations

#### Notification Lambda

Responsibilities:
- Create alerts
- Publish SNS messages
- Trigger user notifications

---

### DynamoDB

#### Users Table

```json
{
  "userId": "123",
  "githubUsername": "khanya"
}
```

#### MonitoredRepositories Table

```json
{
  "repositoryId": "abc123",
  "repositoryName": "CodeGuardian",
  "healthScore": 92
}
```

#### Findings Table

```json
{
  "findingId": "f001",
  "severity": "HIGH",
  "type": "OUTDATED_DEPENDENCY"
}
```

#### ScanHistory Table

Stores historical scans and health scores.

**Purpose:**
- Trend analysis
- Historical reporting
- Health score tracking

---

### EventBridge

**Purpose:** Automates repository scans on a schedule.

**Example — Daily Scan Schedule:**

```
02:00 AM
    │
    ▼
EventBridge
    │
    ▼
Scanner Lambda
```

---

### SNS

**Purpose:** Delivers maintenance alerts to developers.

**Alert types:**
- Outdated dependencies
- Health score decreases
- Security findings
- Runtime support warnings

**Delivery channels:**
- Email
- SMS *(future)*
- Slack *(future)*

---

## GitHub Integration

### Authentication

GitHub OAuth is used for user login and repository access.

### Repository Data Retrieved

- Repository name and description
- Last commit activity
- Open issues
- Releases
- Workflow status

### Monitored Files

| Language / Tool | Files |
|-----------------|-------|
| JavaScript | `package.json` |
| Java | `pom.xml`, `build.gradle` |
| Python | `requirements.txt`, `pyproject.toml` |
| Containers | `Dockerfile`, `docker-compose.yml` |

---

## Health Scoring System

### Categories

| Category | Tracks |
|----------|--------|
| **Dependency Health** | Outdated, unsupported, and deprecated packages |
| **Security** | Known vulnerabilities and security advisories |
| **Documentation** | README presence, licence, repository description |
| **Activity** | Commit frequency and recent maintenance |
| **CI/CD** | Workflow existence and build success status |

---

## Repository Monitoring Flow

```
User Selects Repository
        │
        ▼
Stored in DynamoDB
        │
        ▼
EventBridge Triggers Scan
        │
        ▼
Scanner Lambda Executes
        │
        ▼
Health Engine Calculates Score
        │
        ▼
Results Saved to DynamoDB
        │
        ▼
Notification Lambda Evaluates Findings
        │
        ▼
SNS Sends Alerts
```

---

## Version 1 Scope

The first release includes:

- ✅ GitHub Authentication
- ✅ Repository Discovery
- ✅ Repository Selection
- ✅ Project Health Scores
- ✅ Scheduled Scanning
- ✅ Email Notifications
- ✅ Health Dashboard

Future versions will expand reporting, security analysis, team support, and advanced repository intelligence.
