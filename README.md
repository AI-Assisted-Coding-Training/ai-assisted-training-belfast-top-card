# Planning Poker

A web application for agile estimation. Team members join a shared room, vote privately on a work item, reveal the votes together and agree on an estimate.

## Overview

- **Frontend** — this repository. A static web application, deployed to GitHub Pages.
- **Backend** — an existing service, maintained separately. The frontend talks to it over WebSocket as described in the [API contract](docs/api-contract.md).
- **Scope** — features, UI and behaviour are defined in the project backlog. Epics, stories and acceptance criteria are the source of truth for what the application does.

After reveal, a warrior illustration appears above the names of the lowest and highest numeric voters (including ties) if their scores differ by more than 3 points. Skip and other nonnumeric votes do not count toward the difference.

The current organizer can then select **Reset votes**. Once the server confirms the reset, the previous results clear and participants can vote privately in the next round.

## Prerequisites

- Latest [VS Code](https://code.visualstudio.com/)
- GitHub Copilot licence and the GitHub Copilot Chat extension installed in VS Code
- Any modern web browser

Preflight check: Copilot Chat must reply to `Hello`.

## Getting started

1. Clone the repository.
2. Open it in VS Code.
3. Open Copilot Chat and start working with the agent.

## Browser regression tests

Install Node.js LTS with npm and Python 3. From the repository root:

```sh
npm ci
npx playwright install chromium
npm test
```

Playwright starts and stops a local server on `127.0.0.1:4173` (keep this port
free). Chromium runs against `site/` with simulated WebSocket responses, not
the live backend. No test dependencies are deployed. Run `npm test -- --headed`
to watch the browser.

Use `/test` for a full run and summary. `/implement` requires every test to
pass before opening a pull request. A filtered or skipped run does not count.

## Project structure

| Path | Contents |
|---|---|
| `site/` | Static website, including the deployed `index.html` page |
| `tests/` | Playwright browser regression tests |
| `docs/` | Project documentation, including the [API contract](docs/api-contract.md) |
| `.agents/skills/` | Agent skills |
| `AGENTS.md` | Instructions for AI agents working in this repository |

## Deployment

The application is a static site in `site/`. The GitHub Actions workflow at `.github/workflows/deploy.yml` deploys it to GitHub Pages on every push to `main` (including merges) and supports manual runs. Configure the repository's Pages source to use **GitHub Actions**.

## How we work

- Build the entire application as a single HTML file containing all HTML, CSS, and JavaScript.
- Do not use frameworks (such as React), build systems, bundlers, or preprocessors — use plain HTML, CSS, and vanilla JavaScript only.
