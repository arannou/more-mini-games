# Review Reports

Write a concise Markdown summary for every code review and sprint review under
this folder.

## File names

- Code review: `YYYY-MM-DD-code-review.md`
- Sprint review: `YYYY-MM-DD-sprint-review.md`

Use the date the review is completed. If another report of the same type
already exists for that date, add `-2`, `-3`, and so on. Never overwrite an
existing report.

## Report contents

Every report records its scope and date, evidence reviewed, findings or
delivery summary, checks and their results, and remaining risks or unknowns.
For code reviews, include a verdict and actionable findings with priority and
file/line references where available. For sprint reviews, distinguish
delivered, partial, and not delivered work; do not infer completion from
activity alone.

When a review confirms a new bug, create a separate record under
[`../bugs/`](../bugs/) using its naming and content rules, then link it from
the review. Do not record speculative or duplicate bugs.
