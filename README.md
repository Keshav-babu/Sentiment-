# Sentinel — Toxic Message Moderation Console

A frontend moderation interface for reviewing reported player messages, assigning toxicity types and impact levels, and auditing processed reports.

Built as a submission for the Junior Frontend Developer assignment.

---

## Tech Stack

- **React 18** with hooks
- **Vite** for the dev server and production build
- **Vitest** + **@testing-library/react** for unit tests
- Plain CSS (no framework) — custom design tokens via CSS variables
- Typography: Fraunces (display), Inter Tight (UI), JetBrains Mono (data)

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
# → open http://localhost:5173

# 3. Run the unit tests
npm test

# 4. Create a production build (outputs to dist/)
npm run build

# 5. Preview the production build locally
npm run preview
```

---

## Project Structure

```
src/
├── App.jsx                    # Root component, state management
├── main.jsx                   # React entry point
├── data/
│   └── messages.js            # 120 seeded reported messages + constants
├── components/
│   ├── Masthead.jsx           # Header + tab navigation
│   ├── StatsStrip.jsx         # Counts: total / untagged / tagged / invalid
│   ├── QueueView.jsx          # Step 1 — table, filters, search, bulk, pagination
│   ├── TaggingModal.jsx       # Step 2 — tagging panel (single + bulk)
│   ├── ProcessedView.jsx      # Step 3 — processed reports view
│   ├── ImpactPill.jsx         # Color-coded impact indicator
│   ├── StatusPill.jsx         # Untagged / Processed / Invalid badge
│   └── Checkbox.jsx           # Accessible checkbox (keyboard + aria)
├── styles/
│   └── app.css                # Complete stylesheet
└── test/
    ├── setup.js               # Testing library setup
    └── app.test.jsx           # Unit tests (seed data, pills, modal, checkbox)
```

---

## Features

### Core requirements
- **Step 1 — Message Queue** Table view with columns `# · Logged By · Message · Toxicity Type · Impact · Status · Action`. Untagged rows are highlighted with a crimson left rail. Empty toxicity/impact cells show italic placeholders. Pagination (25 rows/page) handles the 120-message dataset.
- **Step 2 — Tagging Panel** Modal with read-only message + reporter, multi-select toxicity types (chip toggles), custom type support with a free-text label, required single-select impact selector, optional comment. Validates required fields before submit.
- **Step 3 — Processed Reports** Card-based list with message, logged-by, toxicity types, color-coded impact rail, moderator comment, updated-by, and timestamp. Sortable by recency or impact.

### Bonus features implemented
- **Filters** by toxicity type and impact in both queue and processed views
- **Search** by message text or reporter username
- **Tagged vs untagged counts** in stats strip and tab badges
- **Color-coded impact** in table, pills, and the rail on processed cards
- **Pagination** with page numbers and prev/next controls
- **Multi-message tagging** — select multiple rows, batch tag them in one flow
- **Mark report invalid** with restore support
- **Unit tests** covering seed data integrity, pill rendering, checkbox accessibility, and modal validation/submission/bulk behavior
- **Mobile-friendly** layout — responsive breakpoints at 900px and 640px

---

## Design Direction

The interface takes an **editorial command-center** aesthetic: deep charcoal base, sharp crimson accent for high-signal moments, Fraunces italic for headings, JetBrains Mono for IDs and data. Fits the serious subject matter while staying scannable and fast.

---

## Deployment

The project outputs a fully static `dist/` folder from `npm run build` and can be deployed to any static host.

**Vercel / Netlify:** connect the repo, no config needed — they auto-detect Vite.

**GitHub Pages:**

```bash
npm run build
# push dist/ to a gh-pages branch, or use an action
```

The `base: './'` setting in `vite.config.js` ensures asset paths work from any subdirectory.
