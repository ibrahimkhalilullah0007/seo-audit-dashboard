# SEO Audit Dashboard

A clear dashboard for reviewing page health, understanding search issues, and tracking keyword movement. Built by Ibrahim Khalil Ullah as an honest portfolio project with sample data only.

Live demo: link will be added after Vercel connection.

GitHub: link will be added after GitHub connection.

## What it does

The app brings sample pages from three sample sites into one view. You can see an average audit score, inspect each page, read issues by severity, open an issue to see a practical fix, and compare keyword positions with monthly search volume. You can also add your own page and receive a sample score estimate based on word count.

## Features

1. Average audit score shown in an SVG gauge drawn in code.
2. Sample sites and pages with score, word count, load time, and issue count.
3. Search by page title, path, or site name.
4. Filter pages by site.
5. Page detail panel with guidance based on the selected score.
6. Issues grouped by critical, warning, and notice levels with CSS bars.
7. Issue detail panel with the problem, the recommended fix, and expected impact.
8. Keyword table with position, movement, monthly volume, difficulty, ranking page, and volume bars.
9. Add a page form with clear validation messages.
10. Remove a page and restore the sample data at any time.
11. Empty state with a clear action when search and filter return no pages.
12. Your page list is saved in the browser with localStorage.
13. Responsive layout for phone, tablet, and desktop screens.

## Stack

1. React 18 with TypeScript.
2. Vite for local development and production build.
3. Plain CSS with no external images, fonts, or API keys.
4. Browser localStorage for persistence.

## How to run

1. Open a terminal in this project folder.
2. Install the packages with `npm install`.
3. Start the local site with `npm run dev`.
4. Open the local address shown in the terminal.
5. Create a production build with `npm run build`.
6. Preview the production build with `npm run preview`.

## What it proves to an employer

1. Strong React component thinking with typed data models in TypeScript.
2. Real product logic for search, filtering, selection, validation, and saved state.
3. Data presentation skill with an SVG gauge, CSS bars, summary cards, and a readable keyword table.
4. Domain knowledge from SEO work, shown through practical issue fixes and keyword tracking.
5. Care for honest presentation, clear empty states, and responsive design.

## Honesty note

All sites, pages, scores, issues, keywords, volumes, and positions in this project are sample data created for demonstration. Nothing here is presented as client work, employer work, or a measured result.
