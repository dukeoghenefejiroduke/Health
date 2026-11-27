# HealthTrack SDG 12 — Regional Capacity & Waste Planner

**10Alytics Global Data Hackathon 2026 · Track 1: Health Track (SDG 12: Responsible Consumption and Production)**

A responsive full-stack analytics and scenario-simulation web application built for Regional Health Authority Boards and Operations & Procurement Leads. Opens directly into the live workspace with zero login or setup barriers.

## Honesty & Synthetic Data Standard

- All figures rendered from the baseline or override dataset represent **simulated scenario data (10Alytics Health Track, 2018–2024)** and **must not** be presented as real-world hospital performance.
- Every metric card, table, and chart includes a persistent synthetic disclosure footer.
- Pitch decks and final reports pair these simulated patterns with verified external sources (WHO, OECD, and UN SDG 12 healthcare waste literature).

## Architecture

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons
- **Backend:** Express (`server.ts`) serving Vite middleware in development and `dist/` in production on port `3000`
- **Coverage:** 32 countries · 212 health system regions · 28 quarters (`2018 Q1–2024 Q4` across 4 pandemic phases) · 7 annual Q4 workforce surveys (`2018–2024`)

## Quick Start & Deployment

```bash
# 1. Install dependencies
npm install

# 2. Run full-stack development server (port 3000)
npm run dev

# 3. Type-check and build production bundle
npm run lint
npm run build

# 4. Start production server
NODE_ENV=production npm start
```

## Syncing Grace's 5-CSV EDA Outputs (`/api/dataset/override`)

Placeholder baseline figures can be swapped live without redeploying code:

1. Open the **Data Sync / EDA Override** drawer from the top navigation bar, or send a `POST /api/dataset/override` request with JSON matching `DATA_DICTIONARY.md`.
2. Supported arrays: `country_overrides`, `quarterly_capacity`, `workforce_annual`, and `disease_burden`.
3. Required field: `"source_label"` (string).
4. Verify competition data dictionary edge cases during CSV aggregation (such as absence of an urban/rural rate gradient or quarterly seasonality by design).
5. Use `POST /api/dataset/reset` (or click **Reset to Baseline** in the drawer) to restore the placeholder baseline.
