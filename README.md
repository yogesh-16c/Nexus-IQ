<div align="center">
  <h1>NexusIQ</h1>
  <p><strong>Engineering Intelligence, Connected</strong></p>
  <p>
    An executive-grade Engineering Intelligence & DORA Analytics platform that correlates real-time telemetry across <strong>GitHub</strong>, <strong>Jira</strong>, <strong>SonarQube</strong>, and <strong>Jenkins</strong> into unified delivery, quality, and risk insights.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Recharts-Analytics-2563EB?style=for-the-badge" alt="Recharts" />
  </p>
</div>

---

## Overview

Modern engineering organizations generate fragmented signals across source control, issue trackers, static analysis tools, and CI/CD runners. **NexusIQ** unifies these disconnected streams into a single operational command center—giving Engineering Managers, Tech Leads, and VPs of Engineering clear visibility into **DORA metrics**, **sprint velocity**, **code review bottlenecks**, **technical debt**, and **delivery risks**.

---

## Key Features & Modules

- **Executive Overview (`/dashboard`):** Organization-wide Engineering Health Score, DORA metrics (Deployment Frequency, Lead Time for Changes, Change Failure Rate, MTTR), cross-tool correlation alerts, and global project/date-range filtering.
- **Portfolio & Project Intelligence (`/projects`, `/projects/:projectId`):** Track health statuses, ownership, and delivery velocity across multiple repositories and services (*Core Payments API*, *Checkout Experience v3*, *Telemetry Ingestion Pipeline*, *Enterprise SSO & RBAC*, *Unified UI Foundation*, and *Release Gate Automation*) with full CRUD support.
- **Delivery & Sprint Tracking (`/delivery`, `/sprints`):** Weekly deployment frequency charts, cycle-time breakdowns, 14-day sprint burndown curves, historical velocity tracking, and side-by-side sprint comparisons.
- **Pull Request Bottleneck Analyzer (`/pull-requests`):** Track open PR aging, reviewer turnaround latency, merge throughput, and review workload distribution.
- **Code Quality & Technical Debt (`/quality`):** Monitor SonarQube quality gate statuses, unit test coverage trends, technical debt hours, and issue severity distributions.
- **CI/CD Pipeline Inspector (`/cicd`):** Real-time Jenkins pipeline health cards, build pass/fail ratios, duration trends, and an interactive build stage & log inspector modal.
- **Teams & Risk Center (`/teams`, `/teams/:teamId`, `/risks`):** Roster and workload analytics across 6 engineering squads, coupled with an actionable Risk Center featuring severity matrices, evidence logs, and owner/status workflows.
- **Engineering AI Copilot (`/copilot`):** Context-aware assistant that queries active project, date-range, and integration datasets to return structured metrics, evidence badges, and deep-linked recommendations.
- **Automated Reporting & Integrations (`/reports`, `/integrations`, `/settings`):** Generate executive engineering reports with CSV export and print layouts, manage GitHub/Jira/SonarQube/Jenkins sync status, and switch themes or reset demo state in one click.

---

## System Architecture

NexusIQ follows a unidirectional **3-Tier Client Telemetry Architecture** that ingests multi-tool signals, normalizes them into a unified domain store, and exposes analytical services to the UI:

| Architecture Layer | Core Modules | Responsibilities |
| :--- | :--- | :--- |
| **1. Telemetry Ingestion** | `GitHub` · `Jira` · `SonarQube` · `Jenkins` | Captures PR velocity, sprint burndown, code coverage, tech debt, and CI/CD pipeline build logs. |
| **2. State & Domain Engine** | `src/data/*` · `src/services/*` · `LocalStorage` | Normalizes cross-tool metrics, persists workspace state, powers the **AI Copilot** query engine, and generates CSV/print reports. |
| **3. Presentation & Analytics** | `React 19` · `Recharts` · `Tailwind CSS v4` | Renders interactive DORA dashboards, sprint comparisons, severity risk matrices, and Light/Dark theme tokens. |

**Data Flow:** `External Tool Signals` ➔ `Seeded / LocalStorage Telemetry Store` ➔ `Domain & Copilot Services` ➔ `Interactive React + Recharts Views`

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | React 19 + TypeScript | Component architecture and strict end-to-end type safety |
| **Build Tool** | Vite 8 | Ultra-fast HMR development server and production bundling |
| **Routing** | React Router v7 | Multi-module client-side routing with protected app shell |
| **Styling & Motion** | Tailwind CSS v4 + Motion | Custom Light/Dark CSS variable design tokens and fluid layout transitions |
| **Data Visualization** | Recharts | Responsive Line, Bar, Area, Donut, and Sparkline telemetry charts |
| **Forms & Validation** | React Hook Form + Zod | Schema-validated project creation, auth flows, and integration modals |
| **Icons** | Lucide React | Crisp, consistent engineering iconography |

---

## Getting Started

### Prerequisites
- **Node.js** `>= 18.0.0`
- **npm** `>= 9.0.0` (or `pnpm` / `yarn`)

### Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/nexusiq.git](https://github.com/your-username/nexusiq.git)
   cd nexusiq

2. **Install dependencies:**
   ```bash
     npm install

3. **Start the development server:**
   ```bash
   npm run dev

4.**Open in browser:
   Navigate to http://localhost:5173 (or the port displayed in your terminal).**   

5.**Build for Production**
   ```bash
      npm run build
      npm run preview

Markdown

## License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for more information.
