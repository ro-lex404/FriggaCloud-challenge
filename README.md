# PulseOps — Cloud Incident & Runbook Tracker

PulseOps is a lightweight full-stack web application built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js) that unifies **production incident tracking** and **operational runbooks** in a single workspace. It helps engineering teams log outages, coordinate real-time root-cause investigations, attach step-by-step recovery playbooks, and measure recovery speed (MTTR).

---

## Problem Statement

When production cloud services experience downtime or performance degradation, engineering teams frequently lose critical recovery time due to fragmented workflows:

- **Scattered incident context:** Outage status, severity, and ownership are often buried across chat threads, spreadsheets, and personal notes.
- **Disconnected recovery knowledge:** Troubleshooting steps ("runbooks") live in separate wikis or documents, forcing responders to search for fixes while under pressure.
- **Lost post-incident visibility:** Without structured timelines and Mean Time to Resolve (MTTR) tracking, teams struggle to identify recurring failure patterns and improve reliability.

---

## The Solution & Core Features

PulseOps bridges live incident response with reusable operational knowledge:

- **Authentication & Sessions:** JWT-based user registration and login with `bcryptjs` password hashing and protected API routes.
- **Structured Incident Lifecycle:** Create, filter, search, and manage incidents with severity levels (`SEV1` Critical → `SEV4` Low), affected service, assignee, and 1-click state transitions (`Open → Investigating → Mitigated → Resolved`) plus inline severity escalation.
- **Live Root-Cause Timeline:** Record timestamped investigation notes, actions taken, and automatic status-transition events directly on each incident.
- **Linked Searchable Runbooks:** Full CRUD for reusable, service-tagged troubleshooting playbooks; attach a runbook to any incident and use the built-in interactive recovery checklist during triage.
- **Operational Health Dashboard:** Live KPI cards (Active Critical `SEV1/SEV2`, Active Incidents, Mean Time to Resolve `MTTR`, Published Runbooks), severity distribution bars, lifecycle counts, and recent incidents.
- **Validation & Error Handling:** Request payload validation via **Zod**, centralized Express error handling (invalid ObjectIds, Mongoose validation errors, duplicate keys), and regex-escaped search filters.

---

## Who It Addresses

- **DevOps & Site Reliability Engineers (SREs):** Streamlines incident triage, standardizes response workflows, and preserves a clear audit trail during outages.
- **On-Call Backend & Cloud Developers:** Enables engineers—including newer team members—to execute proven recovery steps via linked runbooks without guesswork.
- **Engineering Managers & Tech Leads:** Provides real-time visibility into active production issues, incident hotspots by service, and team recovery performance.
- **Small-to-Midsize Cloud Teams & Startups:** Delivers structured incident management without the cost or setup overhead of heavy enterprise suites.

---

## Screenshots

### Operational Dashboard
![Operational Dashboard](docs/screenshots/dashboard.png)

### Incidents List & Filters
![Incidents List](docs/screenshots/incidents.png)

### Incident Detail, Root-Cause Timeline & Linked Runbook Checklist
![Incident Detail](docs/screenshots/incidents-details.png)

### Searchable Runbooks Library
![Runbooks Library](docs/screenshots/runbooks.png)

---

## Technologies Used

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite 6, React Router v6, Tailwind CSS, Lucide Icons |
| **Backend** | Node.js (ESM), Express.js, Zod (validation), `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `morgan` |
| **Database** | MongoDB Atlas & Mongoose ODM |
| **Testing** | Node.js built-in test runner (`node:test`) + Supertest |
| **AI Assistant** | Code0 VS Code Extension (`frigga.code0`) |

---

## Application Architecture

```mermaid
flowchart LR
  User["Browser (React + Vite + Tailwind)"] -->|REST API + JWT Bearer| API["Express.js API (:5000)"]
  API -->|Zod Validation + Auth Middleware| Ctrl["Controllers (Auth, Incidents, Runbooks, Dashboard)"]
  Ctrl -->|Mongoose ODM| DB[("MongoDB Atlas")]
