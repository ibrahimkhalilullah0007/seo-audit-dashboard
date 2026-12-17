# SEO Audit Dashboard

A technical SEO audit dashboard built by Ibrahim Khalil Ullah. It brings site health scores, audit issues, keyword rankings and page level results into one clear view, so the next fix is always easy to choose and easy to explain.

Live demo: https://seo-audit-dashboard-eight.vercel.app

## What it does

A good audit answers three questions fast. How healthy is the site, what is broken, and what should be fixed first. This dashboard answers all three on one page. The health score is computed in code from the open issues, weighted by severity and by how many pages each issue touches, so the number always reflects the work still to do.

## Customer journey

For a marketer or site owner who wants to see site health clearly and choose the next fix with confidence.

1. Start with the overall health gauge and the category gauges for Technical, Content, Links and Performance. Select a gauge or a severity chip to filter the issue list.
2. Check the key numbers and the score history chart for pages audited, open issues, keywords in the top ten, average position and slow pages.
3. Find the fix that matters first in the issue list, grouped by severity, with search, filters and sorting by severity, pages affected or quickest fix.
4. Open an issue to read the plain language explanation, the recommended fix, the effort level and the exact pages affected with their scores.
5. Review keyword trends and page level results, then export the filtered issues to CSV as a fix list. The demo reads a sample audit and every score is computed from that sample data.

## Key features

1. A computed summary header with an overall health gauge plus category gauges for Technical, Content, Links and Performance. Selecting a gauge filters the issue list to that category.
2. Severity chips that count critical, high, medium and low issues and filter the list with one tap.
3. Key numbers computed from the data, covering pages audited, open issues, keywords in the top ten, average ranking position and slow pages.
4. A score history chart drawn in code, with the current month appended from the computed overall score so the chart and the gauge always agree.
5. Issues grouped by severity, with search, severity and category filters, and sorting by severity, pages affected or quickest fix.
6. An issue detail panel with a plain language explanation, a recommended fix, effort level and the exact pages affected with their scores.
7. A keyword table with twelve week ranking trend sparklines drawn in code, position change over four weeks, monthly volume, difficulty meters and landing pages.
8. A page level table with search, status filters and sorting, showing score, word count, meta description state, H1 count, internal links and load time.
9. CSV export of the filtered issue list, ready to share as a fix list.
10. Empty states, hover and focus states, and a responsive layout with no sideways scrolling on phones.

## Stack

1. React 18 and TypeScript with Vite.
2. Hand written CSS with a small design system of colour, spacing and card styles. No UI library and no chart library, every gauge, sparkline and chart is drawn in code with SVG.
3. ESLint, Prettier and strict TypeScript checks for code quality.

## How to run

```bash
npm install
npm run dev
```

Quality checks and production build:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run build
```

## Architecture

1. The app is a React and TypeScript single page application built with Vite. Pure audit logic lives in src/model.ts, covering the scoring model, summary maths, keyword change, filtering, sorting and CSV building. Gauges, sparklines and the history chart are small SVG components in src/components.tsx, drawn in code with no chart library.
2. The data model has three typed parts. A page audit records path, score, word count, meta state, heading count, internal links and load time. An issue records severity, category, explanation, recommended fix, effort and the exact page ids it affects. A keyword records volume, difficulty, landing page and a twelve week position trend.
3. Scores are computed, never stored. The overall score starts at 100 and loses points for each open issue, weighted by severity and by the share of pages the issue touches. Category scores use the same weighting inside one category. The history chart appends the computed current score, so the chart and the gauge cannot disagree.
4. Key decisions: every summary number derives from the data in code, filters and sorting are pure functions shared by the interface and the tests, and the design system is hand written CSS so the bundle stays light.

## Tests

Unit tests cover the scoring model, summary maths, keyword change, page status bands, issue, page and keyword filtering, CSV export and sample data integrity, including a check that every issue references pages that exist.

```bash
npm test
```

## Quality notes

1. The CSV export quotes commas and quotation marks correctly, and text that could be read as a spreadsheet formula is kept as plain text when the file opens.
2. Summary maths stays honest with incomplete data. Affected pages count only pages present in the audit, and a keyword with no ranking trend yet sorts after ranked keywords instead of breaking the average.
3. Filter chips, category gauges and issue cards expose their pressed state, so the active choice is clear with a keyboard or screen reader and not by colour alone.
4. Sorting breaks ties by title, path or term, so equal rows always appear in the same readable order.

## Honest limitations

1. The public demo runs on an invented sample audit. It does not crawl real websites, and the rankings are sample numbers.
2. There is no authentication, no saved audit history per user and no live data source yet.
3. A production version would add a crawler or an audit API integration, scheduled re audits, user accounts, stored history in a database and alerting when scores drop.

## Sample data note

This is a portfolio project built in December 2026. The live demo runs on sample data. The website, pages, issues, keywords and history are invented for demonstration, and every score and summary number is computed in code from that sample set. No real website was audited, and nothing here is a real client or a real ranking result.

## Author

Ibrahim Khalil Ullah, SEO and outreach specialist and full stack developer. More projects live on the GitHub profile linked from this repository.
