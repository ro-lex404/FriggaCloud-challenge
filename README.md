# PulseOps — Cloud Incident & Runbook Tracker

PulseOps is a lightweight full-stack web application built with the MERN stack that unifies **production incident tracking** and **operational runbooks** in a single workspace. It helps engineering teams log outages, coordinate real-time root-cause investigations, attach step-by-step recovery playbooks, and measure recovery speed.

---

## Problem Statement

When production cloud services experience downtime or performance degradation, engineering teams frequently lose critical recovery time due to fragmented workflows:

- **Scattered incident context:** Outage status, severity, and ownership are often buried across chat threads, spreadsheets, and personal notes.
- **Disconnected recovery knowledge:** Troubleshooting steps ("runbooks") live in separate wikis or documents, forcing responders to search for fixes while under pressure.
- **Lost post-incident visibility:** Without structured timelines and Mean Time to Resolve (MTTR) tracking, teams struggle to identify recurring failure patterns and improve reliability.

---

## The Solution

PulseOps bridges live incident response with reusable operational knowledge:

- **Structured Incident Lifecycle:** Create and track incidents with severity levels (`SEV1` Critical to `SEV4` Low), affected service, owner, and clear state transitions (`Open → Investigating → Mitigated → Resolved`).
- **Live Root-Cause Timeline:** Log timestamped investigation updates and remediation actions directly on each incident so any responder joining mid-outage has immediate context.
- **Linked Searchable Runbooks:** Maintain reusable, service-tagged troubleshooting playbooks and link them directly to active incidents for faster recovery.
- **Operational Health Dashboard:** Automatically surface active high-severity incidents, open vs. resolved counts, and Mean Time to Resolve (MTTR) metrics.

---

## Who It Addresses

- **DevOps & Site Reliability Engineers (SREs):** Streamlines incident triage, standardizes response workflows, and preserves a clear audit trail during outages.
- **On-Call Backend & Cloud Developers:** Enables engineers—including newer team members—to execute proven recovery steps via linked runbooks without guesswork.
- **Engineering Managers & Tech Leads:** Provides real-time visibility into active production issues, incident hotspots by service, and team recovery performance.
- **Small-to-Midsize Cloud Teams & Startups:** Delivers structured incident management without the cost or setup overhead of heavy enterprise suites.

---

## Future Improvements

As the platform evolves beyond the core MVP, planned enhancements include:

- **Webhook & Alert Ingestion:** Automatically create incidents from monitoring tools (e.g., Prometheus Alertmanager, Datadog, AWS CloudWatch, or Grafana).
- **Real-Time Collaboration:** Live WebSocket updates on incident timelines so multiple responders see changes without refreshing.
- **Notification Channels:** Automated Slack, Microsoft Teams, or email alerts when `SEV1`/`SEV2` incidents are opened or escalated.
- **Postmortem Export:** One-click generation of Markdown/PDF post-incident reports directly from an incident's timeline and resolution summary.
- **Role-Based Access Control (RBAC):** Fine-grained permissions for Admins, Responders, and Read-Only Stakeholders.
- **Runbook Versioning:** Track revisions to troubleshooting playbooks over time with diff history.
