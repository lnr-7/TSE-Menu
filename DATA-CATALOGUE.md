# TSE ERP — Data Catalogue

Full data dictionary for every table in the Supabase project (`oyqllewtokkzusnjcibg`). For each field: the name, the value(s) it holds, and why it matters.

Naming convention: every column is prefixed with its owning entity's singular name (`menu_items.menu_item_name`), except foreign keys (already named after what they reference), shared warehouse-item keys across `store_*` tables (`item_code`, `item_name`, `group_name`, `unit`), and universal audit columns (`created_at`, `updated_at`, `created_by`, `notes`, `is_active`). Views are prefixed `vw_`.

These same descriptions also live as `COMMENT ON COLUMN` directly in Supabase — visible in Table Editor without opening this file.

---

## menu_items
Master catalogue of every dish/item TSE can serve. One row per distinct menu code.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `menu_item_id` | Auto-incrementing integer | Surrogate primary key. Internal FK target for `menu_item_aliases`. |
| `menu_item_code` | Business code, e.g. `TSE-AC-2607` | The real-world identifier staff use. Referenced by `recipes`, `event_menu_items`, `historical_event_items`, `menu_item_aliases`. |
| `menu_item_name` | Display name; may contain `" | "`-separated alternates (legacy format) | What's shown on menus/UI. The pipe-separated legacy format is why `menu_item_aliases` was built — to make variants queryable as rows instead of a string to parse. |
| `menu_item_category` | e.g. `Accompaniments`, `Non-Veg Appetizers` | Drives top-level section grouping in the menu builder and recipe browser. |
| `created_at` | Timestamp | Row insert time. Audit only. |

