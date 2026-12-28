# Feature Specifications

Feature user stories live in [`features/`](./features/), with one user story
per Markdown file. Start a new story from the
[user-story template](./templates/user-story-template.md). The
[example](./examples/US-EXAMPLE-001-launch-a-mini-game.md) shows the format; it
is not an approved product requirement.

## Naming

Name each story file `MG-<number>-<short-title>.md`, for example
`MG-001-launch-a-mini-game.md`. Give every story a unique ID and keep that ID
when the story moves between status folders.

## Status workflow

Store each story in the folder matching its current status:

- `backlog -> done`
- `backlog <-> blocked`

There are only three statuses:

- **Backlog**: The story is planned or being worked on, and is not blocked or
  complete.
- **Blocked**: Work cannot continue; record the reason and what is needed.
- **Done**: The acceptance criteria are verified.

Move the Markdown file when its status changes. Do not copy it into multiple
status folders. When a blocker is resolved, move the story back to `backlog`.
Keep implementation progress in the related work or pull request, not as extra
statuses in the user-story folders.

## Writing a user story

- Describe one user outcome per file.
- Keep acceptance criteria observable and testable.
- Set priority to High, Medium, or Low when known; use TBD until the story is
  prioritized.
- Include only constraints that matter to the outcome. Do not prescribe
  implementation details unless they are required.
- Record open questions and blockers instead of guessing.
- Split a story when it describes multiple outcomes that can be delivered or
  verified independently.
