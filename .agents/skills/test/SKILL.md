---
name: test
description: Run and report the full Planning Poker Playwright regression suite on demand or before /implement creates a pull request.
---

# Run browser regression tests

1. From the repository root, check the [prerequisites](../../../README.md#browser-regression-tests).
   If dependencies are missing or the lockfile changed, run `npm ci`. If
   Chromium is missing, run `npx playwright install chromium`. Report setup
   failures as INCOMPLETE. Never substitute the live backend.
2. Run `npm test` without filters. Wait for completion and inspect both the
   exit status and Playwright summary. The server starts automatically.
3. Report the command, counts and one verdict:
   - FAIL for failing tests. Name each failed scenario and its first useful error.
   - INCOMPLETE for setup errors, no tests, skipped, interrupted, filtered,
     unexpected flaky or unrun tests, missing results or an unavailable runner.
   - PASS only for a zero exit with all discovered tests actually passing.
4. Only PASS permits `/implement` to proceed. For example, `12 passed, 1 skipped`
   is INCOMPLETE even with exit code zero. Diagnostic reruns such as
   `npm test -- --headed -g "reconnect"` cannot clear the gate. After changes,
   run the full suite again. Do not weaken assertions or skip tests to pass.
