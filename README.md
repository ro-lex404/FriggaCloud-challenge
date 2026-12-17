# PulseOps — Cloud Incident & Runbook Tracker

PulseOps is a full-stack web application built with the **MERN stack (MongoDB, Express.js, React.js, Node.js)** that unifies **production incident tracking** and **operational runbooks** in a single workspace. It enables engineering teams to log outages, coordinate root-cause investigations, follow step-by-step recovery playbooks, and track recovery performance (MTTR).

---

## Problem Statement

When production cloud services experience downtime or performance degradation, engineering teams often lose critical recovery time due to fragmented workflows:

- **Scattered incident context:** Outage status, severity, and ownership are frequently buried across chat threads, spreadsheets, and personal notes.
- **Disconnected recovery knowledge:** Troubleshooting steps ("runbooks") live in separate wikis or documents, forcing responders to search for fixes under pressure.
- **Lost post-incident visibility:** Without structured timelines and Mean Time to Resolve (MTTR) tracking, teams struggle to spot recurring weak points and improve reliability.

### Who It Addresses

- **DevOps & Site Reliability Engineers (SREs):** Streamlines incident triage, standardizes response workflows, and preserves a clear audit trail during outages.
- **On-Call Backend & Cloud Developers:** Enables engineers—including newer team members—to execute proven recovery steps via linked runbooks without guesswork.
- **Engineering Managers & Tech Leads:** Provides real-time visibility into active production issues, severity distribution, and team recovery speed.
- **Small-to-Midsize Cloud Teams & Startups:** Delivers structured incident management without the cost or setup overhead of heavy enterprise suites.

---

## Features & Functionality

- **JWT Authentication:** Secure user registration, login, password hashing (`bcryptjs`), and protected API/UI routes with session persistence.
- **Operational Health Dashboard:** Live KPI cards (Active Critical `SEV1`/`SEV2`, Active Incidents, Mean Time to Resolve in minutes, Published Runbooks), severity distribution bars, lifecycle breakdown, and recent incidents list.
- **Incident Management & Lifecycle Workflow:**
  - Create, search, filter (by severity, status, service, assignee), and delete incidents.
  - Transition status cleanly across `Open → Investigating → Mitigated → Resolved`, automatically logging status changes to the timeline and recording `resolvedAt` for MTTR calculation.
  - Escalate or downgrade severity (`SEV1`–`SEV4`) inline from the incident detail view.
- **Live Root-Cause Timeline:** Post timestamped `Action Taken` or `Investigation Note` entries directly on any incident to maintain a chronological audit trail.
- **Linked Searchable Runbooks:**
  - Create, edit, search, and delete service-tagged troubleshooting playbooks with ordered recovery steps and tags.
  - Attach a runbook directly to an incident and check off recovery steps interactively during triage.
  - Deleting a runbook safely detaches it (`runbook: null`) from any linked incidents.
- **Validation & Error Handling:** Request payload validation using `Zod`, regex-escaped search filters to prevent ReDoS/invalid-regex crashes, and centralized Express error middleware handling Mongoose `CastError`, `ValidationError`, duplicate keys (`409`), and `404` routes.

---

## Technologies Used

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, React Router v6, Tailwind CSS, Lucide React |
| **Backend** | Node.js (ESM), Express.js, Mongoose, Zod, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Morgan |
| **Database** | MongoDB (MongoDB Atlas / local MongoDB) |
| **Testing** | Node.js built-in test runner (`node:test`), Supertest |
| **AI Tooling** | Code0 VS Code Extension (`frigga.code0`) |

---

## Application Architecture

```mermaid
flowchart LR
    Client["React + Vite SPA\n(Dashboard, Incidents, Runbooks)"] -->|REST JSON + Bearer JWT| API["Express.js REST API\n(Routes -> Zod Validation -> Controllers)"]
    API -->|Mongoose ODM| DB[("MongoDB\nUsers | Incidents | Runbooks")]
```

### Project Structure

