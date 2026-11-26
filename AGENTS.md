
# AGENTS.md

## Project Overview
Smart Campus Room Availability Checker.
The application uses one room and fictional booking data.
There is no backend or persistent booking system.

## Project Structure
- `src/App.tsx` — main application UI.
- `src/Timeline.tsx` — room availability timeline.
- `src/availability.ts` — booking availability logic.
- `src/availability.test.ts` — availability logic tests.
- `src/room.test.ts` — room behavior tests.
- `src/data.ts` — room and booking fixtures.
- `src/timeUtils.ts` — time conversion utilities.
- `src/types.ts` — TypeScript interfaces and types.

## Constraints
- Preserve acceptance criteria AC1–AC6.
- Do not add a backend, login system, database, or booking creation.
- Do not unnecessarily change the existing UI.
- Do not mutate booking fixtures.
- Do not introduce real user or booking data.
- Do not modify files outside the task scope without approval.

## Engineering Rules
- Prefer pure functions and minimal changes.
- Keep booking logic separate from UI logic.
- Avoid unnecessary abstractions.
- Use no more than two justified design patterns.
- Follow existing TypeScript and React conventions.
- Keep changes focused and explain their purpose.

## Setup and Commands
Install dependencies:
`npm install`

Start development server:
`npm run dev`

Build:
`npm run build`

Lint:
`npm run lint`

Typecheck:
`npm run typecheck`

Run all tests:
`npx vitest run`

Note: Vitest is used directly because no `npm test` script is currently defined.

## Verification Requirements
After code changes:
1. Run `npx vitest run`.
2. Run `npm run typecheck`.
3. Run `npm run lint`.
4. Run `npm run build`.
5. Report exact command outputs and failures.
6. Never claim a check passed unless it was executed successfully.

## Human Review
- Present the proposed diff before applying significant changes.
- Do not approve out-of-scope changes automatically.
- A human must review the final diff and test results before accepting changes.
- Do not deploy or merge changes without explicit human approval.

## Reporting
For every completed task, report:
- Files changed.
- Reason for each change.
- Tests and checks executed.
- Exact pass/fail results.
- Remaining risks or unverified behavior.
