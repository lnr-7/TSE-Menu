# TSE ERP — Project Context

## What Is This

**The Steam Engine** (TSE) is a catering company based in Hyderabad, India. They handle events — weddings, corporate functions, parties — with a menu of 852+ dishes across 3 cuisine departments.

We're building their internal **ERP system** from scratch. Before this, everything was managed through spreadsheets, WhatsApp, and manual coordination between departments.

## The Problem

- **Sales** had no structured way to build event quotes. Menu selection, costing, client communication — all manual.
- **Kitchen** had no visibility into upcoming confirmed events until last minute. Wastage tracking was on paper. Recipe standardization didn't exist.
- **Stores** had no system for inventory, purchase orders, or material requests. Kitchen would verbally ask for stock.
- **Data** was scattered across Excel files with inconsistent formatting. No single source of truth.

## What We're Building

### Two Repos

1. **TSE_Data** (`Desktop/TSE_Data`) — Python pipeline that cleans raw catering data (Excel → structured data). Wastage logs, menu items, recipes, event history. Pushes cleaned data to Supabase.

2. **TSE ERP** (`Desktop/TSE_Login/tse-erp`) — Next.js 16 web app (App Router, TypeScript, Tailwind v4, Supabase PostgreSQL). The actual ERP that staff use daily.

### Three Departments, One App

| Department | What They Do |
|-----------|-------------|
| **Sales** | Create events, select menu, set pax, generate client Menu PDFs and internal Quote PDFs with per-plate costing, manage event lifecycle (Draft → Confirmed → Completed) |
| **Kitchen** | See confirmed events, track production, log wastage, manage 852+ recipes with yield/portions, request stock from stores |
| **Stores** | Handle material requests from kitchen, manage stock inventory, create purchase orders |

### Flow
`Sales creates event → Confirms → Kitchen sees it → Kitchen requests stock → Stores fulfills → Event happens → Wastage logged`

### Tech Stack
- **Frontend**: Next.js 16, Turbopack, Tailwind v4, Gotham font family
- **Backend**: Supabase PostgreSQL, bcrypt auth (custom, not Supabase Auth)
- **PDF**: jsPDF (menu + quote generation), pdfjs-dist (PDF parsing)
- **Data Pipeline**: Python, pandas, PIL, openpyxl
- **Design**: Premium minimal UI, brand orange (#D97606), dark/light theme, frosted-glass cards, sidebar navigation

### Key Design Decisions
- Sales-first workflow — everything starts from an event
- Sidebar: collapsed 44px icons by default, expands to 200px on hover
- KPI stats live in a slide-out drawer, not cluttering the main canvas
- No dummy data anywhere — real Supabase data only
- Single font family (Gotham), single brand color system
- Chef illustration from brand guidelines on kitchen dashboard (decorative)

### Current State
- Login page with WebGL shader background (golden grainient)
- Dashboard per department with event grids
- Event detail page with 3 tabs: Sales / Kitchen / Stores
- Menu selection from 852 items across 13 sections
- Two PDF exports: client menu (no pricing) + sales quote (full costing)
- Wastage data uploaded (Apr + May 2026, 61 events, 3,145 line items)
- Recipe master with yields and portion calculations
- Stock check and indent workflow started

### What's Still Ahead
- Cross-linking: when chef changes yield, store quantities recalculate
- Purchase order generation from indents
- Inventory tracking with stock levels
- Reporting / analytics dashboards
- Mobile responsiveness polish
