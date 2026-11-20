<div align="center">

# 🌿 Lifedash

**Your whole life in one calm, local-first dashboard.**  
*Tasks, projects, habits, goals, notes, a daily reflection journal, and a 24-hour day planner — in one unified, offline-first workspace.*

<br/>

[![CI](https://img.shields.io/github/actions/workflow/status/JavohirMX/lifedash/ci.yml?branch=main&style=flat-square&logo=github&label=CI)](https://github.com/JavohirMX/lifedash/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e.svg?style=flat-square)](LICENSE)
[![Node Version](https://img.shields.io/badge/Node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Python Version](https://img.shields.io/badge/Python-%3E%3D3.11-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable-blueviolet?style=flat-square&logo=pwa&logoColor=white)](app/)
[![Frontend](https://img.shields.io/badge/React_18-Vite_5-61DAFB?style=flat-square&logo=react&logoColor=black)](app/)
[![Backend](https://img.shields.io/badge/FastAPI-SQLite-009688?style=flat-square&logo=fastapi&logoColor=white)](server/)
[![Tests](https://img.shields.io/badge/Tests-782%20passing-2b7a50?style=flat-square&logo=vitest&logoColor=white)](Makefile)

<br/>

[Live Sample Sandbox](http://localhost:5173/?sample) • [Quickstart](#getting-started) • [Key Features](#key-features) • [Architecture](#architecture) • [Self-Hosting](#self-hosting) • [Documentation](#documentation)

<br/>

<a href="shots/home-desktop.png">
  <img src="shots/home-desktop.png" alt="Lifedash Home - daily briefing with next-action hero, commitments, habits, journal, and radar panels" width="100%">
</a>
<sub><strong>Home Briefing</strong> — daily orientation with a single unblocked next-action hero, today's schedule, habits, and reflection.</sub>

</div>

<br/>

<table align="center" width="100%">
  <tr>
    <td width="50%" align="center">
      <a href="shots/planner.png">
        <img src="shots/planner.png" alt="24-hour day planner with visual time blocking" width="100%">
      </a>
      <br>
      <sub><strong>24-Hour Day Planner</strong> — drag-and-drop time blocking, recurring routines, and external calendar overlays.</sub>
    </td>
    <td width="50%" align="center">
      <a href="shots/week-dark.png">
        <img src="shots/week-dark.png" alt="Week view in dark mode with overdue strip and drag-to-reschedule days" width="100%">
      </a>
      <br>
      <sub><strong>Week View (Modern Dark)</strong> — 7-day workload distribution with drag-to-reschedule and overdue strip.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="shots/habits.png">
        <img src="shots/habits.png" alt="Habits tracking with streak counts and ISO-week history grids" width="100%">
      </a>
      <br>
      <sub><strong>Habits & Routines</strong> — streaks, completion rates, target steppers, and ISO-week history grids.</sub>
    </td>
    <td width="50%" align="center">
      <a href="shots/journal.png">
        <img src="shots/journal.png" alt="Daily reflection journal with mood tracking" width="100%">
      </a>
      <br>
      <sub><strong>Daily Journal</strong> — quiet daily reflection with mood scoring, daily highlights, and rich notes.</sub>
    </td>
  </tr>
</table>

<details>
<summary>📱 <strong>Click to view Mobile PWA Experience</strong></summary>
<br>
<p align="center">
  <img src="shots/home-mobile.png" alt="Lifedash Home on mobile with bottom dock navigation" width="340">
  <br>
  <sub><strong>Responsive Mobile PWA</strong> — bottom dock navigation, swipe gestures (schedule, complete, trash), and 320px responsive layout.</sub>
</p>
</details>

> [!TIP]
> **Try without touching your data:** Append `?sample` to your local dev or self-hosted URL (`http://localhost:5173/?sample`) to explore a completely fictional, fully populated sandbox. It operates in an isolated storage namespace and never touches your real database or sync settings.

---

## 💡 Why Lifedash?

Most productivity suites scatter your focus across disjointed apps or overwhelm you with walls of equal-weight widgets. Lifedash is built on different principles:

- **Local-first & sovereign by default:** Your data lives on your device in IndexedDB and works 100% offline. No third-party account required, no telemetry, and zero mandatory cloud services.
- **"One next action" clarity:** Instead of paralysis by infinite lists, the Home briefing surfaces one recommended unblocked action alongside today's hard commitments.
- **Unified life operating system:** Tasks, subtasks, projects, recurring habits, long-term goals, rich-text notes, a daily reflection journal, and an hourly planner share a single coherent data model.
- **16 crafted visual styles:** Built on semantic design tokens. Switch effortlessly between **Paper** (the calm editorial default), **Terminal**, **Modern Dark**, **High Contrast**, **Luxury**, **Retro**, and 10 others — each with full light/dark fidelity.
- **Yours to self-host:** When you want multi-device synchronization, spin up the lean FastAPI + SQLite backend with a single Docker command. You own the SQLite file and file blobs.
- **Human-in-the-loop AI & MCP:** Optional, privacy-preserving AI planning (local via Ollama/LM Studio or cloud via OpenRouter/OpenAI) where nothing changes without your explicit review, plus dual Model Context Protocol (MCP) servers for autonomous workflows.

---

<span id="key-features"></span>
## ✨ Key Features

### 🎯 Plan & Schedule
- **24-Hour Day Planner:** Visual hourly time-blocking with day/week layouts, circular clock visualization, recurring routines, and tap-to-schedule or drag-and-drop.
- **Calendar Subscriptions (.ics & Google Calendar):** Subscribe to Google Calendar, Apple iCloud, Outlook, or any webcal feed to overlay external events directly on your day plan.
- **Task-Linked Focus Sessions:** Built-in Pomodoro/stopwatch timer linked to specific tasks; sessions crossing midnight split honestly across both days.
- **Week & Month Overviews:** Seven-day view with an overdue catch-up tray and drag-to-reschedule, plus an interactive month calendar with day drill-downs.
- **Today & Backlog Horizons:** Dedicated views for today's commitments, upcoming 14-day pipeline, and a safe parking lot for unscheduled ideas.

### ⚡ Frictionless Capture & Tasks
- **Natural Language Quick-Add:** Type `"Submit quarterly report tomorrow 4pm #work"` to parse dates, times, and tags instantly.
- **Subtasks & Blocker DAGs:** Nested checklist subtasks and `blockedBy` task dependencies with visual warning badges and cycle prevention.
- **Advanced Recurrence (RRULE):** Flexible repeating cadences (daily, custom weekdays, monthly intervals) powered by standard iCalendar RRULEs.
- **TipTap Rich Text:** ProseMirror-powered rich notes on any task with markdown shortcuts, headings, lists, checklists, links, and file attachments.
- **Touch Gestures & Shortcuts:** Mobile swipe gestures to complete, schedule, or trash tasks; desktop single-key shortcuts (`?` reveals the full shortcut map).

### 🌱 Habits, Goals & Reflection
- **Habit Streaks & History:** Daily or custom-weekday tracking, numeric counter targets with steppers, streak counters, and ISO-week completion grids.
- **Connected Goals:** Define milestones, set target horizons, and track live percentage progress aggregated from linked tasks.
- **Guided Weekly Review:** 4-step reflection flow to audit accomplishments, identify bottlenecks, celebrate wins, and plan the coming week.
- **Daily Reflection Journal:** Dedicated reflection workspace with 1–5 mood tracking, daily highlight recording (broadcasts to the TV dashboard), and rich journaling.
- **Global Command Palette (`Ctrl/⌘ + K`):** Lightning-fast fuzzy search across all tasks, notes, journal entries, goals, and system navigation.

### 🤖 Optional AI & Model Context Protocol (MCP)
- **100% Opt-in & Private:** Completely disabled by default. No network requests are made until explicitly enabled in Settings.
- **Local or Cloud LLMs:** Connect to Ollama, LM Studio, OpenRouter, OpenAI, or any OpenAI-compatible `/chat/completions` endpoint.
- **Interactive Proposal Cards:** AI subtask breakdowns, day plan time blocks, or note action-item extractions are rendered as interactive checklists for your approval before writing to disk.
- **Dual MCP Servers:**
  - **Read-Only Snapshot MCP (`mcp/server.mjs`):** Offline agents safely inspect an exported Lifedash JSON snapshot via stdio.
  - **Live Agent API MCP (`mcp/agent-server.mjs`):** Autonomous agents manage tasks and read data through scoped, revocable Bearer tokens.

### 🔒 Resilient Sync & Ambient Kiosk
- **Self-Hosted FastAPI Backend:** Incremental synchronization using `base_rev` optimistic concurrency and tombstone deletion tracking.
- **Offline Changes Queue:** Queue writes seamlessly while traveling or offline; updates merge automatically upon reconnection.
- **Data Portability:** Complete JSON backup & restore, Todoist CSV import, generic CSV import, and Markdown export for Obsidian.
- **Ambient TV Dashboard:** Standalone full-screen kiosk display mode designed for wall-mounted tablets or ambient monitors.

---

<span id="architecture"></span>
## 🏗 Architecture / How It Works

Lifedash is designed around a **local-first, source-of-truth hierarchy**. The browser's IndexedDB database is the definitive primary storage; the self-hosted sync server is purely a coordination and replication layer.

```mermaid
flowchart TB
    subgraph Client["Client Tier (On-Device PWA / Desktop / Mobile)"]
        UI["React 18 UI & Views<br/>(Home, Planner, Tasks, Habits, Journal)"]
        TipTap["TipTap Rich Editor<br/>(ProseMirror JSON)"]
        Dexie[("IndexedDB (Dexie 4.0)<br/>★ Local Source of Truth")]
        OfflineQ["Offline Changes Queue<br/>& Conflict Resolver"]
        
        UI <--> TipTap
        UI <--> Dexie
        Dexie <--> OfflineQ
    end

    subgraph SyncService["Sync Tier (Optional Self-Hosted Backend)"]
        FastAPI["FastAPI Sync Engine<br/>(Throttling, Token Auth, Body Capping)"]
        SQLite[("SQLite DB<br/>(lifedash.db)")]
        BlobDir[("Local Blob Storage<br/>(/data/blobs)")]
        
        FastAPI <--> SQLite
        FastAPI <--> BlobDir
    end

    subgraph Integrations["Integrations & AI Tier (Optional)"]
        LLM["Local / Cloud LLM<br/>(Ollama / LM Studio / OpenAI)"]
        MCP["Model Context Protocol (MCP)<br/>(Snapshot & Live Agent API)"]
        CalFeeds["External Calendar Feeds<br/>(Google Cal, iCloud, Outlook .ics)"]
    end

    OfflineQ <-->|"Incremental Push / Pull<br/>(base_rev Optimistic Concurrency)"| FastAPI
    UI -.->|"Strict Human-in-the-Loop Review"| LLM
    MCP -.->|"Read Snapshot / Bearer Agent API"| FastAPI
    UI <-.->|"Webcal & OAuth Read"| CalFeeds

    classDef client fill:#f7f6f2,stroke:#0f766e,stroke-width:2px,color:#1b1c18;
    classDef server fill:#f0fdfa,stroke:#0d9488,stroke-width:2px,color:#134e4a;
    classDef ext fill:#fdf4ff,stroke:#a21caf,stroke-width:2px,color:#701a75;
    class Client client;
    class SyncService server;
    class Integrations ext;
```

### Core Architecture Principles
1. **Local-First Speed:** Every read, write, filter, and search operates against client-side IndexedDB instantly with zero network latency.
2. **Optimistic Concurrency:** During sync, the client pushes changes declaring its `base_rev`. If the server revision matches, changes commit; if another device committed first, the server returns the latest state for automatic reconciliation.
3. **Hardened Boundary:** The sync server enforces login exponential backoff, SHA-256 token hashing, strict JSON payload caps (10 MB), and dedicated blob quotas (25 MB/file, 200 MB total).

---

## 🛠 Tech Stack

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Frontend Core** | **React 18**, **TypeScript 5.6**, **Vite 5** | High-performance reactive web application & PWA |
| **Client Storage** | **IndexedDB** via **Dexie.js 4.0** | Offline-first reactive local database |
| **Rich Text & Engine**| **TipTap 3** (ProseMirror), **rrule** | Notes, structured markdown, recurrence rules |
| **Styling & Icons** | **Modern CSS Tokens**, **Lucide Icons** | 16 swappable design themes, zero UI library lock-in |
| **Sync Server** | **FastAPI**, **Python 3.11+**, **Uvicorn** | Lean, high-throughput asynchronous sync backend |
| **Server Database** | **SQLite 3** | Single-file zero-configuration persistence |
| **AI & Tooling** | **Model Context Protocol (MCP)**, **Ollama** | Structured JSON snapshots & live agent automation |
| **Testing & CI** | **Vitest**, **Pytest**, **Playwright**, **GitHub Actions** | 780+ automated unit, integration, and keyboard tests |

---

<span id="getting-started"></span>
## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your machine:
- **Node.js**: `v20.0.0` or higher ([Node.js Downloads](https://nodejs.org/))
- **Python**: `3.11` or higher ([Python Downloads](https://www.python.org/))
- **uv** (Recommended Python manager): `curl -LsSf https://astral.sh/uv/install.sh | sh` ([astral.sh/uv](https://docs.astral.sh/uv/))
- **Docker & Docker Compose** *(optional, for containerized self-hosting)*

---

### Quickstart (One Command)

The fastest way to install dependencies and boot both the frontend and sync server together:

```bash
# Clone the repository
git clone https://github.com/JavohirMX/lifedash.git
cd lifedash

# Install dependencies and start the local dev stack
make quickstart
```

Once running:
- 📱 **Frontend App:** Open [http://localhost:5173](http://localhost:5173) in your browser.
- 🧪 **Fictional Sandbox:** Explore [http://localhost:5173/?sample](http://localhost:5173/?sample) (instant demo data).
- 🔄 **Sync Server:** Running at [http://127.0.0.1:8787](http://127.0.0.1:8787).

---

### Running Components Individually

If you prefer to run services in separate terminals:

#### 1. Frontend PWA (`app/`)
```bash
cd app
npm ci
npm run dev        # Starts Vite on http://localhost:5173
```

#### 2. Sync Server (`server/`)
```bash
cd server

# Using uv (fastest):
uv sync --all-groups
SYNC_DB=./dev.db SYNC_OPEN_REGISTRATION=1 uv run uvicorn app.main:app --host 127.0.0.1 --port 8787 --no-proxy-headers

# Or using standard pip & venv:
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
SYNC_DB=./dev.db SYNC_OPEN_REGISTRATION=1 uvicorn app.main:app --host 127.0.0.1 --port 8787 --no-proxy-headers
```

#### 3. MCP Server (`mcp/`)
```bash
cd mcp
npm ci

# Read-only snapshot mode:
node server.mjs --snapshot /path/to/lifedash-backup.json

# Or live Agent API mode (requires running sync server + agent token):
export LIFEDASH_SERVER_URL="http://localhost:8787"
export LIFEDASH_AGENT_TOKEN="your_agent_token"
node agent-server.mjs
```

---

<span id="self-hosting"></span>
## 🐳 Self-Host with Docker

Deploy the complete Lifedash stack (Frontend PWA + FastAPI Sync Backend) with persistent data:

```bash
# Build and start services in the background
docker compose up --build -d

# Check running status
docker compose ps
```

- **Web App:** [http://localhost:8080](http://localhost:8080)
- **Sync API:** [http://localhost:8787](http://localhost:8787)
- **Self-Host Verification Checklist:** Open [http://localhost:8080/selfhost.html](http://localhost:8080/selfhost.html) to verify setup and security steps.

To connect your browser PWA to the sync service, navigate to **Settings → Sync** inside the app and enter `http://localhost:8787` (or your public HTTPS reverse-proxy domain).

<details>
<summary>⚙️ <strong>Configuration & Environment Variables</strong></summary>

<br>

All backend settings can be configured via environment variables:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `SYNC_DB` | `/data/lifedash.db` | Absolute path to SQLite database file. |
| `SYNC_BLOB_DIR` | `<dir(DB)>/blobs` | Directory storing attachment blobs. |
| `SYNC_OPEN_REGISTRATION` | `0` | Set to `1` to allow new user account registrations. |
| `SYNC_CORS_ORIGINS` | `*` | Comma-separated list of allowed browser origins (e.g. `https://dash.example.com`). |
| `SYNC_MAX_BODY_MB` | `10` | Maximum request body limit for JSON APIs (in MB). |
| `SYNC_ATTACHMENT_QUOTA_MB` | `200` | Disk storage quota for file attachments per instance (in MB). |
| `SYNC_ATTACHMENT_MAX_FILE_MB` | `25` | Maximum single attachment upload size (in MB). |
| `SYNC_TRUSTED_PROXY_HOPS` | `0` | Number of trusted reverse proxies in front. `0` ignores `X-Forwarded-For`. |
| `SYNC_TRUSTED_PROXY_IPS` | `loopback` | Comma-separated proxy CIDRs/IPs allowed to supply `X-Forwarded-For`. |
| `SYNC_GOOGLE_ENABLED` | `0` | Set to `1` to activate Google Calendar sync integration. |

</details>

<details>
<summary>🛡️ <strong>Production Hardening & Reverse Proxy (Caddy / Nginx)</strong></summary>

<br>

> [!IMPORTANT]
> **Always Terminate TLS in Production:**  
> Lifedash uses Bearer tokens for session and agent authentication. When exposing the sync server to the internet, you **must** place a TLS-terminating reverse proxy in front of port `8787`.

#### Example Caddyfile:
```caddyfile
dash.example.com {
    reverse_proxy 127.0.0.1:8787
}
```

#### Why `--no-proxy-headers` is mandatory:
Lifedash resolves client IP addresses safely under explicit `SYNC_TRUSTED_PROXY_HOPS` rules to prevent IP-spoofing attacks against login rate limiters. Always keep `--no-proxy-headers` enabled on Uvicorn as configured in the shipped Dockerfile and scripts.

For exhaustive self-hosting and backup advice, read [server/SELFHOST.md](server/SELFHOST.md) and [docs/self-host-hardening.md](docs/self-host-hardening.md).

</details>

---

## 📂 Project Structure

```text
lifedash/
├── app/                  # React 18 + TypeScript + Vite PWA
│   ├── src/
│   │   ├── components/   # Modular UI panels, modals, and input controls
│   │   ├── views/        # Top-level surfaces (Home, Planner, Habits, Journal, etc.)
│   │   ├── ai/           # Context builders, proposal parsers, and LLM providers
│   │   ├── theme.ts      # 16 visual design styles and theme controllers
│   │   └── sync.ts       # IndexedDB replication engine and offline changes queue
│   ├── DESIGN.md         # Design system tokens, typography rules, and spacing scale
│   └── package.json
│
├── server/               # FastAPI + SQLite synchronization backend
│   ├── app/
│   │   ├── main.py       # REST API endpoints, CORS, and request body guards
│   │   ├── db.py         # SQLite schema initialization and connection management
│   │   ├── auth.py       # PBKDF2 password hashing & SHA-256 session token digests
│   │   └── agent.py      # Scoped Agent API keys and attachment blob handler
│   ├── SELFHOST.md       # Production deployment and backup guide
│   └── pyproject.toml
│
├── mcp/                  # Model Context Protocol servers
│   ├── server.mjs        # Read-only snapshot MCP server (stdio)
│   ├── agent-server.mjs  # Live authenticated Agent API MCP server
│   └── package.json
│
├── shots/                # High-resolution application screenshots and previews
├── docs/                 # Architectural specifications, AI privacy docs, and UX audits
│   ├── ARCHITECTURE.md   # System architecture rationale and platform wrappers
│   ├── SPEC.md           # Formal product specification and data schemas
│   ├── AI.md             # AI integration guidelines and privacy model
│   └── self-host-hardening.md # Security limits, proxy settings, and backup recovery
│
├── scripts/              # Dev launchers, Docker setup helpers, and smoke tests
├── docker-compose.yml    # Root multi-container full-stack composition
└── Makefile              # Canonical automation targets for dev, build, and test
```

---

## 🧪 Testing & Verification

Lifedash enforces high test coverage across all layers with 780+ automated tests:

```bash
# Run the complete test suite across app, server, and MCP
make test

# Run individual test suites
make test-app          # Vitest suite (619 tests: logic, sync, UI components)
make test-server       # Pytest suite (160 tests: auth, sync protocol, attachments)
make test-mcp          # Node test suite (3 tests: MCP snapshot protocols)
make test-keyboard     # Playwright keyboard navigation & accessibility suite

# Compile production bundle
make build             # Builds optimized PWA bundle to app/dist/

# Interactive setup preflight
make setup-check       # Read-only Docker & Compose preflight check
```

---

<span id="documentation"></span>
## 📚 Documentation

- [PRODUCT.md](PRODUCT.md) — Product philosophy, user principles, and non-goals
- [app/DESIGN.md](app/DESIGN.md) — Design tokens, typography hierarchy, and accessibility rules
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Architectural decisions and cross-platform strategy
- [docs/SPEC.md](docs/SPEC.md) — Complete data model and view behavior specification
- [docs/AI.md](docs/AI.md) — Optional AI assistant guide, supported models, and MCP tools
- [server/SELFHOST.md](server/SELFHOST.md) — Self-hosting guide, TLS termination, and backup safety
- [docs/self-host-hardening.md](docs/self-host-hardening.md) — Security settings, proxy hops, and rate limiting

---

## 🤝 Contributing

Contributions are welcome! Please ensure that:
1. All changes are accompanied by unit tests.
2. The full test suite passes with `make test`.
3. The production build passes with `make build`.
4. Code adheres to the local-first principles and calm design standards outlined in [PRODUCT.md](PRODUCT.md) and [app/DESIGN.md](app/DESIGN.md).

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

© 2026 Lifedash contributors.
