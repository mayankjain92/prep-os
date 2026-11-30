# Prep OS — Codebase Architecture & Context Guide

> **Instant Context Document**  
> *Purpose:* Provides a dense, token-efficient reference for the entire Prep OS monorepo. Use this guide to understand data flows, component relationships, and key architectural decisions for onboarding and refactoring.

---

## 1. Monorepo Overview

The workspace uses `pnpm` workspaces with three core packages:

```text
prep-os/
├── apps/
│   ├── api/          # Express 5 ESM backend (Node.js + TypeScript)
│   └── web/          # Next.js 16 App Router frontend (React 19 + Tailwind v4)
├── packages/
│   └── shared/       # Shared TypeScript types, Zod schemas, roadmap constants
```

### Dependency Flow
```text
[apps/web]  ───┐
               ├─► [@prep-os/shared] (Contracts, Types, Zod Schemas)
[apps/api]  ───┘
```

---

## 2. Shared Workspace (`packages/shared`)

Central contract repository. Eliminates API contract drift between frontend and backend.

* **Validation Schemas (`src/schemas/`)**:
  * `auth.schema.ts`: `registerSchema`, `loginSchema`, `oauthLoginSchema`, `setUsernameSchema`
  * `project.schema.ts`: `PROJECT_STATUSES`, `createProjectSchema`, `updateProjectSchema`
  * `doubt.schema.ts`: `createDoubtSchema`, `updateDoubtSchema`
  * `roadmap.schema.ts`: `ROADMAP_KEYS`, `roadmapKeyParamSchema`, `updateRoadmapProgressSchema`

---

## 3. Backend Architecture (`apps/api`)

### Tech Stack
* **Runtime**: Node.js (ESM `"type": "module"`)
* **Framework**: Express 5
* **Language**: TypeScript 5
* **Database**: MongoDB via Mongoose 9
* **Caching**: Redis (via `ioredis`) for LeetCode profile caching
* **Auth**: HttpOnly cookie-based session with JWT (7-day expiry), bcryptjs, Google OAuth (`google-auth-library`), lightweight CSRF defense

### Configuration & Infrastructure (`src/config/`)
* `env.ts`: Central Zod-validated environment schema (`MONGO_URI`, `REDIS_URL`, `JWT_SECRET`, `FRONTEND_URL`, etc.).
* `db.ts`: Mongoose database connection manager with idempotent state handling.
* `redisClient.ts`: `ioredis` client singleton with retry backoff and error listeners.

### Layered Structure
```text
Request ──► Middleware (CORS, CookieParser, CSRF, Auth, Validation) ──► Controller ──► Service / Model ──► MongoDB / Redis
```

### Models (`src/models/`)
| Model | Key Fields | Purpose |
|---|---|---|
| `User` | `email`, `username`, `passwordHash`, `authProvider`, `providerId`, `leetcodeProfile`, `neetcodeProgress`, `loginDates`, `currentStreak` | User account, streaks, credentials |
| `Project` | `userId`, `name`, `techStack`, `customTags`, `status`, `repoUrl`, `notes` | Portfolio project planner |
| `Doubt` | `userId`, `title`, `type`, `topic`, `url`, `priority`, `notes`, `resolved` | Doubt & blocker tracking |
| `RoadmapProgress`| `userId`, `roadmapKey`, `nodeStatuses` (Map<nodeId, status>) | Visual roadmap node completion |

