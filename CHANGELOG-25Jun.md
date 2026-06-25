# TSE ERP — 25 June 2026 Session

## Login Page
- **Logo**: Kept natural golden/orange on dark background (removed accidental white filter)
- **Heading**: Replaced "Staff Portal / Sign in to access your department" with minimal **"WELCOME BACK"** — uppercase, 11px, Gotham Bold, 0.3em tracking
- **Background**: Grainient WebGL shader retained (golden tones)

## PDF Exports (Sales Tab)
Two new buttons in the bottom action bar:

### Menu PDF (client-facing)
- File: `src/lib/pdf-menu-export.ts`
- No pricing — clean menu only
- Orange border frame, TSE logo centered at top
- Event details table (Host, Date, Event, Venue, Session, Pax) with orange cell borders
- Dishes grouped by 13 sections (Welcome Drinks → Desserts), centered headers with underline
- Multi-page support with repeating logo + border
- Output: `TSE-Menu-{name}-{date}.pdf`

### Quote PDF (internal costing)
- File: `src/lib/pdf-export.ts` (existing, renamed function to `exportQuotePdf`)
- Full cost breakdown: cost/plate, selling/plate, margin %, sessions, ledger, section composition
- Output: `TSE-Quote-{name}-{date}.pdf`

### Sales Tab Changes
- `src/components/erp/tabs/sales-tab.tsx`
- Bottom bar: "Menu PDF" button (FileText icon) + "Quote PDF" button (Download icon)

## Kitchen Dashboard — Chef Illustration
- **Source**: Brand guidelines "Active Kuzina Art Style" (artist: Baburajan Muliyankezhil)
- **Processing pipeline**:
  1. Cropped to chef+pan only (top 72%, removed stove)
  2. Background removed via Python rembg + PIL color-based removal (targeted band colors with tolerance=38)
  3. Border line artifacts cleaned (left/top edge pixel runs cleared)
- **Final asset**: `public/chef-illustration.png` (265x281 transparent PNG, golden outline figure)
- **Placement**: Fixed bottom-right of viewport, 380x403px, full opacity, `lg:` breakpoint only, non-interactive (`pointer-events-none`)
- File: `src/components/erp/dashboards/chef-dashboard.tsx`

## Files Changed
| File | Action |
|------|--------|
| `src/app/page.tsx` | Modified (logo filter reverted, heading changed) |
| `src/lib/pdf-menu-export.ts` | Created (client menu PDF) |
| `src/lib/pdf-export.ts` | Modified (renamed to `exportQuotePdf`) |
| `src/components/erp/tabs/sales-tab.tsx` | Modified (two PDF buttons) |
| `src/components/erp/dashboards/chef-dashboard.tsx` | Modified (chef illustration) |
| `public/chef-illustration.png` | Created (processed brand art) |
