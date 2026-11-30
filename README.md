<div align="center">
  <h1>🚀 Prep OS</h1>
  <p><strong>The Ultimate Placement & DSA Tracker Monorepo Platform</strong></p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/Express.js-404D59?style=for-the-badge" alt="Express" />
    <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis" />
    <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  </p>
</div>

---

**Prep OS** is an end-to-end, high-performance monorepo platform designed for computer science students and professionals. It provides a comprehensive suite to manage placement preparation, track DSA (Data Structures and Algorithms) problems, master CS theory, and organize portfolio projects.

## ✨ Key Features

- 🧠 **DSA Problem Tracker & NeetCode 150:** Full lifecycle tracking with difficulty filters, topic roadmaps, NeetCode 150 interactive checklist, and LeetCode profile synchronization.
- 🤖 **Autonomous AI Copilot (ReAct Agent):** Integrated AI mentor powered by Google Gemini 2.5 Flash Lite (`@google/genai`). Performs live database telemetry audits, cross-references CS Theory and DSA progress, auto-syncs live LeetCode stats, and mutates MongoDB state (logging doubts) with a macOS Genie Lamp animated UI drawer.
- ⚡ **High-Performance Architecture:** Implements a Redis Cache-Aside pattern for LeetCode synchronization with automatic fallbacks and write-through invalidation.
- 📊 **Interactive CS Theory & DSA Roadmaps:** Tree-structured roadmap navigation with recursive node status roll-ups (pending / in-progress / done) dynamically computed across core CS subjects (OS, DBMS, CN, OOP, Aptitude).
- 🎨 **Accessibility & Design System:** WCAG AA contrast compliant dark/light themes, card layering hierarchy, project tag management, and 6-month activity heatmaps.
- 🔒 **Secure Authentication:** HttpOnly cookie-based session management with JWT, bcrypt password hashing, CSRF defense, and strict user-tenant data isolation.
- 📈 **Unified Analytics Dashboard:** Modern responsive dashboard powered by Next.js App Router, Recharts, Framer Motion, and Lucide React.
- 🎯 **Dedicated Doubts Queue & Modal:** Revision queue with blurred backdrop popups, priority levels, and one-click resolution.
- 💻 **Expandable Code Reader & LaTeX Math:** AI Copilot with expandable wide IDE view (up to 780px), one-click code copy, and styled $O(n)$ math chips.

---

## 🏛️ System Architecture

```mermaid
graph TB
  subgraph Client ["Client Application (apps/web - Next.js 16 + React 19)"]
    direction TB
    AppRouter["App Router (app/)<br/>• /dashboard/dsa<br/>• /dashboard/doubts<br/>• /dashboard/theory<br/>• /dashboard/projects<br/>• /dashboard/profile"]
    FeatureSlices["Feature Slices (src/features/)<br/>• dsa • doubts • roadmap<br/>• profile • agent • projects • auth"]
    UIPrimitives["Shared & Primitives (src/components/)<br/>• ui/ (Button, Input, Modal, CustomSelect)<br/>• providers/ (Theme, Query)<br/>• shared/ (Logo, Emblem, SummaryStatCard)"]
    
    AppRouter --> FeatureSlices
    FeatureSlices --> UIPrimitives
  end

  subgraph Gateway ["Transport & Security"]
    HttpOnlyCookie["HttpOnly Cookies + JWT<br/>CSRF Origin Check + SameSite"]
  end

  subgraph Server ["Backend API Layer (apps/api - Express 5 ESM)"]
    direction TB
    Controllers["Express Controllers & Middlewares<br/>(Auth, DSA, Doubts, Roadmap, Projects)"]
    AgentService["agentService (ReAct Loop)<br/>Google Gemini 2.5 Flash Lite"]
  end

  subgraph Storage ["Datastore & Cache Layer"]
    Mongo[("MongoDB 7.0<br/>• Users & Streaks<br/>• RoadmapProgress (KV Map)<br/>• Doubts & Projects")]
    Redis[("Redis 7 (ioredis)<br/>Cache-Aside (TTL 1h)<br/>LeetCode Profile Stats")]
  end

  subgraph External ["External Third-Party APIs"]
    LeetCodeAPI["LeetCode GraphQL API"]
    GeminiAPI["Google Gemini AI API"]
    GitHubAPI["GitHub REST API"]
  end

  Client -- "REST / JSON (Credentials: Include)" --> Gateway
  Gateway --> Server

  Controllers --> Redis
  Controllers -- "On Cache Miss / Sync" --> LeetCodeAPI
  Controllers --> Mongo

  AgentService -- "Multi-turn ReAct" --> GeminiAPI
  AgentService -- "Deterministic Tools" --> Mongo
```

---

## 🛠️ Tech Stack & Architecture

