# MG-015 — Check every change automatically

**Status:** Backlog
**Priority:** TBD

## User story

As a maintainer,
I want every pull request and every push to `main` to be linted and tested,
so that a broken change is noticed before players get it.

## Context

Lint, type check and unit tests exist as npm scripts, but only run when someone
starts them by hand. The repository is on GitHub and has no workflow yet.

## Acceptance criteria

- [ ] Given a pull request is opened or updated, then lint, type check and unit
  tests run on it.
- [ ] Given a commit is pushed to `main`, then the same checks run on it.
- [ ] Given any check fails, then the run is reported as failed on the pull request
  or commit, and shows which check failed.
- [ ] Given a newer commit is pushed to a pull request, then the outdated run is
  cancelled.

## Constraints

- Use GitHub Actions and the scripts declared in `package.json`.
- Install from the lockfile, on a Node.js version allowed by `engines`.
- Give the workflow read-only access to the repository, and no secrets.
- Pull requests from forks must be checked safely, without access to secrets.

## Out of scope

- Building the app (MG-016) and deploying it (MG-017).
- Requiring the checks before merging, which is a repository setting for the
  owner to change.

## Open questions

- None
