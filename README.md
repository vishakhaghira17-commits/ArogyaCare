# ArogyaCare Pharmacy

[![Live Demo](https://img.shields.io/badge/Live%20Demo-arogya--care--ashy.vercel.app-0D9488?style=for-the-badge)](https://arogya-care-ashy.vercel.app/)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=0F172A)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0.5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.17-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

Non-commercial, UP FSDA-aligned pharmacy transparency portal with Marg ERP-style CSV ingestion, automated data quality checks, and offline walk-in counter analytics.

**Live Demo:** https://arogya-care-ashy.vercel.app/

> **Simulated Data Notice:** All pharmacy licences, Form 20/21 details, UPPC pharmacist info, medicine inventory records, and 30-day offline counter figures in this repository are **simulated sample data** created solely for portfolio and competition demonstration. There are no real patient or store records, and **zero** online ordering, cart, checkout, payment, or delivery features.

---

## Key Features

### Public Patient-Safe Portal
- **Stationary Verification Cards**: Flush-aligned disclosure cards showing **Form 20 / Form 21** drug licence numbers and validity dates, `GSTIN`, full Hazratganj (Lucknow) address, clickable phone number, **Duty Pharmacist** photo & `UPPC` registration ID, live update timestamp, and proportional `Total / In Stock / Low / Out` snapshot counters.
- **Bilingual `EN | हिंदी` Toggle**: Live English / Devanagari Hindi switching across navigation, compliance labels, hero search, FAQs, drawers, and the printable Counter QR Poster (with brand names, salts, licence IDs, batch numbers, and `₹` digits preserved accurately).
- **Salt-to-Brand Comparator**: Side-by-side generic molecule comparison with factual `below MRP` counter-rate references and Rx schedule tags (`OTC / Wellness`, `Rx — Sch H`, `Sch H1`).
- **`PTR vs. PTC vs. MRP` Bill Decoder**: Interactive price-transparency breakdown comparing **PTR** (*Wholesale Purchase Price*), **PTC** (*Consumer/In-Patient Price*), and **MRP** (*Printed Pack Ceiling*), with an explicit operating-expense note.
- **Counter QR Poster & Paginated `Audit Table`**: Printable A4/A5 standee preview powered by `qrcode.react`, plus a fast paginated `Audit Table` (25 rows/page) available on `/categories` (also aliased at `/medicines`).
- **Strictly Informational Visit List**: Bookmark medicines into a walk-in checklist (`Save to Visit List`) or copy an in-store availability inquiry message for WhatsApp — no cart, checkout, reservation, or online Rx upload.

### Upload Stock (CSV) & Data Quality Pipeline (`/admin`)
Built with `papaparse` inside the Owner Panel (`/admin` → **Upload Stock (CSV)**):
- **`Auto-Safety Check On`**: Sanitizes every imported text cell before preview and storage by stripping leading spreadsheet formula-injection characters (`=`, `+`, `-`, `@`, `\t`, `\r`) and HTML/`<script>` tags.
- **Column Auto-Mapping Preview**: Automatically matches common exports from Marg ERP 9+, RetailGraph, Busy, and Tally (with manual dropdown overrides for unmapped headers).
- **Real Upload vs. Optional Demo Shortcuts**:
  - **`Download Clean Sample (.csv)`** — [`public/samples/marg_erp_sample_clean.csv`](public/samples/marg_erp_sample_clean.csv) (**22 valid rows, 0 errors**).
  - **`Download Error-Test File (.csv)`** — [`public/samples/marg_erp_sample_with_errors.csv`](public/samples/marg_erp_sample_with_errors.csv) (**12 rows, 5 deliberate mistakes**).
  - **`Load 5,000 Demo Rows (25 Errors)`** — generates `demo_marg_erp_5000_rows.csv` right in the browser and routes all 5,000 rows through the exact same sanitization & Data Quality Checker preview:
    - **`4,975 Ready`** (includes 2 rows with harmless `=SUM(1+1)` prefixes cleaned by `sanitizeCell`)
    - **`25 Issues Found`**:
      - `5` rows where **`PTC > MRP`**
      - `5` rows with **negative `Stock_Qty`**
      - `5` rows with **blank `Batch_No`**
      - `5` rows with **duplicate `SKU`**
      - `5` rows with **blank `Category` (3) or blank `PTR` (2)**
- **`Import Clean Rows` & Reset Control**: Displays flagged rows (`Row #`, `SKU`, `Brand`, plain-English reasons), skips invalid entries on confirm, and updates shared state across Analytics, Catalog, Export, Audit Log, and Homepage Box 3. Includes **`Press & Hold to Restore 22 Demo Items`** in **Quick-Edit Stock** (along with 3-state `In Stock` / `Low Stock` / `Out of Stock` status selectors and 2-decimal `PTR`/`PTC` editing).
- **Pharmacist Photo & Licence Scan Upload**: Client-side `<canvas>` auto-compression (max `360px`, JPEG quality `0.8`) updates the Duty Pharmacist portrait and optional Form 20 / Form 21 scan previews across the app.

### Offline Shop Analytics (`/admin`)
Tracks **walk-in counter activity only** (zero online sales) with interactive cross-filters (Category, Schedule: `OTC` / `Sch H` / `Sch H1`, Status, and Near-Expiry toggle), dynamic alert strip (`CRITICAL`, `WARNING`, `EXPIRY`, `DATA HEALTH`), and Recharts visualizations (Revenue vs. Margin by Category, Stock Health, Rx vs. OTC Mix, and Top 6 Sellers + Restock Priority Table).

**5 Core KPIs & Exact Formulas** (implemented in `src/utils/csvPipeline.js` and `src/pages/Admin.jsx`):

| KPI | Formula | Notes |
| --- | --- | --- |
| **Offline Revenue (30d)** | `Σ (Units_Sold_30d × PTC)` | Walk-in counter ledger only |
| **Est. Gross Counter Margin** | `Σ (Units_Sold_30d × max(0, PTC − PTR))` | **Before** GST, rent, staff salaries, and utilities (`marginPct = margin / revenue × 100`) |
| **Medicines Tracked** | `count(filtered SKUs)` | Reflects active live dataset and applied filters |
| **Reorder Needed** | `count(status ≠ 'in_stock')` | Sum of `low_stock` + `out_of_stock` SKUs |
| **Avg % Below MRP** | `avg(((MRP − PTC) / MRP) × 100)` | Factual counter rate vs. printed statutory MRP |

### Audit Logs & Backup (`/admin`)
- Tamper-evident upload history table tracking **`Date & Time`**, **`File Name`**, **`Clean Rows`**, **`Skipped`**, and **`Updated By`**.
- One-click **`Export Stock (.csv)`** downloads the live UTF-8 CSV snapshot (`arogyacare_inventory_export.csv`) for spreadsheet review or Drug Inspector records.

---

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Public transparency homepage, compliance verification strip, hero quick stock checker, bill decoder, salt comparator, and featured medicines |
| `/categories` (alias `/medicines`) | Full medicine catalog with **Cards** vs. paginated **Audit Table** toggle |
| `/transparency` | Dedicated `PTR vs. PTC vs. MRP` pricing disclosure & audit view |
| `/health-corner` | Educational health library & safety alerts |
| `/medicine/:id` | Individual medicine disclosure page |
| `/location` | Hazratganj map, opening hours, directions & PIN/GPS distance estimate |
| `/admin` | Owner / Admin Panel (`Upload Stock (CSV)`, `Offline Shop Analytics`, `Quick-Edit Stock`, `Licence & Pharmacist Photo`, `Audit Logs & Backup`) |

---

## Tech Stack (Installed Dependencies)

Verified from [`package.json`](package.json):

- **Core**: `react` (`^18.3.1`), `react-dom` (`^18.3.1`), `react-router-dom` (`^6.28.0`)
- **CSV & Data Quality**: `papaparse` (`^5.7.2`)
- **Analytics Charts**: `recharts` (`^3.11.3`)
- **Motion & Icons**: `framer-motion` (`^11.15.0`), `lucide-react` (`^0.468.0`)
- **QR Standee**: `qrcode.react` (`^4.1.0`)
- **Build & Styling (devDependencies)**: `vite` (`^6.0.5`), `@vitejs/plugin-react` (`^4.3.4`), `tailwindcss` (`^3.4.17`), `postcss` (`^8.4.49`), `autoprefixer` (`^10.4.20`)

---

## Architecture & Persistence Note

This is a **100% client-side** React + Vite + Tailwind CSS application using browser **`localStorage`** so any visitor can safely test CSV uploads, pharmacist photo changes, and 5,000-row validation batches inside their own browser without affecting anyone else's demo.

| Storage Key | Purpose |
| --- | --- |
| `arogyacare_inventory_v1` | Active medicine inventory (batches `> 1,500` rows remain live in React state for the session to avoid browser `QuotaExceededError`) |
| `arogyacare_audit_v3` | Upload audit log history |
| `arogyacare_last_upload_stats_v1` | Active dataset filename, clean/skipped counts, and timestamp |
| `arogyacare_store_profile_v1` | Pharmacy profile, compressed pharmacist portrait, and optional Form 20/21 scan previews |
| `arogyacare_counter_v3` | Saved informational Visit List entries |
| `arogyacare_mode_v3` | `retail` vs. `hospital` display mode |
| `arogyacare_user_location` | Selected area/PIN/GPS coordinates for distance lookup |
| `arogyacare_lang` | Active language (`en` / `hi`) |

**Planned v2 Roadmap:** Optional **Supabase** backend (`Auth` + Postgres) for authenticated multi-device store sync, persistent audit trails, and role-based owner access — kept cleanly separated from the public demo mode.

---

## Screenshots

### Desktop Homepage & Compliance Verification Strip
![Desktop Homepage](docs/screenshots/desktop-hero.png)

### CSV Validation Preview (`4,975 Ready` vs. `25 Issues Found`)
![CSV Validation Preview](docs/screenshots/validation-preview.png)

### Offline Shop Analytics — KPIs, Alerts & Filters
![Offline Shop Analytics KPIs](docs/screenshots/offline-analytics1.png)

### Offline Shop Analytics — Recharts Visualizations
![Offline Shop Analytics Charts](docs/screenshots/offline-analytics2.png)

### Paginated Public `Audit Table`
![Audit Table](docs/screenshots/audit-table.png)

### Mobile Counter QR Modal
<img src="docs/screenshots/mobile-qr.png" alt="Mobile Counter QR Modal" width="320" />

---

## Run Locally

```bash
npm install
npm run dev
```

To build the production bundle:

```bash
npm run build
npm run preview
```

---

## Production Security Roadmap

The Owner Panel is intentionally kept unlocked in this live portfolio demo because everything runs client-side on simulated sample data with no connected server or real inventory database. This lets recruiters and reviewers immediately test the 5,000-row CSV validation flow and offline Recharts analytics without hitting a login wall.

For a real-world UP pharmacy deployment, inventory and admin access would move to a backend database with authentication and role-based access control (such as Supabase Auth with Row Level Security) instead of client-side or hardcoded passwords:
- **Public counter visitors:** Read-only access to live stock, licence verification, and bilingual medicine lookup.
- **Authenticated owners / pharmacists:** Restricted access to Marg ERP 9+ CSV uploads, inventory updates, audit-table controls, and internal PTR / PTC views.

---

## Regulatory Disclaimer

*Informational portal only — no online sale, payment, or delivery of medicines. Prices in this sample dataset are structured as counter-rate comparisons below printed MRP (DPCO, 2013 compliant where applicable). Real pharmacies adopting this template should verify final disclosures with their local District Drug Inspector under UP FSDA Circular `FSDA/OC/2026-27/3208`.*
