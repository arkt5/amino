---
name: amino-playwright-testing
description: Run and extend Amino's existing Playwright UI tests safely, using the repository's tests/ui setup and current project rules.
---

# Amino Playwright UI Testing

Use this skill for browser-based verification and UI test changes in this repository.

## Use the existing test setup

- Read `playwright.config.ts`, the relevant `tests/ui` spec, `tests/ui/helpers.ts` (shared diagnostics/logging/upload helpers), and `UI-TEST-LOG.md` before changing or running UI tests. The suite is one `describe` with a test per flow sharing setup via `beforeAll` — run the full file for cross-flow scenarios, a single flow only when its prerequisites already exist in the test DB.
- CI runs this suite in the `e2e` job against a production preview build (`vite preview` with `VITE_API_URL` baked at build time) plus the local mail stub (`scripts/mailpit-stub.mjs`); locally, `npm run dev` works too — mirror the CI mode when validating build-related failures.
- Use the existing Node.js/TypeScript setup with `@playwright/test`. Do not add a Python Playwright setup or another browser-testing dependency.
- The configured test directory is `tests/ui`, the browser is headless Chromium, and artifacts are written under `tests/ui/artifacts`.
- Run the narrowest relevant test with `npx playwright test <spec-or-grep>`; use the full UI suite only when required by the task.
- Preserve the repository's actual test data and artifact conventions. Do not delete existing data or artifacts unless explicitly authorized.

## Test against the real application

- Check whether the required frontend and backend are already available before starting services; do not start duplicate servers or interrupt existing ones.
- Use test-only accounts and data with unique identifiers. Clean up only the records created by the test, and do not print credentials or secrets.
- Inspect the rendered page before choosing selectors. Prefer accessible roles, labels, and existing project conventions over brittle positional selectors.
- For visual changes, capture and inspect the relevant browser state when the environment supports it. Follow the supplied visual reference and `CLAUDE.md`; this skill does not authorize inventing a screen or changing design rules.
- Record only observed results. If a browser, server, or required test environment is unavailable, report the check as not run and state why.

## Keep tests aligned with the application contract

- For flows that write data, use the same request values and user actions as the actual UI.
- Keep authentication, cleanup, and failure handling explicit so a failed assertion does not leave test accounts or app state behind.
- Do not weaken assertions to make a run pass. Update `UI-TEST-LOG.md` only when the task requests a test log or the repository's task instructions require it.