### Route & Controller Registry
| Endpoint | Method | Auth? | Controller | Description |
|---|---|:---:|---|---|
| `/api/auth/register` | POST | ❌ | `register` | User signup, sets HttpOnly cookie |
| `/api/auth/login` | POST | ❌ | `login` | User login (email or username), sets HttpOnly cookie |
| `/api/auth/oauth` | POST | ❌ | `oauthLogin` | Verified Google OAuth login, sets HttpOnly cookie |
| `/api/auth/logout` | POST | ❌ | `logout` | Clears HttpOnly cookie |
| `/api/auth/check-username` | GET | ❌ | `checkUsername` | Real-time handle availability check |
| `/api/auth/set-username` | POST | 🔒 | `setUsername` | Set handle for OAuth users |
| `/api/auth/profile` | GET | 🔒 | `getProfile` | User profile, streaks & overview stats |
| `/api/problems/leetcode-profile` | GET | 🔒 | `getLeetCodeProfile` | Cached LeetCode profile stats |
| `/api/problems/sync` | POST | 🔒 | `syncLeetCodeProblems` | Sync LeetCode user profile data |
| `/api/problems/neetcode-progress` | PUT | 🔒 | `updateNeetcodeProgress` | NeetCode 150 checklist state |
| `/api/projects` | GET/POST | 🔒 | `listProjects`, `createProject` | Project tracking |
| `/api/projects/:id` | PATCH/DELETE | 🔒 | `updateProject`, `deleteProject` | Single project mutation |
| `/api/doubts` | GET/POST | 🔒 | `getDoubts`, `createDoubt` | Doubt tracking |
| `/api/doubts/:id` | PATCH/DELETE | 🔒 | `updateDoubt`, `deleteDoubt` | Single doubt mutation |
| `/api/roadmaps/:key` | GET/PUT | 🔒 | `getRoadmapProgress`, `updateRoadmapProgress` | Flowchart roadmap progress |
| `/api/agent/chat` | POST | 🔒 | `chatWithAgent` | Multi-turn ReAct agent conversation with tool execution |

### Agent Services (`src/services/agent/`)
* `agentService.ts`: Core ReAct loop powered by `@google/genai` (Gemini 2.5 Flash Lite) with multi-turn loop (`MAX_TURNS = 5`), dynamic tool routing, and gap-analysis system prompt.
* `tools.ts`: Grounded tool declarations and executors:
  * `getUserProgress`: Audits streaks, live LeetCode stats, NeetCode solved IDs, completed roadmap topics, and active doubts (auto-triggers live sync).
  * `getLeetCodeStats`: On-demand problem counts and global ranking with live sync.
  * `syncLeetCode`: Dedicated on-demand platform sync tool.
  * `createDoubt`: State mutation tool logging doubts directly to MongoDB.

---

## 4. Frontend Architecture (`apps/web`)

### Tech Stack
* **Framework**: Next.js 16 (App Router)
* **Library**: React 19
* **Styling**: Tailwind CSS v4, Lucide Icons, Framer Motion
* **Data Fetching**: `@tanstack/react-query`
* **Components**: Radix UI / Base UI / shadcn style primitives
* **Charts**: Recharts

### Key App Routes (`src/app/`)
* `/`: Marketing / Landing page
* `/login` & `/register`: Authentication flows
* `/dashboard`: Overview metrics (DSA count, Theory percentage, Active doubts)
* `/dashboard/dsa`: Interactive DSA checklist, NeetCode 150 table & LeetCode sync
* `/dashboard/doubts`: Dedicated revision target queue with blurred backdrop logging modal
* `/dashboard/theory`: 5-subject CS theory progress cards & visual flowcharts (OS, DBMS, CN, OOP, Aptitude)
* `/dashboard/projects`: Project ideation, portfolio tracker & GitHub sync modal
* `/dashboard/profile`: Heatmap streak calendar, handle claiming, shareable card generator

