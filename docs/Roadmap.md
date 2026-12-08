# CodeGuardian Roadmap

---

## Version 1.0 — Foundation

**Goal:** Allow developers to connect GitHub repositories and monitor basic project health.

### Features

- GitHub Authentication
- Repository Discovery
- Repository Selection
- Repository Monitoring
- Project Dashboard
- Basic Health Score
- Health History Tracking

### Success Criteria

A developer can:

- Sign in with GitHub
- View their repositories
- Select repositories to monitor
- View a project health score
- Review project health trends over time

---

## Version 1.1 — Dependency Intelligence

**Goal:** Help developers identify outdated and unsupported dependencies.

### Features

- `package.json` analysis
- `pom.xml` analysis
- `build.gradle` analysis
- `requirements.txt` analysis
- Dependency version detection
- Outdated dependency reporting

### Success Criteria

Users can view:

- Current dependency versions
- Latest available versions
- Upgrade recommendations

---

## Version 1.2 — Maintenance Monitoring

**Goal:** Provide insight into project maintainability.

### Features

- README detection
- License validation
- Last commit tracking
- Repository activity analysis
- Open issue monitoring
- Release tracking

### Success Criteria

CodeGuardian can identify neglected or inactive projects and recommend maintenance actions.

---

## Version 1.3 — Automated Notifications

**Goal:** Notify developers when action is required.

### Features

- Email notifications
- Daily scan scheduling
- Weekly maintenance summaries
- Critical issue alerts

### AWS Services

- EventBridge
- Lambda
- SNS

### Success Criteria

Users receive alerts without needing to log into CodeGuardian.

---

## Version 1.4 — Security Monitoring

**Goal:** Help developers identify security risks.

### Features

- Security advisory detection
- Dependency vulnerability checks
- Severity classification
- Security dashboard

### Success Criteria

Users can quickly identify repositories with security concerns.

---

## Version 1.5 — Advanced Health Engine

**Goal:** Create a comprehensive health-scoring system.

### Health Categories

- Security
- Dependencies
- Documentation
- Activity
- CI/CD
- Runtime Support

### Success Criteria

Every repository receives a health score between 0 and 100.

---

## Version 2.0 — Developer Insights

**Goal:** Provide deeper understanding of project health.

### Features

- Health trend analytics
- Repository comparisons
- Portfolio overview
- Maintenance recommendations
- Project risk scoring

### Success Criteria

Developers can understand how project health changes over time.

---

## Version 2.1 — CI/CD Monitoring

**Goal:** Monitor build and deployment quality.

### Features

- GitHub Actions integration
- Build failure alerts
- Workflow monitoring
- Deployment health checks

### Success Criteria

Users are alerted when build pipelines fail.

---

## Version 2.2 — Portfolio Reports

**Goal:** Generate shareable maintenance reports.

### Features

- Health reports
- Maintenance history
- Dependency reports
- PDF export

### Success Criteria

Developers can demonstrate ongoing project maintenance to employers, clients, or stakeholders.

---

## Version 3.0 — Team Support

**Goal:** Expand beyond individual developers.

### Features

- Teams
- Organisations
- Repository groups
- Shared dashboards
- Role-based access

### Success Criteria

Small teams can collaborate inside CodeGuardian.

---

## Long-Term Vision

CodeGuardian becomes the central platform developers use to understand, track, and improve the health of their software projects.

Developers should never be surprised by:

- Deprecated technologies
- Unsupported runtimes
- Security vulnerabilities
- Forgotten repositories
- Maintenance debt

CodeGuardian should provide visibility, recommendations, and confidence across all monitored repositories.
