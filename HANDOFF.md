# TSE ERP — Project Handoff Briefing

You are continuing work on a production Next.js app. Read this fully before touching code.

## What this is

**The Steam Engine Catering ERP** — internal web app for a catering business. Three departments use it: **Sales** (create events, build menus, quote PDFs), **Kitchen/Production** (yield tracking, wastage), **Stores** (stock checklist, indent PDFs). Built with Next.js 16 + Supabase. Live on Vercel.

- Repo folder: `C:\Users\Dell\OneDrive\Desktop\TSE_Login\tse-erp`
- GitHub: `komariganesh/TheSteamEngine.git`
- Live: `thesteamengine.vercel.app`
- Supabase project ID: `oyqllewtokkzusnjcibg`

## Tech stack — do not deviate

- Next.js 16, App Router, TypeScript, Turbopack
- Tailwind CSS v4
- Supabase PostgreSQL (RPC-based auth, NOT Supabase Auth)
- jsPDF for PDF generation (quotes, menus, stock indents) — client-side, no backend storage
- Gotham font family ONLY (Light/Book/Medium/Bold) — never introduce another font
- Brand color: golden `#ef9700`, dark header `#1F1810`/`#2A1F12`

## Standing rules — these are non-negotiable

1. **No dummy/fake data ever.** Real data only.
2. **Verify before doing.** If a request is ambiguous, ask before writing code.
3. **Auto-commit when work is done.** Never ask "want me to commit?" — just commit. A file watcher (`scripts/auto-deploy.js`) also auto-commits/pushes every ~12s after file changes, so manual commits often aren't even needed — but verify either way.
4. **Premium, minimal UI.** One font (Gotham), one theme system (light/dark via `useTheme()`), no clutter.
5. **Sales-first workflow.** Only Sales/Kitchen Production/Stores departments exist — don't invent new roles.
6. **Sidebar**: collapsed by default at 44px (icon-only), expands to 200px on hover. Background is ALWAYS dark (`var(--header)`) — never transparent, or icons become invisible against the light page background. This was a real bug, see Known Issues below.
7. **Before deleting ANY "unused" file** — grep for the filename across `next.config.ts`, webpack/turbopack aliases, AND all import statements. A file with zero imports can still be load-bearing via config aliasing. Then run `npm run build` locally (not just `tsc --noEmit`) before pushing. See Known Issues below — this exact mistake broke production for 19 hours.
8. **KPI stats live in a side drawer**, not on the main dashboard canvas.

## Current functional state (as of this handoff)

**Working end-to-end (persists to Supabase):**
- Login (custom RPC `verify_staff_login`, NOT Supabase Auth, user stored in sessionStorage)
- Events CRUD (create/read/update/delete via `src/lib/event-supabase.ts`, cached to localStorage as fallback)
- Sales dashboard, menu builder, cost calculator
- Production tab — yield tracking (chef input kg/waste) → saves to `event.yields`
- Stores tab — stock checklist → saves to `event.stockChecks`; "Raise Indent" generates PDF
- PDF generation: Sales Quote PDF, Menu PDF, Stock Indent PDF (all client-side jsPDF, downloads to browser, NOT uploaded to Supabase Storage)
- Role-based dashboards (Sales/Kitchen/Stores see different views)
- New Event creation page with two-column layout: event details form (left) + PDF drag-drop zone (right, for future menu auto-fill)

**NOT yet done — biggest priorities:**

### P0 — Menu master + recipes are HARDCODED
`src/data/menu-master.ts` and `src/data/recipes.ts` (actually now likely just `src/lib/` — verify paths) contain ~852 menu items and 300+ recipes as static TypeScript arrays. Every menu change requires a code edit + redeploy. **This should move to Supabase tables** so non-developers can manage menus from the app itself. This is the single biggest blocker to making the team self-sufficient.

### P1 — PDFs not stored anywhere
Quote/Menu/Indent PDFs generate and download to the browser but vanish — no Supabase Storage upload, no shareable links, no audit trail.

### P1 — Auth is fragile
User session lives in `sessionStorage` only. Closing the tab logs the user out. No refresh tokens. Should move to proper Supabase Auth or JWT-based sessions.

### P2 — No real inventory system
Stores tab just marks "short/in-stock" per individual event — there's no actual stock-on-hand database, no vendor/PO tracking.

### P3 — No realtime sync
Two people editing the same event simultaneously = last write wins. No Supabase Realtime subscriptions.

## Known Issues — read carefully, do not repeat these

### Issue 1: canvas-stub.js deletion broke production for 19 hours
`next.config.ts` has:
```ts
resolveAlias: {
  canvas: "./src/lib/canvas-stub.js",
}
```
This stubs out the Node `canvas` package because `pdfjs-dist` (used for parsing PDF menus) tries to `require("canvas")` server-side, which doesn't exist in the browser/edge runtime. A prior cleanup pass deleted `canvas-stub.js` because it had zero `import` statements pointing to it anywhere in `src/` — but it WAS referenced via the webpack/turbopack alias in `next.config.ts`, which a simple grep-for-imports missed. Every Vercel build failed with:
```
Module not found: Can't resolve 'canvas'
```
**Fix applied:** recreated `src/lib/canvas-stub.js` with content `module.exports = {};` — do not delete this file. If you ever do a cleanup pass, check `next.config.ts` resolveAlias/webpack config FIRST.

