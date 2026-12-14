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
