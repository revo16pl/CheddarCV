# Technology Stack & Architecture Document

## Overview
**Project Name:** CheddarCV
**Type:** Local-First Web Application (Desktop-like experience)
**Core Philosophy:** "Premium Utility" - High aesthetics, local privacy, robust data persistence.
**Date:** 2026-01-22

---

## 1. Application Architecture: "Local Server" Model

To satisfy the requirement of **persistent data** that survives browser clearing, while maintaining a **web-based architecture**, we will use a **Local Backend + SPA Frontend** model.

- **How it works:** A script launches a lightweight local Node.js server. This server opens the default browser to `http://localhost:3000`.
- **Why:** This isolates data from the browser cache (cookies/localStorage) by storing it in a real `database.sqlite` file on the user's hard drive.

## 2. Frontend Stack (The "View")

Focus: Aesthetics, Component Reusability, Modern UX.

- **Framework:** **React 19.x** (Latest Stable) + **Vite 7.x** (Stable)
  - *Rationale:* React 19 offers compiled performance and simplified hooks. Vite 7 ensures instant HMR.
- **Language:** **TypeScript 5.9.x**
  - *Rationale:* Strict typing for reliable `CvData` mapping between backend and frontend.
- **Styling System:** **Tailwind CSS 4.x**
  - *Rationale:* The latest engine, faster and lighter.
- **UI Library:** **shadcn/ui** (Latest)
  - *Rationale:* Based on Radix UI primitives. We will use the latest CLI to scaffold components.
  - *Icons:* **Lucide React 0.562+** (Consistent, beautiful icons).
- **Theming:** **CSS Variables** (TweakCN compatible).
  - *Rationale:* Allows global theme updates by changing a few CSS lines.
- **State Management:**
  - **TanStack Query v5.x**: For async API state (fetching CVs, templates).
  - **React Context API**: For local UI state (sidebar toggles).
- **Forms:** **React Hook Form 7.x** + **Zod 4.3.5**
  - *Rationale:* Zod serves as the single source of truth for validation shared between client and server types.

## 3. Backend Stack (The "Engine")

Focus: File System Access, PDF Generation, Stability.

- **Runtime:** **Node.js 24 LTS** (Active LTS in 2026).
- **Server Framework:** **Fastify 5.x**
  - *Rationale:* Significantly faster than Express, fully typed, low overhead.
- **Database:** **SQLite 3** via **better-sqlite3 11.x**
  - *Rationale:* Synchronous, robust file-based database. No async overhead for simple local queries.
- **ORM/Query Builder:** **Drizzle ORM 0.45.x**
  - *Rationale:* Zero dependencies at runtime, type-safe SQL construction.

## 4. PDF Generation Engine (The "Printer")

Focus: WYSIWYG (What You See Is What You Get).

- **Tool:** **Puppeteer 24.x** (Headless Chrome).
  - *Rationale:* Guarantees pixel-perfect rendering of the DOM to PDF. Matches the current Chromium engine requirements.

## 6. Testing & Quality Assurance

Focus: Reliability, Visual Consistency.

- **E2E Framework:** **Playwright 1.50+**
  - *Rationale:* Native support for Shadow DOM (crucial for our Renderer), faster execution than alternatives, built-in visual regression testing for pixel-perfect CV verification.
- **Visual Testing:** **Playwright Snapshots**
  - *Rationale:* Ensures that template modifications don't break existing layouts across different screen sizes.

## 7. Directory Structure (Monorepo-lite)

We will keep everything in one folder for simplicity.

```
/CheddarCV
  /docs          # Documentation (PRD, Tech Stack, Plans)
  /server        # Node.js Backend code
    /db          # Database schema & connection
    /routes      # API Endpoints
    /services    # PDF generation logic
  /src           # React Frontend code
    /components  # ShadCN components
    /features    # Editors, Dashboard views
  /public        # Static assets
  package.json   # Single dependencies file (or workspace)
  start.sh       # The "Double Click Me" script
```