### Frontend (`apps/web`)
- **Framework:** Next.js 16 (App Router), React 19
- **Architecture:** Feature-Sliced Design (Vertical Slices)
- **Styling:** Tailwind CSS v4
- **Data Fetching:** TanStack Query v5
- **Icons & Motion:** Lucide React, Framer Motion

### Backend (`apps/api`)
- **Framework:** Node.js, Express 5 (ESM)
- **Database:** MongoDB 7.0 (Mongoose 9)
- **Caching:** Redis 7 (ioredis) Cache-Aside pattern
- **AI / LLM:** Google Gemini 2.5 Flash Lite (`@google/genai`), Autonomous ReAct Tool Calling
- **Validation:** Zod (shared with client via `@prep-os/shared`)
- **Auth:** HttpOnly cookies, JWT, bcryptjs

### Tooling & DevOps
- **Monorepo:** pnpm workspaces
- **Testing:** Vitest
- **Containerization:** Docker & Docker Compose
- **CI/CD:** GitHub Actions

> 📖 **Read more about architectural decisions in [ARCHITECTURE.md](./ARCHITECTURE.md) and storage design in [STORAGE_ARCHITECTURE.md](./docs/STORAGE_ARCHITECTURE.md).**

---

## 🚦 Getting Started

### Prerequisites

Ensure you have the following installed on your local machine:
- [Node.js](https://nodejs.org/en/) >= 20.x
- [pnpm](https://pnpm.io/) >= 9.x
- [Docker & Docker Compose](https://www.docker.com/) (Required for local DB & Redis)

### Quickstart

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <your-repo-url>
   cd prep-os
   ```

2. **Install Dependencies:**
   Install workspace dependencies at the root.
   ```bash
   pnpm install
   ```

3. **Environment Setup:**
   Create `.env` files in `apps/api` (see `apps/api/.env.example`) and `apps/web`.
   * For `apps/api`: provide `PORT`, `MONGO_URI`, `REDIS_URL`, `JWT_SECRET`, `FRONTEND_URL`, and optionally `GOOGLE_CLIENT_ID`, `GEMINI_API_KEY`, and `RENDER_EXTERNAL_URL`.
   * For `apps/web`: provide `NEXT_PUBLIC_API_URL` (and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` if using Google OAuth).

4. **Start Infrastructure Services:**
   Spin up MongoDB and Redis using Docker.
   ```bash
   docker-compose up -d mongo redis
   ```

5. **Start Development Servers:**
   Run both frontend and backend concurrently.
   ```bash
   pnpm dev
   ```
   - **Frontend App:** [http://localhost:3000](http://localhost:3000)
   - **Backend API:** [http://localhost:4000](http://localhost:4000)

---

## 📂 Project Structure

```text
prep-os/
├── .github/
│   └── workflows/      # CI workflow (ci.yml)
├── apps/
│   ├── api/            # Express 5 ESM backend service (TypeScript + Node.js)
│   │   ├── src/config/ # DB, Redis & Zod environment validation
│   │   ├── src/models/ # Mongoose schemas (User, Doubt, Project, RoadmapProgress)
│   │   └── src/services/agent/ # ReAct loop & deterministic tools (Gemini 2.5)
│   └── web/            # Next.js 16 frontend (React 19 + Tailwind v4)
│       ├── src/app/    # Next.js App Router (pages & layouts)
│       ├── src/features/ # Domain slices (agent, doubts, dsa, profile, projects, roadmap)
│       ├── src/components/ # Primitives (ui/), providers/, and shared/ widgets
│       └── src/data/   # Static curricula & landing content (neetcode150, roadmaps, landing-content)
├── packages/
│   └── shared/         # Shared Zod validation schemas & TypeScript types
├── docs/               # Storage architecture guides & codebase context references
├── ARCHITECTURE.md     # In-depth technical rationale & storage design
├── docker-compose.yml  # Multi-container orchestration (API, Web, Mongo, Redis)
└── pnpm-workspace.yaml # Monorepo workspace configuration
```

---

## 🧪 Scripts & Commands

Available commands at the workspace root:

| Command | Description |
|---|---|
| `pnpm dev` | Starts all applications in parallel development mode |
| `pnpm build` | Builds all packages sequentially (`--workspace-concurrency=1`) |
| `pnpm dev:web` | Starts only the Next.js frontend application |
| `pnpm dev:api` | Starts only the Express backend application |
| `pnpm start:api` | Starts the built Express API server |
| `pnpm --filter @prep-os/api test` | Builds `@prep-os/shared` via `pretest` and runs API Vitest suites |

---

## 🤝 Contributing

Contributions are welcome! Please ensure you test your changes and verify that you haven't introduced any type drift by utilizing the `@prep-os/shared` package appropriately.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.
