# Contributing to CodeGuardian

Thank you for taking the time to contribute. This document explains how to get involved, what standards to follow, and how the contribution process works.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Branch Naming](#branch-naming)
- [Commit Messages](#commit-messages)
- [Pull Requests](#pull-requests)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)
- [Coding Standards](#coding-standards)

---

## Code of Conduct

This project follows a [Code of Conduct](CODE_OF_CONDUCT.md). By contributing, you agree to uphold it.

---

## Getting Started

1. Fork the repository
2. Clone your fork locally
3. Create a new branch from `main`
4. Make your changes
5. Push to your fork and open a pull request

---

## How to Contribute

You can contribute by:

- Fixing bugs
- Implementing features from the [Roadmap](docs/Roadmap.md)
- Improving documentation
- Writing tests
- Reviewing pull requests

---

## Branch Naming

Use the following conventions:

| Type | Pattern | Example |
|------|---------|---------|
| Feature | `feature/short-description` | `feature/github-auth` |
| Bug fix | `fix/short-description` | `fix/health-score-calc` |
| Documentation | `docs/short-description` | `docs/update-architecture` |
| Chore | `chore/short-description` | `chore/update-dependencies` |

---

## Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>(<scope>): <short summary>
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

**Examples:**

```
feat(auth): add GitHub OAuth login
fix(scanner): handle missing package.json gracefully
docs(readme): update setup instructions
```

---

## Pull Requests

Before opening a pull request:

- [ ] Your branch is up to date with `main`
- [ ] Code follows the [coding standards](docs/coding-standards.md)
- [ ] No unnecessary files are included
- [ ] The PR description explains what changed and why

Keep pull requests focused. One concern per PR.

---

## Reporting Bugs

Open an issue using the **Bug Report** template. Include:

- Steps to reproduce
- Expected behaviour
- Actual behaviour
- Environment details (OS, browser, Node version)

---

## Suggesting Features

Open an issue using the **Feature Request** template. Describe:

- The problem you're trying to solve
- Your proposed solution
- Any alternatives you considered

---

## Coding Standards

See [docs/coding-standards.md](docs/coding-standards.md) for the full guide covering naming conventions, file structure, TypeScript usage, and formatting rules.
