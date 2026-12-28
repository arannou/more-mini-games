---
description: Create a factual sprint review from Git history and available GitHub/CI/spec evidence.
---
Sprint period or label: $ARGUMENTS
Gather only relevant commit, pull request, issue, specification, and CI evidence
available locally or through configured integrations. Do not scan the whole
codebase. Follow `docs/reviews/README.md` and delegate synthesis to
`sprint-reviewer`.

If the period or label is ambiguous, ask. Summarize the sprint goal, delivered,
partially delivered, and not delivered work; quality evidence; technical debt;
risks; and next priorities. Separate facts from assumptions and do not infer
completion from activity alone.

Write the summary to a dated `docs/reviews/YYYY-MM-DD-sprint-review.md` file.
If that file already exists, use the next numbered suffix rather than
overwriting it. For each confirmed new bug, add a separate record under
`docs/bugs/` following its README and link it from the sprint review. Do not
create speculative or duplicate bug records.