CodeGuardian Architecture
Overview
CodeGuardian is a cloud-based application that monitors GitHub repositories and provides developers with visibility into project health, maintenance risks, dependency updates, and repository activity.

The system is built using a serverless AWS architecture and integrates with GitHub to continuously analyze selected repositories.

High-Level Architecture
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
 ┌─────┴─────┐
 │           │
 ▼           ▼
GitHub API   SNS
 │            │
 ▼            ▼
Repositories Notifications
Components
Frontend
Technology
React
TypeScript
Tailwind CSS
Responsibilities
User authentication
Repository selection
Dashboard display
Health reports
Settings management
Alert management
API Gateway
Purpose
Acts as the entry point for all requests from the frontend.

Responsibilities
Route requests to Lambda functions
Handle authentication
Expose REST APIs
Example Endpoints
GET  /repositories
POST /monitor
GET  /health
GET  /alerts
Lambda Functions
Authentication Lambda
Responsibilities:

Process GitHub OAuth
Create users
Manage sessions
Repository Scanner Lambda
Responsibilities:

Retrieve repository information
Analyze project files
Generate findings
Scans:

package.json
pom.xml
build.gradle
requirements.txt
Dockerfile
Health Engine Lambda
Responsibilities:

Calculate project health score
Evaluate maintenance status
Generate recommendations
Notification Lambda
Responsibilities:

Create alerts
Publish SNS messages
Trigger user notifications
DynamoDB
Users Table
Stores:

{
  "userId": "123",
  "githubUsername": "khanya"
}
MonitoredRepositories Table
Stores:

{
  "repositoryId": "abc123",
  "repositoryName": "CodeGuardian",
  "healthScore": 92
}
Findings Table
Stores:

{
  "findingId": "f001",
  "severity": "HIGH",
  "type": "OUTDATED_DEPENDENCY"
}
ScanHistory Table
Stores historical scans and health scores.

Purpose:

Trend analysis
Historical reporting
Health score tracking
EventBridge
Purpose
Automates repository scans.

Example
Daily Scan Schedule

02:00 AM
      │
      ▼
EventBridge
      │
      ▼
Scanner Lambda
SNS
Purpose
Deliver maintenance alerts.

Examples:

Outdated dependencies
Health score decreases
Security findings
Runtime support warnings
Delivery Channels:

Email
SMS (future)
Slack (future)
GitHub Integration
Authentication
GitHub OAuth

Purpose:

User login
Repository access
Repository Data
Retrieved information:

Repository name
Description
Last commit activity
Open issues
Releases
Workflow status
Monitored Files
JavaScript
package.json
Java
pom.xml
build.gradle
Python
requirements.txt
pyproject.toml
Containers
Dockerfile
docker-compose.yml
Health Scoring System
Categories
Dependency Health
Tracks:

Outdated packages
Unsupported packages
Deprecated packages
Security
Tracks:

Known vulnerabilities
Security advisories
Documentation
Tracks:

README presence
License presence
Repository description
Activity
Tracks:

Commit frequency
Repository activity
Recent maintenance
CI/CD
Tracks:

Workflow existence
Build success status
Repository Monitoring Flow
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
Version 1 Scope
The first release will include:

✅ GitHub Authentication

✅ Repository Discovery

✅ Repository Selection

✅ Project Health Scores

✅ Scheduled Scanning

✅ Email Notifications

✅ Health Dashboard

Future versions will expand reporting, security analysis, team support, and advanced repository intelligence.
