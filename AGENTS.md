## Project

- Planning Poker is a web application for agile estimation. Team members join a shared room, vote privately, reveal their votes together, and agree on an estimate.
- This repository contains the frontend, which is deployed as a static site on GitHub Pages. The backend is an existing service maintained separately.

## Architecture

- Build the entire application as a single HTML file containing all HTML, CSS, and JavaScript.
- Do not use frameworks (such as React), build systems, bundlers, or preprocessors — use plain HTML, CSS, and vanilla JavaScript only.
- Deploy the frontend as a static site on GitHub Pages.

## Current state

- This repository contains documentation and agent workflows, but no application HTML, automated tests, build tooling, or deployment configuration yet.
- The backend is a separate, existing service. The [API contract](docs/api-contract.md) is the source of truth for its WebSocket messages, validation, and connection lifecycle; do not assume the backend code is in this repository.
- Rooms and votes are held in backend memory. A reconnect creates a new participant, and an empty room is discarded.
- Features and acceptance criteria are defined in the project backlog; `.backlog/config.json` identifies the associated GitHub project.
- Repository-local skills are in `.agents/skills/`. The `transcripts/` directories are used for transcript processing; their contents are ignored by Git.

## Keeping this file current

- Before completing any repository change, check whether this file still reflects the current state. If the change affects the repository structure, implementation status, architecture, development commands, testing, deployment, or other guidance here, update this file in the same change.
- Replace outdated statements rather than accumulating a change history. Verify the current repository state before updating this summary, and keep detailed API and feature requirements in their respective sources of truth.

## Backend integration

- Follow the [backend API contract](docs/api-contract.md) for connection details, messages, validation, and error handling.
- The frontend communicates with the backend over WebSocket. Server `state` messages are complete snapshots; replace the previous state rather than merging it.
- Votes are private until revealed. Host controls and identity must follow the server's `welcome` and `state` messages, including host changes.
- A reconnect is a new session, not a resumption: the user receives a new ID and their previous vote and host status are not restored.

## Working practices

- Ask the user before making assumptions about unclear requirements or design decisions.
- Follow the API contract for now; other design decisions will be made later.
- Testing, accessibility, and browser-support requirements have not yet been decided. Ask the user when these decisions are needed.
