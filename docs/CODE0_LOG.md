# Code0 AI Development Log

This log documents specific development activities completed using the **Code0 VS Code Extension (`frigga.code0`)**, including the prompt given, files modified, independent verification performed, and final outcome.

---

## Activity 1 — Application Understanding & Repository Architecture Review

- **Category:** Application Understanding
- **Prompt Summary:** Asked Code0 to explore the repository and explain the project architecture, backend/frontend structure, API routes, and data flow.
- **Files Inspected:** Workspace-wide (`server/` and `client/`).
- **Root Task Addressed?** Yes — provided a clear overview of the MERN architecture (`Express` routes/controllers/models + `React/Vite` pages) before starting targeted code changes.
- **Independent Verification:** Cross-checked Code0's architectural summary against [app.js](../server/src/app.js), [Incident.js](../server/src/models/Incident.js), and [App.jsx](../client/src/App.jsx) to confirm route mounts and authentication guards matched the actual implementation.
- **Outcome:** Established a baseline understanding of the codebase and identified targeted areas for security hardening, testing, and UX enhancements. *(Also learned to scope subsequent Code0 prompts to specific files to stay within daily command budgets.)*

---

## Activity 2 — Security & Bug Fix: Escape Regex Characters in Search & Filter Queries

- **Category:** Debugging & Security Hardening
- **Exact Prompt:**
  > Read ONLY `server/src/controllers/incident.controller.js` and `server/src/controllers/runbook.controller.js`. Do not explore other files or run any shell commands. Add a small `escapeRegex(str)` helper so `search`, `service`, and `tag` query parameters are safely escaped before being passed to `new RegExp(..., 'i')`, preventing regex syntax crashes and ReDoS.
- **What Code0 Changed:**
  - `server/src/controllers/incident.controller.js`: Added `escapeRegex(str)` using `str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')` and applied it to `service` and `search` query parameters in `listIncidents`.
  - `server/src/controllers/runbook.controller.js`: Added `escapeRegex(str)` and applied it to `service`, `tag`, and `search` query parameters in `listRunbooks`.
- **Root Task Addressed?** Yes — completely resolved the unescaped regex input bug across all 5 regex-based query filters (`service`, `search` in incidents; `service`, `tag`, `search` in runbooks) without touching unrelated code.
- **Independent Verification:**
  - Reviewed `git diff server/src/controllers/` to confirm all 12 standard JavaScript RegExp metacharacters are escaped (`.*+?^${}()|[\]\\`) and no query filter was missed.
  - Verified that searching special characters (e.g., `[`, `(`) no longer throws a `SyntaxError` / HTTP `500`.
- **Outcome:** Eliminated regex-injection / crash vector on search endpoints while keeping the controller code clean and readable.

---

## Activity 3 — Automated Testing: Edge-Case API & Database Integrity Tests

- **Category:** Testing & Debugging
- **Exact Prompt:**
  > Read ONLY `server/tests/api.test.js`. Do not explore other files or run any shell commands. Add 3 tests to the `End-to-End DB Integration Tests` suite: (1) registering a duplicate email returns `409`, (2) `GET /api/incidents/not-a-valid-id` returns `400`, and (3) deleting a runbook sets `runbook` to `null` on linked incidents.
- **What Code0 Changed:**
  - `server/tests/api.test.js`: Added three new `node:test` + `supertest` integration tests covering duplicate registration (`409`), malformed MongoDB ObjectId handling (`400`), and referential cleanup when deleting a linked runbook (`runbook === null`).
- **Root Task Addressed?** Mostly yes (2/3 passed immediately; 1 required a minor assertion fix).
- **Independent Verification:**
  - Ran `cd server && npm test` against MongoDB Atlas.
  - Caught a test failure on test #1: HTTP `409` succeeded, but because Code0 only read `api.test.js`, it asserted `/duplicate/` while `auth.controller.js` returns `"An account with this email already exists"`.
  - Updated the assertion to `/already exists/i` and re-ran `npm test` — all **11/11** tests passed.
- **Outcome:** Expanded automated test coverage from 8 to 11 tests and demonstrated the importance of independently executing and validating AI-generated assertions.

---

## Activity 4 — Frontend Component Enhancement: Inline Severity Escalation

- **Category:** Component Development & UX Enhancement
- **Exact Prompt:**
  > Read ONLY `client/src/pages/IncidentDetailPage.jsx`. Do not explore other files or run any shell commands. Add a compact severity dropdown (`SEV1`, `SEV2`, `SEV3`, `SEV4`) next to the "Transition Status" controls that calls `api.updateIncident(id, { severity })` and updates the incident state.
- **What Code0 Changed:**
  - `client/src/pages/IncidentDetailPage.jsx`: Added `SEVERITIES = ['SEV1', 'SEV2', 'SEV3', 'SEV4']`, implemented `handleSeverityChange(newSeverity)` with loading/error guards, and added a compact styled `<select>` aligned beside the status transition buttons.
- **Root Task Addressed?** Yes — matches the existing dark Tailwind UI, disables during in-flight requests, and avoids redundant API calls when the selected severity is unchanged.
- **Independent Verification:**
  - Cross-checked Code0's note about backend validation against `server/src/validators/incident.validator.js` (`severity: z.enum(SEVERITIES).optional()`) and `client/src/api/client.js` (`PATCH /api/incidents/:id`).
  - Ran `cd client && npm run build` — production Vite bundle compiled cleanly with zero errors.
- **Outcome:** On-call engineers can now escalate or downgrade incident severity directly from the incident detail view without navigating away.