### Feature-Sliced Structure (`src/features/`)
* `features/agent/`: AI Copilot API client (`api.ts`), expandable IDE reader drawer (`components/AgentCopilot.tsx`), and markdown/math renderer (`components/CopilotMarkdown.tsx`).
* `features/doubts/`: Doubts data layer (`api.ts`, `useDoubts.ts`) & modular revision UI (`components/DoubtSection.tsx`, `components/DoubtCard.tsx`, `components/DoubtFormModal.tsx`).
* `features/dsa/`: Problems API (`api.ts`, `useProblems.ts`) & modular checklist UI (`components/Neetcode150Section.tsx`, `components/NeetCodeCategoryGroup.tsx`, `components/NeetCodeFilters.tsx`).
* `features/profile/`: Profile UI slices (`components/ProfileDropdown.tsx`, `components/SetUsernameModal.tsx`, `components/LoginHeatmap.tsx`, `components/ShareableProgressCard.tsx`, `components/card-themes.ts`).
* `features/projects/`: Project planner API & modular portfolio UI (`components/ProjectCard.tsx`, `components/ProjectFormModal.tsx`, `components/GitHubSyncModal.tsx`).
* `features/roadmap/`: Pure recursive graph algorithms (`tree-algorithms.ts`), tree state hook (`useRoadmapTree.ts`), flowchart & preview components (`RoadmapFlowChart.tsx`, `RoadmapToolbar.tsx`, `RoadmapNode.tsx`, `RoadmapStatus.tsx`, `NodeDetailsModal.tsx`, `RoadmapTreePreview.tsx`), server hook (`useRoadmap.ts`), and decoupled types (`types.ts`).
* `features/auth/`: Global auth context & token management (`AuthContext.tsx`).
* `components/ui/`: Reusable accessible primitives (`modal.tsx`, `custom-select.tsx`, `button.tsx`, `input.tsx`).
* `components/shared/`: Shared widgets (`SummaryStatCard.tsx`, `AnimatedEmblem.tsx`, `AnimatedNumber.tsx`, `Logo.tsx`, `PageTransition.tsx`, `SocialAuthButtons.tsx`, `ThemeToggle.tsx`).

---

## 5. Architectural Improvements & Refactoring Log

### Recent Refactoring Status (Completed ✅)
1. **Modularized Monolithic Components & Shared Cards**: Decomposed monolithic components into single-responsibility sub-components (`DoubtCard`, `DoubtFormModal`, `NeetCodeCategoryGroup`, `NeetCodeFilters`, `ProjectCard`, `ProjectFormModal`, `RoadmapNode`, `RoadmapStatus`, `RoadmapToolbar`, `CopilotMarkdown`, `card-themes`, `SummaryStatCard`, and `data/landing-content.ts`).
2. **Accessible UI Primitives**: Extracted accessible `Modal` (backdrop click, escape dismiss, body scroll lock) and `CustomSelect` (keyboard friendly, outside-click close, colored badges) to replace native unstyled selects, and removed unused `Badge` and `OrbitalLoader`.
3. **Decoupled Recursive Graph Logic**: Extracted pure tree traversal algorithms (`cascadeStatusDown`, `rollupStatusUp`, `cycleNodeStatus`, `calculateTreeProgress`) into `tree-algorithms.ts` with custom hook `useRoadmapTree.ts`.
4. **Standardized Backend Validation & Error Handling**: Applied `validate` middleware with `@prep-os/shared` Zod schemas across all API routes (`authRoutes`, `doubtRoutes`, `problemRoutes`, `projectRoutes`, `roadmapRoutes`, `agentRoutes`), verified OAuth email claims, and streamlined controller error handling.
5. **Monorepo Build & Test Integration**: Added `prebuild`/`pretest` hooks in `apps/api` to compile `@prep-os/shared` automatically and configured sequential workspace builds (`--workspace-concurrency=1`).
6. **Decoupled Auth Protection**: Protected dashboard pages via client-side `DashboardLayout` route guard with loading spinner, keeping frontend decoupled from cross-origin cookie scoping issues.

### Remaining Backend Refactoring Opportunities (`apps/api`)
1. **TypeScript Typing**: Replace remaining `userId as any` with typed `Types.ObjectId` conversions.
2. **Naming Consistency**: Standardize route and controller file naming (e.g., singular vs plural).