```

### Project Structure

```text
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── api/client.js           # Fetch wrapper with JWT Bearer & error parsing
│   │   ├── context/AuthContext.jsx # Auth state & session restore
│   │   ├── components/             # Layout, Severity/Status Badges, Modal
│   │   └── pages/                  # Auth, Dashboard, Incidents, IncidentDetail, Runbooks
│   └── vite.config.js              # Dev server + /api proxy to :5000
├── server/                         # Node.js + Express backend
│   ├── src/
│   │   ├── config/db.js            # MongoDB connection helper
│   │   ├── models/                 # User, Incident (with embedded timeline), Runbook
│   │   ├── validators/             # Zod request schemas
│   │   ├── middleware/             # JWT auth, Zod validator, centralized error handler
│   │   ├── controllers/            # Route business logic & dashboard aggregations
│   │   ├── routes/                 # Modular Express routers
│   │   ├── app.js                  # Express app factory (exported for tests)
│   │   ├── server.js               # Server entry point
│   │   └── seed.js                 # Demo data seeder
│   └── tests/api.test.js           # Automated API & MongoDB integration tests (11 tests)
└── docs/
    ├── CODE0_LOG.md                # Detailed Code0 AI development log
    └── screenshots/                # Application screenshots
```

### REST API Reference

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/health` | API health check | Public |
| `POST` | `/api/auth/register` | Register a new user & return JWT | Public |
| `POST` | `/api/auth/login` | Authenticate user & return JWT | Public |
| `GET` | `/api/auth/me` | Fetch current authenticated user | Bearer JWT |
| `GET` | `/api/dashboard/stats` | KPIs, severity/status breakdowns, MTTR, recent incidents | Bearer JWT |
| `GET` | `/api/incidents` | List incidents (supports `search`, `severity`, `status`, `service`) | Bearer JWT |
| `GET` | `/api/incidents/:id` | Get incident details with populated runbook & timeline | Bearer JWT |
| `POST` | `/api/incidents` | Create a new incident | Bearer JWT |
| `PATCH` | `/api/incidents/:id` | Update incident fields (auto-logs status transitions & `resolvedAt`) | Bearer JWT |
| `POST` | `/api/incidents/:id/timeline` | Append a note or action entry to the root-cause timeline | Bearer JWT |
| `DELETE` | `/api/incidents/:id` | Delete an incident | Bearer JWT |
| `GET` | `/api/runbooks` | List runbooks (supports `search`, `service`, `tag`) | Bearer JWT |
| `POST` | `/api/runbooks` | Create a new runbook | Bearer JWT |
| `PATCH` | `/api/runbooks/:id` | Update a runbook | Bearer JWT |
| `DELETE` | `/api/runbooks/:id` | Delete a runbook & detach it from linked incidents | Bearer JWT |

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** v20+ and **npm**
- A **MongoDB Atlas** cluster (or local MongoDB instance)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd extension-friggalabs
```

### 2. Configure the backend
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` and set your MongoDB connection strings and JWT secret:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/pulseops?retryWrites=true&w=majority
MONGODB_TEST_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/pulseops_test?retryWrites=true&w=majority
JWT_SECRET=your-strong-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. (Optional) Seed demo data
```bash
npm run seed
```
This creates sample incidents, runbooks, and a demo account:
- **Email:** `demo@pulseops.dev`
- **Password:** `password123`

### 4. Install frontend dependencies
```bash
cd ../client
npm install
```

---

## Running the Application

Run backend and frontend in two separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm run dev
```

```bash
# Terminal 2 — React Frontend (http://localhost:5173)
cd client
npm run dev
```

Open **`http://localhost:5173`** in your browser. If you ran the seed script, click **Fill Demo Credentials** on the login page to explore immediately.

---

## Testing & Verification

Run the automated backend test suite (`node:test` + `supertest`):
```bash
cd server
npm test
```

What is covered (**11/11 tests passing**):
- **Core & Validation Suite (4 tests):** Health check (`200`), unknown route (`404`), auth guard (`401`), and Zod registration validation (`400`).
- **End-to-End MongoDB Integration Suite (7 tests):** User registration & JWT issuance, duplicate email conflict (`409`), invalid ObjectId handling (`400`), runbook CRUD & search, incident creation linked to runbook, timeline updates, status resolution + `resolvedAt` timestamp, dashboard MTTR/stats aggregation, and runbook deletion detaching linked incidents (`runbook: null`).

To verify the frontend production bundle:
```bash
cd client
npm run build
```

---

## AI Development Experience (Code0 VS Code Extension)

