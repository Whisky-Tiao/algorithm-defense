---
name: git-workflow
description: Use in programming projects to handle Git work safely with minimal repeated prompting: inspect status, protect user changes, stage intentionally, write commits, prepare PRs, and report concise handoffs.
---

# Git Workflow

## Goal

Make routine Git work predictable and low-friction while protecting user changes and avoiding risky operations without explicit permission.

## Default Workflow

### Before editing

1. Always inspect working tree status before making any file modification.
2. Check whether the current directory is a Git repository.
3. Note existing user changes and avoid overwriting unrelated files.
4. If the task is non-trivial, identify likely changed files before editing.

### During work

1. Keep changes scoped to the user request.
2. Prefer editing existing files over creating new ones.
3. Do not mix unrelated cleanup into feature or bug-fix work.
4. If unexpected modified files appear, treat them as user work unless proven otherwise.

### Before reporting completion

1. Run relevant checks when available and reasonable:
   - formatting / linting for touched language
   - typecheck for typed projects
   - targeted tests for changed behavior
   - build only when it is the project’s normal validation path
2. Check Git status again.
3. Summarize changed files, verification, and remaining risks concisely.

## Commit Workflow

Use only when the user explicitly asks to commit.

1. Inspect:
   - `git status --short`
   - staged and unstaged diff
   - recent commit message style
2. Stage only relevant files by explicit path.
3. Do not stage secrets, environment files, large generated files, dependency folders, or unrelated changes.
4. Write a concise commit message that matches the repository style.
5. Create a new commit, not an amend, unless the user explicitly requested amend.
6. If hooks fail, fix the underlying issue and create a new commit after restaging.
7. Report commit hash and final status.

## PR Workflow

Use only when the user explicitly asks to create or prepare a PR.

1. Inspect branch status, upstream tracking, and diff from base branch.
2. Summarize all commits included in the PR, not just the latest one.
3. Push only when required for PR creation and acceptable under user instruction.
4. Create PR with:
   - title under 70 characters
   - summary bullets
   - test plan / verification
   - known risks or follow-ups if any
5. Return the PR URL.

## Sync / Branch Workflow

Ask before operations that affect shared history or are hard to undo:

- force push
- reset hard
- clean untracked files
- deleting branches
- rebasing published/shared branches
- checking out files that would discard changes
- overwriting lockfiles or dependency versions

Safe routine operations may proceed when needed:

- read-only status/log/diff commands
- creating a normal new branch for requested work
- staging specific relevant files for a requested commit
- normal non-force push when explicitly requested by the user

## Output Formats

### Completion

```markdown
Done: <one sentence>
Changed: <key files or areas>
Verified: <checks run, or "not run: reason">
Git: <branch/status summary>
```

### Commit result

```markdown
Committed: `<hash>` <message>
Status: <clean or remaining files>
```

### Blocker

```markdown
Blocked: <what prevents safe progress>
Need: <specific user decision or command>
```

## Rules

- Always check Git status before modifying files in a repository.
- Never commit unless the user explicitly asks.
- Never push unless the user explicitly asks.
- Never use destructive Git commands unless the user explicitly asks and the scope is clear.
- Never bypass hooks with `--no-verify` unless the user explicitly asks after being warned.
- Prefer specific file staging over `git add .` or `git add -A`.
- Protect user changes: do not overwrite, delete, reset, or reformat unrelated modified files.
- If a repository is not initialized, say so and continue without Git-specific steps unless the user asks to initialize Git.
- Keep Git summaries short; include details only when there is risk, failure, or a decision needed.
