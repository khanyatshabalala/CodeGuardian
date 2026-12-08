# CodeGuardian

> Monitor, maintain, and protect your software projects with automated health checks, dependency monitoring, and actionable alerts.

---

## What is CodeGuardian?

CodeGuardian is a centralised project health platform that continuously monitors your GitHub repositories and alerts you when action is required — before things break.

---

## Documentation

| Document | Description |
|----------|-------------|
| [Vision](docs/vision.md) | Why CodeGuardian exists and who it's for |
| [Architecture](docs/Architecture.md) | System design and AWS infrastructure |
| [Roadmap](docs/Roadmap.md) | Planned features and release milestones |

---

## Quick Overview

- **Connect** your GitHub account
- **Select** repositories to monitor
- **Track** health scores over time
- **Receive** alerts when dependencies go outdated, builds fail, or security issues appear

---

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS
- **Backend:** AWS Lambda, API Gateway
- **Database:** DynamoDB
- **Notifications:** SNS, EventBridge
- **Integration:** GitHub OAuth & GitHub API
