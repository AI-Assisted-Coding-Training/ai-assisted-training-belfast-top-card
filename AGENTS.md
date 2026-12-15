## Project

- Planning Poker is a web application for agile estimation. Team members join a shared room, vote privately, reveal their votes together, and agree on an estimate.
- This repository contains the frontend, which is deployed as a static site on GitHub Pages. The backend is an existing service maintained separately.

## Architecture

- Build the front end  as a single HTML file containing only HTML, CSS, and vanilla JavaScript.
- Do not use frameworks (such as React), build systems, bundlers, or preprocessors.

## Backend integration

- Follow the [backend API contract](docs/api-contract.md) for connection details, messages, validation, and error handling.
- The frontend communicates with the backend over WebSocket. Server `state` messages are complete snapshots; replace the previous state rather than merging it.
- Votes are private until revealed. Host controls and identity must follow the server's `welcome` and `state` messages, including host changes.
- A reconnect is a new session, not a resumption: the user receives a new ID and their previous vote and host status are not restored.

## Working practices

- Ask the user before making assumptions about unclear requirements or design decisions.
- Follow the API contract for now; other design decisions will be made later.
- Run `/test` before creating a pull request. Playwright uses Chromium with simulated WebSocket responses; this does not define browser support. Ask about new testing, accessibility or browser-support requirements when needed.

## Deployment

- Keep the static site in `site/` and publish that directory to GitHub Pages.
- The `.github/workflows/deploy.yml` workflow deploys on every push to `main`, including merges, and can also be run manually.
- Keep the GitHub Pages repository setting configured to use GitHub Actions as its build and deployment source.
