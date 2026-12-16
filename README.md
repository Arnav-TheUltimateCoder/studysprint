# StudySprint — Smart Study Planner (IAIB 2026)

A lightweight, offline-first, mobile-responsive single-page web app for students to log study sessions, track weekly hour goals, and spot subjects that need attention. Zero login or backend required — all data persists in `localStorage`.

## Features

- **F1 — Add Entry with Validation:** Log study sessions with date (`YYYY-MM-DD`), subject (select or type custom), duration in minutes (`> 0`), and confidence rating (`1–5`). Rejects invalid/blank inputs with clear inline error messages.
- **F2 — Saved History:** Displays all saved sessions sorted newest-first and persisted in `localStorage` across browser refreshes and restarts.
- **F3 — Edit & Delete:** Edit or delete any saved session with immediate recalculation of totals, charts, goal progress, and smart alerts.
- **F4 — Filter & Search:** Filter by subject, start/end date range, and free-text search, plus a one-click **Clear Filters** button.
- **F5 — Goal & Dashboard:** Editable weekly study-hours goal, 7-day total hours (today + 6 prior days), subject breakdown bar chart, weakest subject indicator (by lowest average confidence, handling ties/empty states), and weekly goal progress bar.
- **F6 — Smart Alerts:** Live, dynamic alerts for:
  - Subjects not studied for 3 or more days (automatically clears when a recent session is logged).
  - Remaining hours/minutes needed to reach the weekly target based on the current 7-day total.
- **Sample Data Controls:** Includes realistic sample data on first load, with **Reset Sample Data** and **Clear All** buttons.

## How to Run Locally

1. Clone or download this repository.
2. Open `index.html` directly in any modern web browser, **or** serve the folder with any static file server:
   ```bash
   npx serve .
   ```
   (No build step, backend, or API keys required.)

## How to Deploy

Deploy the static files (`index.html`, `styles.css`, `app.js`) to any static host:
- **GitHub Pages:** Push to a repository and enable Pages from the `main` branch root.
- **Netlify / Vercel / Cloudflare Pages:** Drag-and-drop or connect the repository with no build command and `.` as the publish directory.

## Screenshots

- `[Placeholder: Desktop Dashboard & Smart Alerts]`
- `[Placeholder: Mobile Viewport (375px) & History Filters]`

## AI Tools & Libraries Used

- **HTML5 / CSS3 / Vanilla JavaScript (ES6+):** Zero external runtime dependencies or frameworks; interactive SVG donut chart and circular progress ring built with native SVG.
- **Google Fonts:** `Inter` and `Plus Jakarta Sans` for typography.
- **AI Assistant:** Gemini 4 Hydrogen (Antigravity) used for code generation and structure.