## menu_item_aliases
Alternate/variant names for a menu item that shares one code (e.g. `Raitha | Cucumber Raitha | Onion Raitha` all under one code).

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `menu_item_alias_id` | Auto-incrementing integer | Surrogate primary key. |
| `menu_item_id` | FK → `menu_items.menu_item_id` | Links the alias back to its parent item. |
| `menu_item_code` | Copy of `menu_items.menu_item_code` | Denormalized for fast filtering by code without a join. |
| `menu_item_alias_name` | One specific name, e.g. `Cucumber Raitha` | The actual alternate name text. |
| `is_primary` | `true` / `false` | `true` = the canonical/first name (matches `menu_items.menu_item_name`'s first segment); `false` = a variant. |
| `menu_item_alias_sort_order` | Integer, 1, 2, 3... | Display order of aliases under the same code. |
| `created_at` | Timestamp | Row insert time. |

## recipes
Costing and BOM (bill of materials) data for each menu item — what it actually takes to produce the dish.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `recipe_id` | Auto-incrementing integer | Surrogate primary key. FK target for `event_menu_items.recipe_id`. |
| `menu_item_code` | Matches `menu_items.menu_item_code` | Soft link back to the menu catalogue (matched by code text, not a DB-enforced FK). |
| `recipe_name` | Name of the dish | Human label for the recipe. |
| `recipe_category` | Culinary grouping | Used to group recipes in the kitchen recipe browser. |
| `recipe_ingredients_json` | JSONB array: `[{name, qty, unit, rate}, ...]` | The actual bill of materials — every ingredient, quantity and cost that makes up the dish. |
| `recipe_yield_kg` | Numeric, kg | Total output weight the recipe produces. Basis for scaling portions to any guest count. |
| `recipe_cost_100pax` | Numeric, ₹ | Raw-material cost to produce this dish for 100 guests. Core input to sales quote pricing. |
| `recipe_rate_completeness` | Text flag | Indicates whether every ingredient has a confirmed cost, or some are estimated/missing — a data-quality signal before trusting the cost figure. |
| `created_at` | Timestamp | Row insert time. |

## events
Every catering event TSE has booked or is tracking — the central record sales/kitchen/stores all work off of.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `event_id` | UUID | Surrogate primary key. |
| `event_code` | Text, app-generated (e.g. `EVT-XXXXX`) | The id the Next.js app actually treats as canonical — used in URLs, shown to users. Upserts key off this, not `event_id`. |
| `event_name` | e.g. `Mrs. Shailaja Reddy — Sangeet` | Display name shown across the app. |
| `event_client_name` | Person/family name | Who booked the event. |
| `event_client_phone` | Phone number | Client contact. |
| `event_client_email` | Email address | Client contact. |
| `event_date` | Date | When the event happens. Primary field for calendar views, date-range reports, and the wastage views (`vw_wastage_april_2026` etc.) |
| `event_time` | Time | Start time of the (first) session. |
| `event_venue_name` | Venue name | Where the event happens. |
| `event_venue_address` | Full address | Venue location detail. |
| `event_type` | e.g. `Wedding`, `Reception`, `Corporate` | Drives default menu/session templates and pricing tier defaults. |
| `event_guaranteed_pax` | Integer | Headcount the client committed to and will be billed for, regardless of actual turnout. |
| `event_final_pax` | Integer | Actual headcount served — may differ from guaranteed. |
| `event_status` | `Draft`, `Released To Operations`, `Production Started`, `Event Live`, `Completed`, `Closed` | Operational workflow stage. Drives `readiness_score` in `vw_event_operations_status`. |
| `event_approval_status` | e.g. `Pending Approval`, `Approved` | Sales/management sign-off gate — tracked separately from operational status. |
| `event_quoted_price` | Numeric, ₹ | Price quoted to the client. |
| `event_final_price` | Numeric, ₹ | Price actually billed — may differ from the quote after final adjustments. |
| `event_cost_per_pax` | Numeric, ₹ | Internal cost per guest. Compared against price to derive margin. |
| `notes` | Free text | Miscellaneous remarks. |
| `is_active` | Boolean | Soft-delete flag. `false` = archived/cancelled, hidden from active dashboards. |
| `created_at` / `updated_at` | Timestamps | Audit trail. |
| `created_by` / `updated_by` | Staff user reference | Who created/last modified the row. |
| `event_community_type` | e.g. `Telugu Wedding` | Cultural/community context used to tailor menu suggestions. |
| `event_venue_class` | Venue tier label | Classification used in pricing/logistics decisions. |
| `event_weather_temp` | Numeric, °C | Captured temperature for the event day — outdoor setup risk planning. |
| `event_weather_condition` | Text, e.g. `Clear`, `Rain` | Captured weather condition for the event day. |
| `event_pdf_url` | URL | Link to a stored client-facing PDF (quote or menu). |
| `event_client_data` | JSONB — full `EventRec` object (sessions, menu selections, ledger, yields, stock checks) | **The actual source of truth.** The Next.js app reads/writes this single column for everything. Every other column on this table is a denormalized, indexable mirror of fields inside this JSON, kept in sync purely so SQL reporting/views can query without parsing JSON. |

## event_menu_items
The specific dishes selected for one event — a junction between `events` and `menu_items`, with per-event overrides (pax, cost, instructions).

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `event_menu_item_id` | UUID | Surrogate primary key. |
| `event_id` | FK → `events.event_id` | Which event this menu line belongs to. |
| `menu_item_id` | FK → `menu_items.menu_item_id` | Which master menu item was selected. |
| `menu_item_name` | Copy of the name at selection time | Denormalized so historical menus stay accurate even if the master item is renamed later. |
| `event_menu_item_section` | Meal section/course | Which part of the meal this dish appears in, for this specific event. |
| `event_menu_item_cost_per_pax` | Numeric, ₹ | This dish's contribution to the per-guest cost. |
| `event_menu_item_sequence_order` | Integer | Print/display order within its section. |
| `event_menu_item_planned_pax` | Integer | Guests planned for when this dish was scheduled. |
| `event_menu_item_final_pax` | Integer | Guests actually served this dish. |
| `event_menu_item_consumption_factor` | Integer, % | Expected % of planned quantity guests will actually eat — feeds yield/production calculations. |
| `recipe_id` | FK → `recipes.recipe_id` | Which recipe/costing record backs this dish. |
| `event_menu_item_status` | Text | Prep/serving status of this line item. |
| `event_menu_item_special_instructions` | Free text | Chef-facing notes specific to this event, e.g. "no nuts". |
| `created_at` / `updated_at` | Timestamps | Audit trail. |

## event_wastage
Production yield and food-waste measurements per dish per event — the basis for wastage-cost reporting and efficiency tracking.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `event_wastage_id` | UUID | Surrogate primary key. |
| `event_id` | FK → `events.event_id` | Which event this record belongs to. |
| `event_menu_item_id` | FK → `event_menu_items.event_menu_item_id` | Which specific dish this wastage was measured for. |
| `event_wastage_produced_quantity` / `event_wastage_produced_unit` | Numeric + unit | How much of this dish was cooked. |
| `event_wastage_consumed_quantity` / `event_wastage_consumed_unit` | Numeric + unit | How much was actually eaten/served. |
| `wastage_quantity` / `wastage_unit` | Numeric + unit | Produced minus consumed — the actual waste amount. |
| `wastage_percentage` | Numeric, % | Waste as a % of produced quantity. **The key efficiency KPI** surfaced in wastage dashboards. |
| `wastage_category` | e.g. over-production, spoilage, plate waste | Classification of *why* the waste happened. |
| `wastage_reason` | Free text | Detailed explanation. |
| `wastage_cost` | Numeric, ₹ | Monetary value of the wasted food. Rolls up into cost reporting. |
| `event_wastage_recorded_date` | Date | When this measurement was logged. |
| `recorded_by` | Staff user reference | Who logged it. |
| `is_approved` | Boolean | Whether this record has been signed off. |
| `approved_by` / `approved_at` | Staff user reference + timestamp | Who approved it and when. |
| `notes` | Free text | Remarks. |
| `created_at` / `updated_at` | Timestamps | Audit trail. |
| `event_wastage_actual_yield` | Numeric | Actual output achieved vs. the recipe's theoretical yield — a production-efficiency signal independent of plate waste. |
| `wastage_photo_url` | URL | Photo evidence, for audit/dispute resolution. |

## staff_users
Login accounts for TSE staff. Authenticated via the `verify_staff_login` RPC, **not** Supabase Auth.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `staff_user_id` | UUID | Surrogate primary key. |
| `staff_username` | Lowercase login identifier | What staff type in to log in. |
| `staff_password_hash` | bcrypt/crypt hash | Never the plaintext password — checked via `crypt()` inside the RPC. |
| `staff_full_name` | Display name | Shown across the app UI (sidebar, KPI cards). |
| `staff_department` | `sales` / `kitchen_production` / `stores` / etc. | **Determines which dashboard and tabs the user sees.** Core to the role-based routing. |
| `staff_role` | Permission tier label | Sub-department permission level. |
| `is_active` | Boolean | `false` disables the account — blocks login even with correct password. |
| `created_at` | Timestamp | Account creation date. |
| `staff_last_login` | Timestamp | Last successful login — useful for access audits. |

## user_roles
Legacy/parallel role table — **not currently read by the live app** (`staff_users.staff_role` is authoritative). Kept for historical reference.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `user_id` | UUID | Reference to a user account. |
| `user_role_name` | Role label | Legacy role value. |
| `user_full_name` | Display name | Legacy name field. |
| `created_at` | Timestamp | Row insert time. |

## portion_sizes
Standard per-guest serving sizes by dish category — used to calculate production quantities from headcount.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `portion_size_id` | Auto-incrementing integer | Surrogate primary key. |
| `portion_size_category` | e.g. `Curries Veg` | Which dish category this rule applies to. |
| `portion_size_variant` | e.g. `Cocktail — Veg` | Sub-variant when a category has multiple portion rules. |
| `portion_grams` | Numeric, grams | Standard serving size by weight. |
| `portion_ml` | Numeric, millilitres | Standard serving size by volume (for liquids). |
| `portion_size_uom` | Unit label | What unit to show kitchen staff. |
| `notes` | Free text | Exceptions or special handling. |
| `created_at` | Timestamp | Row insert time. |

## store_stock
Current on-hand inventory per item per store location.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `store_stock_id` | Auto-incrementing integer | Surrogate primary key. |
| `item_code` | Warehouse item code | **Shared key** — also used in `store_transactions` and `store_cost_master` to join the same physical item across all three tables. |
| `item_name` | Item display name | Shared key, see above. |
| `group_name` | Item category | Shared key, see above. |
| `unit` | Unit of measure | Shared key, see above. |
| `store_code` | Store/warehouse location code | Which physical location holds this stock. |
| `store_stock_qty` | Numeric | Current quantity on hand. |
| `store_stock_value` | Numeric, ₹ | `qty × rate` — current monetary value of inventory on hand. |
| `store_stock_unit_rate` | Numeric, ₹ | Current per-unit rate used to value this stock. |
| `store_stock_active` | Boolean | `false` = item discontinued/no longer stocked. |
| `store_stock_last_synced_at` | Timestamp | Last time this row was refreshed from the source inventory system. |

## store_transactions
Full ledger of every stock movement (received or issued) — the audit trail behind `store_stock`'s current balances.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `store_transaction_id` | Auto-incrementing integer | Surrogate primary key. |
| `item_code` / `item_name` / `group_name` / `unit` | Shared warehouse-item identity | Same shared keys as `store_stock`, used to join. |
| `store_code` | Store/warehouse location | Where this movement happened. |
| `store_transaction_direction` | `IN` or `OUT` | Whether stock was received or consumed/issued. |
| `store_transaction_qty_change` | Numeric | Quantity moved in this transaction. |
| `store_transaction_val_change` | Numeric, ₹ | Monetary value of the quantity moved. |
| `store_transaction_unit_rate` | Numeric, ₹ | Rate applied to this specific transaction — may differ from the current `store_stock_unit_rate` over time. |
| `store_transaction_recorded_at` | Timestamp | When the movement happened. Basis for `vw_store_movement_daily` trend reporting. |

## store_cost_master
Reference/benchmark cost rate per item, independent of actual stock transactions — used for cost-variance analysis.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `item_code` | Warehouse item code | Shared key (see `store_stock`). **Natural primary key** for this table — no surrogate id. |
| `item_name` / `group_name` / `unit` | Shared warehouse-item identity | Same shared keys as `store_stock`. |
| `store_cost_unit_rate` | Numeric, ₹ | The official reference/benchmark cost rate for this item — compared against actual `store_stock_unit_rate` to spot cost variance. |
| `store_cost_recorded_date` | Date | When this reference rate was last updated. |

## historical_menu_files
Uploaded legacy menu/event documents awaiting or having undergone parsing into structured `historical_events` data.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `historical_menu_file_id` | Auto-incrementing integer | Surrogate primary key. |
| `historical_menu_file_name` | Original filename | What was uploaded. |
| `historical_menu_file_storage_path` | Storage path | Where the file lives. |
| `historical_menu_file_size` | Bytes | File size. |
| `historical_menu_file_event_date` / `_event_year` / `_event_month` / `_event_type` / `_host_name` / `_venue` / `_pax_count` | Extracted metadata | What the file's contents describe, parsed from filename/content before full parsing. |
| `historical_menu_file_uploaded_at` | Timestamp | When the file was uploaded. |
| `processed` | Boolean | Whether parsing has been attempted at all. |
| `historical_menu_file_parse_status` | `pending` / `parsed` / `error` | Current parsing state — `vw_historical_menus_ready` turns this into a friendly `READY`/`DONE`/`FAILED` label. |
| `historical_menu_file_parse_error` | Free text | Error detail if parsing failed. |
| `historical_menu_file_parsed_at` | Timestamp | When parsing completed. |
| `historical_menu_file_raw_md_hash` | Hash string | Detects duplicate/already-processed files. |
| `notes` | Free text | Remarks. |

## historical_events
Past catering events reconstructed from uploaded `historical_menu_files` — the base data used to model future event costing.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `historical_event_id` | Auto-incrementing integer | Surrogate primary key. |
| `historical_menu_file_id` | FK → `historical_menu_files.historical_menu_file_id` | Which uploaded file this event was extracted from. |
| `event_date` | Date | When the historical event took place. |
| `event_type` | Text | What kind of event it was. |
| `historical_event_session` | e.g. `Lunch`, `Dinner` | Meal session. |
| `historical_event_host_name` | Text | Client/host name from the record. |
| `historical_event_venue` | Text | Venue from the record. |
| `historical_event_guaranteed_pax` | Integer | Guest headcount from the record. |
| `historical_event_drivers_pax` | Integer | Catering staff/drivers headcount — separate from guest pax. |
| `created_at` | Timestamp | Row insert time. |

## historical_event_items
Individual dishes parsed out of each historical event, fuzzy-matched back to the current `menu_items` catalogue.

| Field | Value(s) it holds | Why it matters |
|---|---|---|
| `historical_event_item_id` | Auto-incrementing integer | Surrogate primary key. |
| `historical_event_id` | FK → `historical_events.historical_event_id` | Which historical event this dish was served at. |
| `historical_event_item_section` | Text | Meal section this item was served in. |
| `raw_item_name` | Original text from the source file | The unprocessed dish name exactly as extracted — before any matching. |
| `menu_item_code` | Matches `menu_items.menu_item_code`, nullable | The current catalogue item this raw name was fuzzy-matched to. Null = no confident match found. |
| `historical_event_item_matched_score` | Numeric, 0–1 | Confidence score of the fuzzy match between `raw_item_name` and `menu_item_code`. Low scores flag rows worth a manual review. |
| `historical_event_item_position` | Integer | Order this item appeared in the source document. |

---

## Views (`vw_` prefix)

All views are read-only aggregations/joins over the base tables above — they don't store data themselves. Granted `SELECT` to `public`.

| View | Purpose |
|---|---|
| `vw_wastage_april_2026`, `vw_wastage_may_2026` | Full wastage detail rows for a specific month, pre-joined across events/menu/wastage. |
| `vw_wastage_top_items_april_2026`, `vw_wastage_top_items_may_2026` | Dishes ranked by total waste cost/quantity for a specific month. |
| `vw_event_menu_detail` | Every dish on every event with recipe cost rolled in — the main "what's being served and what does it cost" view. |
| `vw_event_operations_status` | One row per active event with a computed `readiness_score` (0–100) summarizing how far along it is operationally. |
| `vw_event_wastage_analysis` | Wastage rows with a computed `utilization_percentage` (consumed ÷ produced). |
| `vw_live_event_dashboard` | Active events with menu-item counts and wastage aggregates rolled up — dashboard summary feed. |
| `vw_menu_master` | The menu catalogue with a computed `name_variant_count` (how many `" | "`-separated names `menu_item_name` contains). |
| `vw_recipe_coverage` | Every menu item with a `has_recipe` flag — find dishes that are missing costing data. |
| `vw_recipes_complete` | Recipes with ingredient count computed from the JSONB array. |
| `vw_store_consumption` | Items ranked by total quantity/value issued OUT, with average issue rate. |
| `vw_store_group_valuation` | Inventory value totalled by item group. |
| `vw_store_item_ledger` | Stock balance joined with cost-master rate, showing `store_stock_unit_rate` vs `store_cost_unit_rate` side by side. |
| `vw_store_item_transactions` | Every transaction joined with current stock + cost-master context. |
| `vw_store_movement_daily` | Daily IN/OUT transaction totals — trend reporting. |
| `vw_event_summary`, `vw_parsed_events` | Historical events summarized with item/match counts — used to gauge parsing quality. |
| `vw_historical_menus_ready` | Uploaded files with a friendly `READY`/`DONE`/`FAILED` status label. |

---

*Last updated: 2026-06-29, following the full naming-convention migration (see commit history) and RLS rollout.*
