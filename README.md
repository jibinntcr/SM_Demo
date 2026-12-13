# Infinio × GITEX Global 2026 — PR Content Calendar & Poster Studio

Full-stack **Next.js (App Router) + Node.js + MongoDB** social media PR calendar and multi-platform poster studio for **Infinio Technology Solutions** (`https://infinioai.com/`).

## Features
- **2-Week PR Schedule (Dec 14–27, 2026):** 14 days × 2 posts/day (28 slots) showcasing all **31/31** enhanced GITEX Global 2026 photos.
- **Smart No-Cutoff Poster Engine:** Renders publication-ready PNGs across **5 platform sizes** (`1080×1080`, `1080×1350`, `1080×1920`, `1200×630`, `1600×900`) and **4 luxury PR styles** (*Press Minimal*, *Gallery White*, *Editorial Split*, *Luminous PR*) with automatic Smart Fit framing so photos are never awkwardly cropped.
- **MongoDB Persistence:** All post statuses (`ready` / `scheduled` / `posted`), customized headlines, selected styles, focal points, and edited platform captions sync to MongoDB via `/api/posts` and `/api/posts/[id]`.
- **1-Click Exports:** Individual PNGs, All-5-Sizes + Captions ZIP per post, Full Week ZIP, and 2-Week CSV calendar.

## Environment Variables
- `MONGODB_URI` (or `MONGO_URL`) — MongoDB connection string
- `MONGODB_DB` — Database name (defaults to `infinio_gitex_2026`)