```text
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── api/client.js           # Fetch wrapper with JWT header & error parsing
│   │   ├── context/AuthContext.jsx # Auth state & session restore
│   │   ├── components/             # Layout, Badges, Modal
│   │   └── pages/                  # Auth, Dashboard, Incidents, IncidentDetail, Runbooks
│   ├── vite.config.js              # Dev server & /api proxy to :5000
│   └── .env.example
├── server/                         # Node.js + Express backend
│   ├── src/
│   │   ├── config/db.js            # MongoDB connection helper
│   │   ├── models/                 # User, Incident (embedded timeline), Runbook
│   │   ├── validators/             # Zod schemas (auth, incident, runbook)
│   │   ├── middleware/             # JWT auth, Zod validator, centralized error handler
│   │   ├── controllers/            # Business logic & MongoDB aggregations
│   │   ├── routes/                 # /api/auth, /api/incidents, /api/runbooks, /api/dashboard
│   │   ├── app.js                  # Express app factory (imported by server & tests)
│   │   ├── server.js               # Entry point
│   │   └── seed.js                 # Demo data seeder
│   ├── tests/api.test.js           # Automated API & DB integration tests (11 tests)
│   └── .env.example
└── docs/
    ├── CODE0_LOG.md                # Detailed Code0 prompt & verification log
    └── screenshots/                # Application screenshots
```

### Core REST API Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/health` | Service health check | Public |
| `POST` | `/api/auth/register` | Register a new user & issue JWT | Public |
| `POST` | `/api/auth/login` | Authenticate user & issue JWT | Public |
| `GET` | `/api/auth/me` | Fetch current authenticated user | Bearer JWT |
| `GET` | `/api/dashboard/stats` | KPIs, severity/status breakdowns, MTTR, recent incidents | Bearer JWT |
| `GET` / `POST` | `/api/incidents` | List/filter incidents or create a new incident | Bearer JWT |
| `GET` / `PATCH` / `DELETE` | `/api/incidents/:id` | Get, update (status/severity/runbook), or delete incident | Bearer JWT |
| `POST` | `/api/incidents/:id/timeline` | Append a timestamped note or action to incident timeline | Bearer JWT |
| `GET` / `POST` | `/api/runbooks` | Search/list runbooks or create a new runbook | Bearer JWT |
| `GET` / `PATCH` / `DELETE` | `/api/runbooks/:id` | Get, update, or delete runbook (detaches linked incidents) | Bearer JWT |

---

## Setup & Installation

### Prerequisites
- **Node.js** v18+ (tested on Node v26)
- **MongoDB** (MongoDB Atlas free M0 cluster or local MongoDB instance)

### 1. Clone the Repository
```bash
git clone https://github.com/ro-lex404/FriggaCloud-challenge.git
cd FriggaCloud-challenge
```

### 2. Configure Backend Environment
```bash
cd server
cp .env.example .env
```
Edit `server/.env` and set your MongoDB connection string and JWT secret:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/pulseops?retryWrites=true&w=majority
MONGODB_TEST_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/pulseops_test?retryWrites=true&w=majority
JWT_SECRET=your-strong-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Install Dependencies
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 4. (Optional) Seed Demo Data
Populate sample incidents, timelines, runbooks, and a demo account (`demo@pulseops.dev` / `password123`):
```bash
cd server
npm run seed
```

---

## Running & Testing the Application