During development, the **[Code0 VS Code Extension (`frigga.code0`)](https://marketplace.visualstudio.com/items?itemName=frigga.code0)** was used across **4 specific engineering activities**. Full prompts, diffs, and verification notes are also archived in [docs/CODE0_LOG.md](docs/CODE0_LOG.md).

1. **Application Understanding & Architecture Walkthrough:**
   - *How Code0 helped:* Explored the repository and summarized the MERN structure, Express route hierarchy, Mongoose schemas, and React navigation flow.
   - *Independent verification:* Cross-checked Code0's summary directly against `server/src/app.js`, `server/src/models/Incident.js`, and `client/src/App.jsx`.
   - *Outcome:* Established a clear baseline and learned to scope subsequent prompts to specific files to stay efficiently within daily command limits.

2. **Security & Bug Fix — Regex Sanitization on Search/Filter Queries:**
   - *How Code0 helped:* Added an `escapeRegex(str)` helper in `server/src/controllers/incident.controller.js` and `server/src/controllers/runbook.controller.js` to sanitize `search`, `service`, and `tag` query parameters before constructing `new RegExp(..., 'i')`.
   - *Independent verification:* Reviewed `git diff` to verify all 12 standard JS RegExp metacharacters were escaped and confirmed searching special characters like `[` or `(` no longer triggers HTTP `500` syntax crashes.
   - *Outcome:* Hardened all 5 regex-based query filters against crashes and ReDoS.

3. **Automated Edge-Case API & Database Integrity Testing:**
   - *How Code0 helped:* Added 3 integration tests in `server/tests/api.test.js` covering duplicate email registration (`409`), malformed MongoDB ObjectIds (`400`), and runbook deletion detaching from linked incidents.
   - *Independent verification:* Ran `cd server && npm test` against MongoDB Atlas. Caught a real assertion mismatch on test #1 — HTTP `409` passed, but Code0 assumed the error string matched `/duplicate/` while `auth.controller.js` returns `"An account with this email already exists"`. Updated the assertion to `/already exists/i` and re-ran to confirm **11/11** tests pass.
   - *Outcome:* Expanded automated test coverage from 8 to 11 tests and validated every assertion against live API behavior.

4. **Frontend Component Enhancement — Inline Severity Escalation:**
   - *How Code0 helped:* Added a compact severity selector (`SEV1`–`SEV4`) and `handleSeverityChange` handler beside the status transition controls in `client/src/pages/IncidentDetailPage.jsx`.
   - *Independent verification:* Verified backend Zod validation in `server/src/validators/incident.validator.js` (`severity: z.enum(SEVERITIES).optional()`), ran `cd client && npm run build` (clean production build), and tested live severity updates in the browser with page refresh persistence.
   - *Outcome:* Responders can escalate or downgrade incident severity directly from the incident detail view.

---

## Known Limitations

- **No Pagination Yet:** `GET /api/incidents` and `GET /api/runbooks` currently return all matching documents; large production datasets would benefit from cursor or page-based pagination.
- **Local Runbook Checklist State:** The interactive step checkboxes inside the Incident Detail view are stored in local React state per session rather than persisted to MongoDB.
- **No Real-Time Push Updates:** Timeline entries require a refresh or local action to appear for other concurrent viewers (WebSockets/SSE are not implemented in this MVP).
- **Single-Workspace Access Model:** Authenticated users can view and manage all workspace incidents and runbooks without team-level tenancy or strict RBAC enforcement.

---

## Future Improvements

- **Webhook & Alert Ingestion:** Automatically create incidents from monitoring tools (e.g., Prometheus Alertmanager, Datadog, AWS CloudWatch, or Grafana).
- **Real-Time Collaboration:** Live WebSocket updates on incident timelines so multiple responders see changes without refreshing.
- **Notification Channels:** Automated Slack, Microsoft Teams, or email alerts when `SEV1`/`SEV2` incidents are opened or escalated.
- **Postmortem Export:** One-click generation of Markdown/PDF post-incident reports directly from an incident's timeline and resolution summary.
- **Role-Based Access Control (RBAC):** Fine-grained permissions for Admins, Responders, and Read-Only Stakeholders.
- **Runbook Versioning:** Track revisions to troubleshooting playbooks over time with diff history.
