---
name: implement
description: "Implement a GitHub issue end-to-end: fetch the ticket with gh, review and approve a plan, make, review, and validate the changes, and push a branch and create a pull request."
---

# Implement a Ticket

Take a GitHub issue from ticket to pull request. Follow repository instructions and do not invent missing requirements.

## 1. Fetch and understand the ticket

1. Identify the issue number or URL and repository. Use the current repository unless the user specifies another one. If the ticket is not specified, ask the user.
2. Use `gh issue view` to read the issue title, body, acceptance criteria, and relevant comments. Read linked issues or other context when needed to understand the work.
3. If `gh` is unavailable, unauthenticated, or cannot access the issue, explain the problem and stop until it is resolved. Do not guess the ticket contents.
4. Inspect the relevant code, repository instructions, and existing tests. Ask the user about material ambiguities or decisions that cannot be resolved from the ticket and repository.

## 2. Review the plan

Present a concise implementation plan covering the intended changes, acceptance criteria, validation, and any open decisions. Ask the user to review and approve it, and wait for approval before changing code. Revise the plan if requested; do not proceed while important requirements remain unclear.

## 3. Implement and validate

1. Check the worktree and current branch. Preserve any pre-existing changes; do not include unrelated changes in the commit. If changes overlap in a way that cannot be safely separated, ask the user how to proceed.
2. Work on a branch satisfying the `pr-review` branch naming requirement, using the issue number. Do not rename or switch a branch in a way that risks existing work; ask the user if the safe approach is unclear.
3. Implement the approved plan, following repository conventions. Update directly related documentation and tests as appropriate.
4. Before validation, launch a read-only code-review subagent using Claude Opus 5.5. Give it the ticket acceptance criteria, the intended diff (including relevant untracked files), and repository instructions; require it to follow `.agents/skills/code-review/SKILL.md` and return prioritized, actionable findings and validation limitations. Wait for its result before continuing. Address its findings, or explain to the user why a finding is not addressed. After making any changes in response, repeat the code-review process on the updated changes and rerun relevant checks. Continue this review-and-fix cycle until the review has no outstanding findings.
5. Verify the ticket's acceptance criteria and run other relevant checks. Invoke the [test skill](../test/SKILL.md) (`/test`) on the final changes. Do not proceed to step 4 unless it reports PASS for the complete suite. Report failures or incomplete checks and stop if blocked. After fixes repeat review and validation, including `/test`.

## 4. Push and create the pull request

1. Apply the `pr-review` skill's requirements before creating the pull request. Resolve any invalid branch name and prepare a non-empty description explaining the change, validation, and any limitations. Reference the issue in the description.
2. Stage only the intended changes, commit them following repository instructions, and push the branch. If there are no changes to commit, or a commit or push fails, explain the situation rather than claiming success.
3. Use `gh` to create the pull request against the appropriate base branch. If the base branch is unclear, ask the user. Do not create a duplicate if a pull request for the branch already exists; inspect and report the existing one instead.
4. Apply `pr-review` to the resulting pull request. Request a reviewer when appropriate and possible, but do not claim a requested review is a submitted review or that the pull request is ready to merge while a requirement is unmet.
5. Report the pull request link, validation results, and any outstanding requirements or limitations.

## 5. Verify deployment after merge

Creating a pull request does not deploy it. The `.github/workflows/deploy.yml` workflow publishes `site/` when changes are merged to `main`; do not attempt to deploy the pull-request branch directly.

If the pull request is already merged, or the user asks to verify it after merging, find the `Deploy to GitHub Pages` run for the merge commit and report its status and link. If the run failed, inspect its logs. Rerun it once with `gh run rerun <run-id>` only when the failure is a transient Actions or Pages service error, then confirm and report the rerun result. For other failures, report the cause instead of retrying.