### Run in Development Mode
Open two terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — React Frontend (http://localhost:5173)
cd client
npm run dev
```

Open **`http://localhost:5173`** in your browser. If you ran `npm run seed`, click **Fill Demo Credentials** on the sign-in screen to log in immediately.

### Run Automated Tests
```bash
cd server
npm test
```
- Runs **4 core & validation tests** (health check, 404 handling, 401 auth guard, Zod payload validation) without requiring a database.
- Runs **7 end-to-end MongoDB integration tests** (auth registration, duplicate email `409`, runbook CRUD, incident lifecycle + timeline + MTTR stats, malformed ObjectId `400`, and runbook deletion referential cleanup) when `MONGODB_TEST_URI` is configured — **11/11 tests passing**.

### Build Frontend for Production
```bash
cd client
npm run build
```

---

## Screenshots

### Operational Dashboard
![Operational Dashboard](docs/screenshots/dashboard.png)

### Incidents List & Filters
![Incidents List](docs/screenshots/incidents.png)

### Incident Detail, Live Timeline & Linked Runbook Checklist
![Incident Detail](docs/screenshots/incidents-details.png)

### Searchable Runbooks Library
![Runbooks Library](docs/screenshots/runbooks.png)

---

## AI Development Experience (Code0)

During development, I used the **Code0 VS Code Extension (`frigga.code0`)** connected via OpenRouter for repository exploration, security hardening, test generation, and frontend feature work. After an initial broad exploration consumed half of the daily free request quota, I scoped subsequent prompts to exact file paths and ran all verification commands (`npm test`, `npm run build`, and live UI checks) independently.

Full prompt transcripts and diffs are recorded in [docs/CODE0_LOG.md](docs/CODE0_LOG.md). Summary of **4 documented Code0 activities**:

1. **Application Understanding & Architecture Review:**
   - *How Code0 helped:* Explored `server/` and `client/` to map out Express routes, Mongoose schemas, auth middleware, and React pages before making targeted edits.
   - *Independent verification:* Cross-checked Code0's summary against `server/src/app.js`, `server/src/models/Incident.js`, and `client/src/App.jsx` to verify route mounts and auth guards.
   - *Outcome:* Established a clear baseline for subsequent targeted tasks.

2. **Security & Bug Fix — Regex Sanitization in Search Queries:**
   - *How Code0 helped:* Added an `escapeRegex(str)` helper in `server/src/controllers/incident.controller.js` and `server/src/controllers/runbook.controller.js` to sanitize `search`, `service`, and `tag` query parameters before constructing `new RegExp(..., 'i')`.
   - *Independent verification:* Inspected `git diff` to confirm all 12 JavaScript RegExp metacharacters are escaped and verified special-character searches (e.g., `[` or `(`) no longer crash with HTTP `500`.
   - *Outcome:* Prevented regex syntax crashes and ReDoS across all search/filter endpoints.

3. **Testing — Edge-Case API & Database Integrity Tests:**
   - *How Code0 helped:* Added 3 end-to-end integration tests in `server/tests/api.test.js` for duplicate email registration (`409`), malformed ObjectId lookup (`400`), and verifying deleted runbooks detach cleanly (`runbook: null`) from linked incidents.
   - *Independent verification:* Ran `cd server && npm test` against MongoDB Atlas. Caught a real test failure on test #1: HTTP `409` succeeded, but Code0 guessed the error message matched `/duplicate/` while `auth.controller.js` returns `"An account with this email already exists"`. Updated the assertion to `/already exists/i` and re-verified **11/11 tests passing**.
   - *Outcome:* Increased test coverage from 8 to 11 automated tests while validating every assertion independently.

4. **Frontend Component Enhancement — Inline Severity Escalation:**
   - *How Code0 helped:* Added `SEVERITIES`, `handleSeverityChange()`, and a styled severity `<select>` next to the status transition controls in `client/src/pages/IncidentDetailPage.jsx`.
   - *Independent verification:* Confirmed backend Zod validation supports `PATCH /api/incidents/:id` with `{ severity }`, verified `cd client && npm run build` compiled cleanly, and tested changing incident severity live in the browser with persistence across page refresh.
   - *Outcome:* Responders can now escalate or downgrade incident severity directly from the incident detail view.

---

## Known Limitations

- **No pagination on list endpoints:** `GET /api/incidents` and `GET /api/runbooks` return all matching documents; large datasets (>1,000 records) would benefit from cursor or page-based pagination.
- **Single-workspace model:** All authenticated users share the same incidents and runbooks pool without multi-tenant organization isolation or granular RBAC enforcement.
- **No real-time push updates:** Timeline updates and status changes require a page refresh or new action to appear for other concurrent users (no WebSocket / SSE layer yet).
- **Local-only runbook checklist state:** Ticking off recovery steps inside an incident's linked runbook is stored in component state for active triage rather than persisted per incident in MongoDB.

---

## Future Improvements

- **Webhook & Alert Ingestion:** Automatically open incidents from monitoring tools (Prometheus Alertmanager, Datadog, AWS CloudWatch, Grafana).
- **Real-Time Collaboration:** Live WebSocket updates on incident timelines and status transitions.
- **Notification Channels:** Automated Slack, Microsoft Teams, or email alerts when `SEV1`/`SEV2` incidents are opened or escalated.
- **Postmortem Export:** One-click Markdown/PDF post-incident report generation from an incident's timeline and resolution summary.
- **Role-Based Access Control (RBAC):** Fine-grained permissions for Admins, Responders, and Read-Only Stakeholders.
- **Runbook Versioning:** Revision history and diffs for operational playbooks.
