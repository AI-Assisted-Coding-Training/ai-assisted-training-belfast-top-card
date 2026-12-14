---
name: pr-review
description: Check that pull requests have a description, at least one review, and a branch name matching task-(number)/name_of_the_branch. Use when creating, updating, or reviewing pull requests.
---

# Pull Request Requirements

Apply these checks whenever working with a pull request in this repository.

## Requirements

1. **Branch name:** The source branch must match `^task-[0-9]+/[a-z0-9]+(?:_[a-z0-9]+)*$`. Use a positive integer for `number` and lowercase `snake_case` for the branch name, for example `task-42/add_login_page`. The name may contain only lowercase ASCII letters, digits, and underscores, apart from the required `task-` prefix and `/` separator. Do not use periods (`.`), semicolons (`;`), colons (`:`), apostrophes (`'`), or quotation marks (`"`) anywhere in the branch name.
2. **Description:** Every pull request must have a non-empty description explaining the change.
3. **Review:** Every pull request must have at least one submitted review from someone other than the pull request author. A review does not have to be an approval unless the repository separately requires approval.

## Workflow

1. When creating or checking a pull request, inspect its source branch name, description, and submitted reviews.
2. Report each unmet requirement clearly. Do not treat a review request, comment, or the pull request author's own review as a submitted review.
3. Before creating a pull request, correct an invalid branch name and provide a description. If a valid branch name cannot be used without changing the branch, ask the user before renaming it.
4. If there is no qualifying review yet, request one from an appropriate reviewer when possible. Do not claim the requirement is met until the review is submitted.
5. Summarize which checks passed and which remain outstanding. Do not mark the pull request ready to merge while a requirement is unmet.

## Deployment after merge

Reviewing a pull request does not deploy it. The `.github/workflows/deploy.yml` workflow publishes `site/` when changes are merged to `main`. For an open pull request, report that deployment is pending merge. If the pull request is already merged, or the user asks to verify it after merging, find and report the `Deploy to GitHub Pages` run for the merge commit. If that run failed, inspect its logs and rerun it once with `gh run rerun <run-id>` only for a transient Actions or Pages service error; confirm and report the rerun result. For other failures, report the cause instead of retrying.