### Issue 2: Sidebar nav labels were invisible
In `src/components/erp/app-shell.tsx`, the nav/theme-toggle/sign-out text `<span>` elements had an `opacity` CSS transition for the hover-expand animation but were MISSING a text color class entirely — they inherited a color that rendered invisible against the dark sidebar background. Fix: every label span now has `text-white/60` (or `hover:text-white` where applicable) explicitly set alongside the opacity transition. If you touch the sidebar again, make sure every text element has an explicit color class — don't rely on inheritance.

### Issue 3: Auto-deploy watcher commits silently
`scripts/auto-deploy.js` runs `fs.watch` on `src/`, `public/`, `data/`, debounces 12s, then auto git-commits and pushes. This means:
- You may see "nothing to commit" if you check git status right after editing — the watcher may have already committed it.
- **Always verify actual deployment status** with `npx vercel ls` after any fix, rather than assuming the watcher caught it. Don't trust silence as success.
- If the watcher seems to have stopped, check running node processes; restart with `npm run auto-deploy` if needed.

## Folder structure

```
tse-erp/
├── src/
│   ├── app/                    → Pages: / (login), /dashboard, /events, /event/new, /event/[id], /recipes, /settings
│   ├── components/
│   │   ├── erp/
│   │   │   ├── app-shell.tsx   → Sidebar + layout shell (AppShell, AppHeader, AppLogoWordmark)
│   │   │   ├── event-tabs.tsx  → Tab switcher for event detail page (Sales/Production/Stores)
│   │   │   ├── dashboards/     → Per-department dashboards, events-grid, kpi cards, side-drawer
│   │   │   └── tabs/           → sales-tab.tsx, production-tab.tsx, stores-tab.tsx
│   │   └── ui/                 → Reusable inputs/buttons/effects (Grainient background, SpotlightCard, etc.)
│   ├── lib/                    → auth.ts, supabase.ts, event-store.tsx (context), event-supabase.ts, types.ts, erp-types.ts, theme.ts, pdf-export.ts, pdf-menu-export.ts
│   └── data/ or lib/            → menu-master.ts, recipes.ts (hardcoded — TARGET FOR P0 MIGRATION)
├── public/                     → tse-logo.png (golden, transparent), tse-icon.png (small teapot), fonts/
├── scripts/auto-deploy.js      → file watcher, auto git commit+push every 12s after changes
└── package.json                → scripts: "deploy" (manual), "auto-deploy" (watcher)
```

## Supabase tables (active)

- `public.staff` — user accounts, login via RPC `verify_staff_login(p_username, p_password)`
- `public.events` — event records, JSONB `client_data` column holds most event state (sessions, menu selections, yields, stock checks)
- `public.portion_sizes` — 16 rows, portion-per-pax standards by category (curries, dal, rice, etc.)

There were also some empty placeholder tables (`recipe_yields`, `event_approvals`, `event_menu_yields`) that were cleaned up recently — don't recreate them unless there's a real feature need. Historical tables (`historical_menu_files`, `historical_events`, `historical_event_items`) were KEPT — they hold real costing/historical data, do not delete.

## Workflow expectations

- This user runs an **auto-deploy file watcher** — changes to `src/`, `public/`, `data/` auto-commit+push after ~12s of inactivity. You generally don't need to manually `git commit` unless the user explicitly asks, but ALWAYS verify the deploy actually succeeded via `npx vercel ls` (look for `● Ready` not `● Error`) before telling the user it's done.
- Always run `npm run build` locally (not just type-check) before any change that touches `next.config.ts`, deletes files, or modifies dependencies — Turbopack catches module-resolution errors that `tsc --noEmit` misses.
- User communicates in short, direct messages and expects short, direct responses — no fluff, no over-explaining, no asking "would you like me to..." when the task is already clear.
- User is non-technical in places but understands the product deeply — explain tradeoffs in plain terms when decisions are needed, don't assume deep React/Next.js knowledge.

## Immediate next task (pick up here)

The user was about to start **P0: migrate menu-master.ts + recipes.ts to Supabase tables**. Suggested approach:
1. Design schema: `menu_items` table (code, name, section, department, cost fields) and `recipes` table (code, ingredients JSONB, yield, BOM data) — mirror the shape of the existing hardcoded arrays exactly first, don't redesign the data model yet.
2. Write a one-time migration script to bulk-insert the existing hardcoded array data into these new tables via Supabase MCP/SQL.
3. Replace the static imports in `sales-tab.tsx`, `production-tab.tsx`, `recipes/page.tsx` with a Supabase fetch (cached client-side, similar pattern to `event-store.tsx`).
4. Keep the hardcoded arrays as a local fallback ONLY until the migration is verified working in production — then remove them.
5. Do NOT build an admin edit UI yet unless the user asks — first get read-from-DB working, ship that, then layer in editing.

Confirm scope with the user before starting since this touches core data flow used by three different tabs.
