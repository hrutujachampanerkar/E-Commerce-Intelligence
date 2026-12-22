# E-Commerce Intelligence — End-to-End Analytics Platform

An interactive **E-Commerce Analytics & Business Intelligence** web application built with **React 18, TypeScript, Vite, React Router, Recharts, and Lucide React**. Also includes a zero-dependency standalone HTML demo (`ecommerce-intelligence-standalone.html`).

> **Demo Environment — Synthetic Data:** All metrics and records are deterministically generated with a Mulberry32 PRNG (`seed = 42`). No real customer, order, or cloud warehouse data is used.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, TypeScript (strict mode), React Router 6 (`HashRouter`) |
| **Charts** | Recharts (Area, Line, Bar, and Donut Pie charts with responsive containers & tooltips) |
| **Icons** | Lucide React |
| **Styling** | Custom CSS variables with dark/light theme toggle (persisted in `localStorage`) |
| **Build Tool** | Vite 5 |
| **Dataset** | Deterministic synthetic dataset (`seed = 42`): 1,000 customers, 100 products, 5,000 orders |
| **Standalone Build** | `ecommerce-intelligence-standalone.html` (vanilla HTML/CSS/JS + inline SVG charts) |

---

## Features (8 Interactive Pages)

1. **Overview Dashboard** — 6 KPI cards with period-over-period comparisons, Revenue Over Time (`AreaChart`), Sales by Category (donut), Revenue by Region (`BarChart`), Revenue vs Profit by Month, and Top 5 Products table.
2. **Sales Analytics** — Daily/weekly/monthly averages, Best Month KPI, Daily Revenue Trend, Profit Trend by Month, Order Volume by Month, Orders by Payment Method, and Best/Lowest Performing Products.
3. **Customer Intelligence** — Total/New/Returning customers, Retention Rate, Average CLV, Purchase Frequency, 4 spend-based customer segments (Champions, Loyal Customers, Potential Loyalists, At Risk), and searchable Customer Leaderboard.
4. **Product Analytics** — Products Sold, Total Units, Revenue, Profit, Category Donut chart, Top 10 Products chart, and Best-Selling / Low-Performing product tables with profit margin.
5. **Order Management** — Filters (Period, Category, Region, Status, Search), sortable columns with ▲/▼ indicators, pagination (15 rows/page), and RFC 4180 CSV export.
6. **Data Warehouse Architecture** — Interactive 6-stage pipeline diagram (`Sources → AWS S3 → Snowflake → dbt → Star Schema → BI`), Fact & Dimension tables, and SVG Star Schema diagram.
7. **Pipeline Monitoring** — Simulated pipeline controls (`Run Demo Pipeline`, `Validate Dataset`, `Refresh Dataset`) with real integrity checks computed against the in-memory dataset.
8. **About** — Business problem, objectives, live dataset summary, tech stack, architecture overview, limitations, future improvements, and lessons learned.

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Run Locally (React + Vite)

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open `http://localhost:3000` in your browser.

### Type-Check & Build for Production

```bash
npm run build
```

This runs `tsc --noEmit` followed by `vite build`, writing static output to `dist/`.

### Preview Production Build

```bash
npm run preview
```

### Run Standalone HTML Version (No Node.js Required)

Open `ecommerce-intelligence-standalone.html` directly in any modern browser.

---

## Project Structure

```text
E-Commerce-Intelligence/
├── .gitignore
├── index.html                              # Vite entry HTML
├── ecommerce-intelligence-standalone.html  # Zero-dependency standalone demo
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
└── src/
    ├── index.tsx                           # React 18 root mount
    ├── app.tsx                             # Layout shell, HashRouter, theme toggle, toast, report export
    ├── components/
    │   └── FilterBar.tsx                   # Shared period/category/region/status/search filter bar
    ├── data/
    │   └── demo-data.ts                    # Deterministic dataset (seed 42) & aggregation helpers
    ├── hooks/
    │   ├── use-download.ts                 # File download + CSV escaping helpers
    │   └── use-local-storage.ts            # Generic localStorage state hook
    ├── pages/
    │   ├── AboutProject.tsx
    │   ├── CustomerIntelligence.tsx
    │   ├── DataWarehouseArchitecture.tsx
    │   ├── OrderManagement.tsx
    │   ├── OverviewDashboard.tsx
    │   ├── PipelineMonitoring.tsx
    │   ├── ProductAnalytics.tsx
    │   └── SalesAnalytics.tsx
    ├── styles/
    │   └── globals.css                     # Dark/light theme variables & responsive layout styles
    └── types/
        └── index.ts                        # Shared TypeScript interfaces
```

---

## Deployment

Because this app uses `HashRouter` and `base: './'`, the `dist/` bundle deploys cleanly to:
- **Vercel** — Connect the GitHub repository (`npm run build`, output directory `dist`).
- **Netlify** — Connect the GitHub repository or drag-and-drop `dist/`.
- **GitHub Pages** — Publish `dist/` to `gh-pages` or enable GitHub Actions Pages workflow.

---

## Push to GitHub

```bash
git init
git add .
git commit -m "feat: initial commit - E-Commerce Intelligence analytics platform"
git branch -M main
git remote add origin https://github.com/hrutujachampanerkar/E-Commerce-Intelligence.git
git push -u origin main
```

---

## Author

Built by **Hrutuja Champanerkar** — [GitHub](https://github.com/hrutujachampanerkar)