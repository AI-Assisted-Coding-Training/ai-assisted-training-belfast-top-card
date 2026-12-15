---
name: code-review
description: Review intended code changes or a diff for correctness, regressions, acceptance criteria, project conventions, and ESLint standards when configured. Use after implementing changes and before final validation or pushing, or whenever the user asks for a code review.
---

# Code Review

Review the intended changes before they are validated and pushed. Report actionable findings grounded in the changed lines; do not edit code as part of the review.

## 1. Identify the changes and context

1. Determine the changes to review: the working-tree and staged diff (`git --no-pager diff` and `git --no-pager diff --staged`), or the branch diff against its base when the changes are committed. Include new untracked files that belong to the change. Exclude pre-existing unrelated changes.
2. Read the ticket's acceptance criteria or the user's request, repository instructions (such as `AGENTS.md`), and `docs/api-contract.md` when the change touches backend communication.
3. Read enough surrounding code to understand each change; do not review lines in isolation.

## 2. Check ESLint

1. Look for ESLint configuration (`eslint.config.*`, `.eslintrc*`, or an `eslintConfig` field in `package.json`) and lint scripts in `package.json`.
2. If ESLint is configured, run it on the changed files using the repository's script or configuration, and include findings that relate to the changed lines.
3. If ESLint is not configured, report that ESLint is not configured and was not run. Do not claim it ran, do not add configuration or dependencies, and do not invent ESLint rules. Still review the common correctness and style concerns below.

## 3. Review the changes

Check the changed lines for:

- **Correctness:** logic errors, unhandled error or edge cases, incorrect DOM or event handling, and broken HTML, CSS, or JavaScript.
- **Regressions:** existing behavior that the change breaks or removes unintentionally.
- **Acceptance criteria:** each criterion is met, and nothing out of scope was added.
- **Project conventions:** a single static HTML file using only HTML, CSS, and vanilla JavaScript with no frameworks or build tools; adherence to the API contract, including replacing state with each `state` snapshot, keeping votes private until revealed, deriving identity and host controls from `welcome` and `state`, and treating reconnects as new sessions.
- **Common JavaScript quality:** undeclared or unused variables, accidental globals, `==` where strict equality is intended, unsafe insertion of untrusted text as HTML, and consistency with the surrounding code style.

## 4. Report findings

1. List findings in priority order: **High** (bugs, regressions, unmet acceptance criteria, contract violations), **Medium** (likely issues or convention breaches), **Low** (minor but worthwhile improvements).
2. For each finding, give the file and line, the problem, why it matters, and a concrete fix.
3. Report only issues grounded in the changed lines. Avoid speculative, trivial, or purely stylistic comments that existing conventions or configured linters do not support.
4. If there are no findings, say so explicitly.
5. State any validation limitations, such as ESLint not being configured or behavior that could not be checked without running the app or backend.
