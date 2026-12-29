# MG-006 — Sign in to the game collection

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to sign in using a supported authentication method,
so that the collection can recognize my account.

## Context

The product overview says a user can log in with a preferred authentication
method but does not name providers or define which features require an account.

Source: [Product overview](../../../functional/product.md)

## Acceptance criteria

- [ ] Given the player opens the sign-in entry, then the available
  authentication methods are shown.
- [ ] Given the player completes sign-in with a supported method, then the
  collection shows that the player is signed in.
- [ ] Given sign-in fails, then the player receives a clear error and can try
  again.

## Constraints

- Do not expose credentials or authentication tokens in the interface or
  logs.
- Do not block browsing or playing unless an account requirement is approved.

## Out of scope

- Social features or sharing scores.

## Open questions

- Which authentication providers are supported? Google only for now, with Firebase. Apple
  users will come later
- Can players use the collection without signing in? yes
- Which data or features are tied to the account? high scores, settings
